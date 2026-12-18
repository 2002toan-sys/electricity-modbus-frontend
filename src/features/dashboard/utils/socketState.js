/**
 * Convert the backend roomStateUpdate payload into per-room patches.
 * Preserve the existing backend event contract and ignore stale timestamps.
 */
export function buildRoomStatePatches(data) {
  const roomStates = data?.roomStates || {};
  const coilStates = data?.coilStates || {};
  const roomKeys = new Set([...Object.keys(roomStates), ...Object.keys(coilStates)]);
  const patches = new Map();

  roomKeys.forEach((roomKey) => {
    const remoteRoomState = roomStates[roomKey];
    const remoteCoilState = coilStates[roomKey];
    const patch = {};

    if (remoteRoomState?.state !== undefined) patch.state = remoteRoomState.state;
    if (remoteRoomState?.stateName !== undefined) patch.stateName = remoteRoomState.stateName;
    if (remoteRoomState?.x_input !== undefined) patch.x_input = remoteRoomState.x_input;
    const mainStatus = remoteRoomState?.y_output_main ?? remoteCoilState?.y_output_main;
    const subStatus = remoteRoomState?.y_output_sub ?? remoteCoilState?.y_output_sub;
    if (mainStatus !== undefined) patch.mainStatus = mainStatus;
    if (subStatus !== undefined) patch.subStatus = subStatus;
    const timestamp = remoteRoomState?.timestamp ?? remoteCoilState?.timestamp;
    if (timestamp !== undefined) patch.timestamp = timestamp;

    patches.set(roomKey, patch);
  });

  return patches;
}

export function isIncomingSocketPatchNewer(previous, patch) {
  const previousTimestamp = Date.parse(previous?.timestamp);
  const incomingTimestamp = Date.parse(patch?.timestamp);
  return !(
    Number.isFinite(previousTimestamp) &&
    Number.isFinite(incomingTimestamp) &&
    incomingTimestamp < previousTimestamp
  );
}
