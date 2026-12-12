import AsyncStorage from '@react-native-async-storage/async-storage';

const key = (ownerId: number) => `@cloveleaf/first-use/v1/${ownerId}`;

export async function hasSeenGuide(ownerId: number) {
  return await AsyncStorage.getItem(key(ownerId)) === 'done';
}

export function finishGuide(ownerId: number) {
  return AsyncStorage.setItem(key(ownerId), 'done');
}

export function forgetGuide(ownerId: number) {
  return AsyncStorage.removeItem(key(ownerId));
}
