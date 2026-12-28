import { useEffect } from 'react';
import { translateErrorMessage } from '../../../utils/translateErrorMessage';

/**
 * Coordinates session restoration, periodic token verification, and
 * throttled user-activity reporting. The API remains the auth source of truth.
 */
export default function useAuthSession({
  api,
  user,
  setUser,
  authRetry,
  authInitialized,
  authChecking,
  authCheckFailed,
  setAuthInitialized,
  setAuthChecking,
  setAuthCheckFailed,
  setAuthCheckError,
  wsRef,
  lastActivitySignalRef,
  setRooms,
  setRoomsLoadError,
  setConnected,
  setReconnecting,
  socketRoomStatesRef,
  setNotifications,
}) {
  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      try {
        const session = await api.refreshSession();
        if (!active) return;
        if (session?.user) {
          localStorage.setItem('user', JSON.stringify(session.user));
          setUser(session.user);
        } else {
          localStorage.removeItem('user');
          setUser(null);
        }
      } catch (error) {
        if (!active) return;
        console.error('Unable to restore session:', error);
        localStorage.removeItem('user');
        setUser(null);
      } finally {
        if (active) setAuthInitialized(true);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, [api, setUser, setAuthInitialized]);

  useEffect(() => {
    if (!authInitialized) return undefined;
    if (!user) {
      setAuthChecking(false);
      setAuthCheckFailed(false);
      setAuthCheckError('');
      return undefined;
    }

    let active = true;
    let firstCheck = true;
    let verificationInProgress = false;

    const verifyToken = async () => {
      if (verificationInProgress) return;
      verificationInProgress = true;

      try {
        const previousToken = api.getAccessToken();
        const result = await api.verifyToken();
        if (!active) return;

        if (!result.authenticated) {
          api.clearAccessToken();
          localStorage.removeItem('user');
          setUser(null);
          return;
        }

        const currentToken = api.getAccessToken();
        if (currentToken && currentToken !== previousToken && wsRef.current?.connected) {
          wsRef.current.emit('auth-refresh', currentToken);
        }

        setUser((currentUser) => {
          const verifiedUser = result.user;
          if (currentUser?.username === verifiedUser.username &&
              currentUser?.role === verifiedUser.role) {
            return currentUser;
          }
          localStorage.setItem('user', JSON.stringify(verifiedUser));
          return verifiedUser;
        });
        setAuthCheckFailed(false);
        setAuthCheckError('');
      } catch (error) {
        if (!active) return;
        console.error('Token verification failed:', error);
        setAuthCheckError(translateErrorMessage(error, 'Không thể xác thực phiên đăng nhập.'));
        if (firstCheck) setAuthCheckFailed(true);
      } finally {
        verificationInProgress = false;
        if (active) {
          firstCheck = false;
          setAuthChecking(false);
        }
      }
    };

    const handleWindowFocus = () => {
      if (document.visibilityState === 'visible') verifyToken();
    };

    verifyToken();
    const intervalId = window.setInterval(verifyToken, 30000);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleWindowFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleWindowFocus);
    };
  }, [api, user, authRetry, authInitialized, wsRef, setUser, setAuthChecking, setAuthCheckFailed, setAuthCheckError]);

  useEffect(() => {
    if (!user || authChecking || authCheckFailed) return undefined;

    let active = true;
    const handleActivity = () => {
      if (document.visibilityState !== 'visible') return;

      const now = Date.now();
      if (now - lastActivitySignalRef.current < 60000) return;
      lastActivitySignalRef.current = now;
      api.recordActivity().then((authenticated) => {
        if (!active) return;
        if (!authenticated) {
          api.clearAccessToken();
          localStorage.removeItem('user');
          setUser(null);
          setRooms([]);
          setRoomsLoadError('');
          setConnected(false);
          setReconnecting(true);
          socketRoomStatesRef.current.clear();
          setNotifications([]);
          return;
        }
        if (wsRef.current) {
          wsRef.current.emit('auth-refresh', api.getAccessToken());
        }
      }).catch((error) => {
        if (active) console.error('Unable to record user activity:', error);
      });
    };

    const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity, { passive: true });
    });

    return () => {
      active = false;
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });
    };
  }, [api, user, authChecking, authCheckFailed, lastActivitySignalRef, wsRef, setUser, setRooms, setRoomsLoadError, setConnected, setReconnecting, socketRoomStatesRef, setNotifications]);
}
