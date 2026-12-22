import { useCallback, useEffect } from 'react';

export default function useNotifications({
  api,
  user,
  authChecking,
  authCheckFailed,
  notifications,
  setNotifications,
}) {
  const loadNotifications = useCallback(async () => {
    try {
      const result = await api.getNotifications();
      const sorted = [...(Array.isArray(result) ? result : [])]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setNotifications(sorted.slice(0, 100));
    } catch (error) {
      console.error('Error loading notifications:', error);
      setNotifications([]);
    }
  }, [api, setNotifications]);

  useEffect(() => {
    if (!user || authChecking || authCheckFailed) {
      setNotifications([]);
      return undefined;
    }

    let active = true;
    api.getNotifications()
      .then((result) => {
        if (!active) return;
        const sorted = [...(Array.isArray(result) ? result : [])]
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        setNotifications(sorted.slice(0, 100));
      })
      .catch((error) => {
        if (!active) return;
        console.error('Error loading notifications:', error);
        setNotifications([]);
      });

    return () => {
      active = false;
    };
  }, [api, user, authChecking, authCheckFailed, setNotifications]);

  const markAsRead = useCallback(async (id) => {
    try {
      await api.updateNotificationReadStatus(id, true);
      setNotifications((previous) => previous.map((item) => (
        item.id === id ? { ...item, read: true } : item
      )));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, [api, setNotifications]);

  const clearAllNotifications = useCallback(async () => {
    try {
      await api.clearAllNotifications();
      setNotifications([]);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }, [api, setNotifications]);

  return { loadNotifications, markAsRead, clearAllNotifications };
}
