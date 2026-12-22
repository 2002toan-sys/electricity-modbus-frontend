import { useCallback, useEffect } from 'react';

/**
 * Owns the initial PLC connectivity snapshot and normalizes backend status
 * payloads into the floor-keyed boolean map consumed by SettingsPage.
 */
export default function usePlcStatuses({
  api,
  user,
  authChecking,
  authCheckFailed,
  setPlcStatuses,
}) {
  const updatePlcStatuses = useCallback((statuses) => {
    const entries = Object.entries(statuses || {});
    setPlcStatuses(Object.fromEntries(entries.map(([key, status]) => {
      const floor = status?.floor ?? key.replace(/^floor_/, '');
      const isConnected = typeof status === 'boolean'
        ? status
        : Boolean(status?.connected ?? status?.tcpConnected);
      return [floor, isConnected];
    })));
  }, [setPlcStatuses]);

  useEffect(() => {
    if (!user || authChecking || authCheckFailed) {
      setPlcStatuses({});
      return undefined;
    }

    let active = true;
    api.getPlcStatus()
      .then((result) => {
        if (active) updatePlcStatuses(result?.data);
      })
      .catch((error) => {
        if (active) console.error('Error loading PLC status:', error);
      });

    return () => {
      active = false;
    };
  }, [api, user, authChecking, authCheckFailed, setPlcStatuses, updatePlcStatuses]);

  return { updatePlcStatuses };
}
