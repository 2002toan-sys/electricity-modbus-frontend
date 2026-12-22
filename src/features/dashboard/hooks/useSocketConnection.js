import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-hot-toast';
import { buildRoomStatePatches, isIncomingSocketPatchNewer } from '../utils/socketState';

/**
 * Owns the authenticated Socket.IO connection and translates backend events
 * into the existing application state. Event names and payload contracts
 * intentionally remain unchanged.
 */
export default function useSocketConnection({
  api,
  socketUrl,
  user,
  authChecking,
  authCheckFailed,
  wsRef,
  roomsRef,
  socketRoomStatesRef,
  activePageRef,
  setConnected,
  setReconnecting,
  setUser,
  setRooms,
  setRoomsLoadError,
  setNotifications,
  updatePlcStatuses,
  loadRooms,
  mergeSocketState,
}) {
  useEffect(() => {
    if (!user || authChecking || authCheckFailed) return undefined;

    let active = true;
    let serverDisconnectRetryTimer;
    let sessionRecoveryPromise = null;

    const clearServerDisconnectRetry = () => {
      if (serverDisconnectRetryTimer !== undefined) {
        window.clearTimeout(serverDisconnectRetryTimer);
        serverDisconnectRetryTimer = undefined;
      }
    };

    const scheduleServerDisconnectRetry = () => {
      clearServerDisconnectRetry();
      serverDisconnectRetryTimer = window.setTimeout(() => {
        serverDisconnectRetryTimer = undefined;
        if (active && !socket.connected) socket.connect();
      }, 5000);
    };

    const socket = io(socketUrl, {
      path: '/socket.io/',
      auth: (callback) => callback({ token: api.getAccessToken() }),
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 30000,
      reconnectionAttempts: Infinity,
    });

    const onConnect = () => {
      if (!active) return;
      clearServerDisconnectRetry();
      console.log('✓ Socket.IO connected');
      setConnected(true);
      setReconnecting(false);
    };

    const onRoomStateUpdate = (data) => {
      if (!active) return;
      buildRoomStatePatches(data).forEach((patch, roomKey) => {
        const previous = socketRoomStatesRef.current.get(roomKey) || {};
        if (!isIncomingSocketPatchNewer(previous, patch)) return;
        socketRoomStatesRef.current.set(roomKey, { ...previous, ...patch });
      });
      setRooms((previousRooms) => previousRooms.map(mergeSocketState));
    };

    const onPlcStatus = (data) => {
      if (active) updatePlcStatuses(data?.statuses);
    };

    const onStateChanged = (notification = {}) => {
      if (!active) return;
      const displayMessage = notification.message || `Phòng ${notification.room}`;
      const room = roomsRef.current.find((item) => item.room === notification.room);
      const stateName = room?.stateName || notification.stateName || 'Không xác định';

      const newNotification = {
        id: notification.id ? notification.id.toString() : Date.now().toString(),
        room: notification.room,
        message: displayMessage,
        stateName,
        timestamp: notification.timestamp || new Date().toISOString(),
        read: false,
      };

      // Backend persists notifications; do not duplicate writes from each browser tab.
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('🏨 Thông báo trạng thái phòng', {
          body: displayMessage,
          icon: '🔔',
          tag: `room-${notification.room}`,
          requireInteraction: false,
        });
      }

      if (activePageRef.current === 'dashboard') {
        toast(displayMessage, { icon: '🔔', duration: 4000 });
      }

      setNotifications((previous) => {
        const filtered = previous.filter((item) => item.id !== newNotification.id);
        return [newNotification, ...filtered]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 100);
      });
    };

    const recoverServerDisconnect = () => {
      if (sessionRecoveryPromise) return sessionRecoveryPromise;

      sessionRecoveryPromise = Promise.resolve()
        .then(() => api.refreshSession())
        .then((session) => {
          if (!active) return;
          if (!session) {
            api.clearAccessToken();
            localStorage.removeItem('user');
            setUser(null);
            setRooms([]);
            setRoomsLoadError('');
            setConnected(false);
            setReconnecting(false);
            socketRoomStatesRef.current.clear();
            setNotifications([]);
            return;
          }

          localStorage.setItem('user', JSON.stringify(session.user));
          setUser(session.user);
          socket.connect();
        })
        .catch((error) => {
          if (!active) return;
          console.error('Unable to restore the WebSocket session:', error);
          scheduleServerDisconnectRetry();
        })
        .finally(() => {
          sessionRecoveryPromise = null;
        });

      return sessionRecoveryPromise;
    };

    const onDisconnect = (reason) => {
      if (!active) return;
      console.log('Socket.IO disconnected:', reason);
      setConnected(false);
      setReconnecting(true);

      // Socket.IO does not automatically reconnect after an explicit server disconnect.
      if (reason === 'io server disconnect') recoverServerDisconnect();
    };

    const onConnectError = (error) => {
      if (!active) return;
      console.error('Socket.IO connection failed:', error);
      setConnected(false);
      setReconnecting(true);
    };

    const onSocketError = (error) => {
      if (active) console.error('Socket.IO error:', error);
    };

    const manager = socket.io;
    const onReconnectAttempt = () => {
      if (!active) return;
      setConnected(false);
      setReconnecting(true);
    };
    const onReconnectError = (error) => {
      if (!active) return;
      console.error('Socket.IO reconnect failed:', error);
      setConnected(false);
      setReconnecting(true);
    };
    const onReconnect = () => {
      if (!active) return;
      console.log('✓ Socket.IO reconnected');
      setConnected(true);
      setReconnecting(false);
      // Reconcile any state missed while the browser was offline.
      void loadRooms();
    };

    socket.on('connect', onConnect);
    socket.on('roomStateUpdate', onRoomStateUpdate);
    socket.on('plcStatus', onPlcStatus);
    socket.on('state-changed', onStateChanged);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('error', onSocketError);
    manager.on('reconnect_attempt', onReconnectAttempt);
    manager.on('reconnect_error', onReconnectError);
    manager.on('reconnect', onReconnect);

    wsRef.current = socket;

    return () => {
      // Invalidate pending async recovery before closing the transport.
      active = false;
      clearServerDisconnectRetry();

      socket.off('connect', onConnect);
      socket.off('roomStateUpdate', onRoomStateUpdate);
      socket.off('plcStatus', onPlcStatus);
      socket.off('state-changed', onStateChanged);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('error', onSocketError);
      manager.off('reconnect_attempt', onReconnectAttempt);
      manager.off('reconnect_error', onReconnectError);
      manager.off('reconnect', onReconnect);

      socket.disconnect();
      if (wsRef.current === socket) wsRef.current = null;
    };
  }, [
    api,
    socketUrl,
    user,
    authChecking,
    authCheckFailed,
    wsRef,
    roomsRef,
    socketRoomStatesRef,
    activePageRef,
    setConnected,
    setReconnecting,
    setUser,
    setRooms,
    setRoomsLoadError,
    setNotifications,
    updatePlcStatuses,
    loadRooms,
    mergeSocketState,
  ]);
}
