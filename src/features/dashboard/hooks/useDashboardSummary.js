import { useMemo } from 'react';

/**
 * Derives the dashboard view model from the current room, notification, and
 * PLC snapshots. Keeps grouping/counting rules out of the application shell.
 */
export default function useDashboardSummary({ rooms, notifications, plcStatuses }) {
  const floors = useMemo(() => {
    const result = {};
    rooms.forEach((room) => {
      const floorNum = room.floor;
      if (floorNum == null) return;
      if (!result[floorNum]) result[floorNum] = [];
      result[floorNum].push(room);
    });
    Object.values(result).forEach((list) => {
      list.sort((a, b) => parseInt(a.room, 10) - parseInt(b.room, 10));
    });
    return result;
  }, [rooms]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const plcConnections = Object.values(plcStatuses);
  const allPlcsConnected = plcConnections.length > 0 &&
    plcConnections.every(Boolean);

  return { floors, unreadCount, allPlcsConnected };
}
