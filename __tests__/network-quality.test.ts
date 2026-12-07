import { describe, expect, it } from '@jest/globals';
import { deriveImageQuality, INITIAL_READ_PERFORMANCE, observeRecipeRead, performanceForTransport } from '../src/features/network/networkQualityPolicy';

describe('network image quality policy', () => {
  it('reduces quality after two slow reads and recovers after two fast reads', () => {
    const firstSlow = observeRecipeRead(INITIAL_READ_PERFORMANCE, 2_600, false);
    expect(firstSlow.slowConnection).toBe(false);

    const slow = observeRecipeRead(firstSlow, 2_700, false);
    expect(slow.slowConnection).toBe(true);
    expect(slow.fastReadStreak).toBe(0);

    const firstFast = observeRecipeRead(slow, 1_400, false);
    expect(firstFast.slowConnection).toBe(true);
    const recovered = observeRecipeRead(firstFast, 1_200, false);
    expect(recovered.slowConnection).toBe(false);
    expect(recovered.responsiveConnection).toBe(true);
  });

  it('does not recover from a slow connection after only one fast read', () => {
    const firstSlow = observeRecipeRead(INITIAL_READ_PERFORMANCE, 2_600, false);
    const slow = observeRecipeRead(firstSlow, 2_700, false);
    const interruptedFastStreak = observeRecipeRead(slow, 1_500, false);
    const nextSlow = observeRecipeRead(interruptedFastStreak, 2_600, false);

    expect(interruptedFastStreak.slowConnection).toBe(true);
    expect(nextSlow.slowConnection).toBe(true);
    expect(nextSlow.slowReadStreak).toBe(1);
  });

  it('counts consecutive request failures as slow reads and resets observations on transport change', () => {
    const firstFailure = observeRecipeRead(INITIAL_READ_PERFORMANCE, 100, true);
    const slow = observeRecipeRead(firstFailure, 100, true);
    expect(slow.slowConnection).toBe(true);

    expect(performanceForTransport('wifi', 'wifi', slow)).toEqual(slow);
    expect(performanceForTransport('wifi', 'cellular', slow)).toEqual(INITIAL_READ_PERFORMANCE);
  });

  it('chooses small images for slow Wi-Fi and large only for responsive unmetered Wi-Fi', () => {
    const wifi = {
      type: 'wifi',
      isConnected: true,
      isInternetReachable: true,
      isConnectionExpensive: false,
      cellularGeneration: null,
      ...INITIAL_READ_PERFORMANCE,
    };

    expect(deriveImageQuality({ ...wifi, slowConnection: true })).toBe('small');
    expect(deriveImageQuality({ ...wifi, responsiveConnection: true })).toBe('large');
    expect(deriveImageQuality({ ...wifi, isConnectionExpensive: true, responsiveConnection: true })).toBe('small');
  });

  it('uses small quality when reachability or connection type is unknown', () => {
    expect(deriveImageQuality({
      type: 'unknown',
      isConnected: null,
      isInternetReachable: null,
      isConnectionExpensive: null,
      cellularGeneration: null,
      ...INITIAL_READ_PERFORMANCE,
    })).toBe('small');
  });
});
