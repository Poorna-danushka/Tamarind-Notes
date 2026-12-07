export type ImageQuality = 'small' | 'medium' | 'large';

export type ReadPerformance = {
  slowReadStreak: number;
  fastReadStreak: number;
  slowConnection: boolean;
  responsiveConnection: boolean;
};

export type NetworkQualityInput = ReadPerformance & {
  type: string;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
  isConnectionExpensive: boolean | null;
  cellularGeneration: string | null;
};

export const INITIAL_READ_PERFORMANCE: ReadPerformance = {
  slowReadStreak: 0,
  fastReadStreak: 0,
  slowConnection: false,
  responsiveConnection: false,
};

export function performanceForTransport(
  previousTransport: string,
  currentTransport: string,
  performance: ReadPerformance,
): ReadPerformance {
  return previousTransport === currentTransport ? performance : INITIAL_READ_PERFORMANCE;
}

const SLOW_READ_THRESHOLD_MS = 2_500;
const FAST_READ_THRESHOLD_MS = 1_500;

export function observeRecipeRead(
  current: ReadPerformance,
  durationMs: number,
  failed: boolean,
): ReadPerformance {
  if (failed || durationMs > SLOW_READ_THRESHOLD_MS) {
    const slowReadStreak = current.slowReadStreak + 1;
    return {
      slowReadStreak,
      fastReadStreak: 0,
      slowConnection: current.slowConnection || slowReadStreak >= 2,
      responsiveConnection: slowReadStreak >= 2 ? false : current.responsiveConnection,
    };
  }

  if (durationMs < FAST_READ_THRESHOLD_MS) {
    const fastReadStreak = current.fastReadStreak + 1;
    return {
      slowReadStreak: 0,
      fastReadStreak,
      slowConnection: fastReadStreak >= 2 ? false : current.slowConnection,
      responsiveConnection: current.responsiveConnection || fastReadStreak >= 2,
    };
  }

  return { ...current, slowReadStreak: 0, fastReadStreak: 0 };
}

export function deriveImageQuality(input: NetworkQualityInput): ImageQuality {
  if (input.isConnected !== true || input.isInternetReachable !== true) return 'small';
  if (input.isConnectionExpensive === true || input.slowConnection) return 'small';

  if (input.type === 'wifi') {
    if (input.isConnectionExpensive !== false) return 'medium';
    return input.responsiveConnection ? 'large' : 'medium';
  }

  if (input.type === 'cellular') {
    if (input.cellularGeneration === '2g' || input.cellularGeneration === '3g') return 'small';
    return 'medium';
  }

  return 'small';
}
