import { describe, expect, it } from '@jest/globals';
import { deriveImageQuality, INITIAL_READ_PERFORMANCE, observeRecipeRead, performanceForTransport, type ImageQuality, type NetworkQualityInput } from '../src/features/network/networkQualityPolicy';
import { mealImageVariantUrl } from '../src/features/recipes/services/mealImageUrl';

const knownWifi: NetworkQualityInput = {
  type: 'wifi',
  isConnected: true,
  isInternetReachable: true,
  isConnectionExpensive: false,
  cellularGeneration: null,
  ...INITIAL_READ_PERFORMANCE,
};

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

  it('maps the Wi-Fi quality decision to the requested server image URL', () => {
    const url = 'https://www.themealdb.com/images/media/meals/sample.jpg';
    const firstChoice = deriveImageQuality(knownWifi);
    const firstFastRead = observeRecipeRead(INITIAL_READ_PERFORMANCE, 1_499, false);
    const responsive = observeRecipeRead(firstFastRead, 1_499, false);
    const largeChoice = deriveImageQuality({ ...knownWifi, ...responsive });

    expect(firstChoice).toBe('medium');
    expect(mealImageVariantUrl(url, firstChoice)).toBe(`${url}/medium`);
    expect(largeChoice).toBe('large');
    expect(mealImageVariantUrl(url, largeChoice)).toBe(`${url}/large`);
  });

  it.each([
    ['2g', 'small'],
    ['3g', 'small'],
    ['4g', 'medium'],
    ['5g', 'medium'],
    [null, 'medium'],
  ] as [NetworkQualityInput['cellularGeneration'], ImageQuality][]) (
    'selects %s quality for that cellular generation', (cellularGeneration, expected) => {
      expect(deriveImageQuality({
        ...knownWifi,
        type: 'cellular',
        isConnectionExpensive: false,
        cellularGeneration,
      })).toBe(expected);
    },
  );

  it('uses a small image until reachability is confirmed or when offline', () => {
    expect(deriveImageQuality({ ...knownWifi, isInternetReachable: null })).toBe('small');
    expect(deriveImageQuality({ ...knownWifi, isConnected: false })).toBe('small');
  });

  it('requires two fast reads again after each transport change', () => {
    const responsive = observeRecipeRead(observeRecipeRead(INITIAL_READ_PERFORMANCE, 1_200, false), 1_000, false);
    expect(deriveImageQuality({ ...knownWifi, ...responsive })).toBe('large');

    const onCellular = performanceForTransport('wifi', 'cellular', responsive);
    expect(onCellular).toEqual(INITIAL_READ_PERFORMANCE);
    expect(deriveImageQuality({ ...knownWifi, ...onCellular, type: 'cellular', cellularGeneration: '4g' })).toBe('medium');

    const backOnWifi = performanceForTransport('cellular', 'wifi', onCellular);
    expect(backOnWifi).toEqual(INITIAL_READ_PERFORMANCE);
    expect(deriveImageQuality({ ...knownWifi, ...backOnWifi })).toBe('medium');
  });
});
