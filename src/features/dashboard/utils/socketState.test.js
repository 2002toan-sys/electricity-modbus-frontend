import { describe, expect, it } from 'vitest';
import { buildRoomStatePatches, isIncomingSocketPatchNewer } from './socketState';

describe('buildRoomStatePatches', () => {
  it('combines room and coil state using room values as precedence', () => {
    const patches = buildRoomStatePatches({
      roomStates: {
        201: { state: '010', stateName: 'Check-in', y_output_main: true, timestamp: '2026-12-18T10:00:00Z' },
      },
      coilStates: {
        201: { y_output_main: false, y_output_sub: true },
        202: { y_output_main: false },
      },
    });

    expect(patches.get('201')).toEqual({
      state: '010',
      stateName: 'Check-in',
      mainStatus: true,
      subStatus: true,
      timestamp: '2026-12-18T10:00:00Z',
    });
    expect(patches.get('202')).toEqual({ mainStatus: false });
  });

  it('returns an empty map for an empty payload', () => {
    expect(buildRoomStatePatches(null)).toEqual(new Map());
  });
});

describe('isIncomingSocketPatchNewer', () => {
  it('rejects an older timestamp', () => {
    expect(isIncomingSocketPatchNewer(
      { timestamp: '2026-12-18T10:00:00Z' },
      { timestamp: '2026-12-18T09:59:00Z' },
    )).toBe(false);
  });

  it('accepts newer or unavailable timestamps', () => {
    expect(isIncomingSocketPatchNewer(
      { timestamp: '2026-12-18T09:59:00Z' },
      { timestamp: '2026-12-18T10:00:00Z' },
    )).toBe(true);
    expect(isIncomingSocketPatchNewer({}, { mainStatus: true })).toBe(true);
  });
});
