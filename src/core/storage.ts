import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Preferences } from './types';

export const DEFAULT_PREFS: Preferences = {
  platforms: ['facebook', 'instagram', 'tiktok', 'x', 'bluesky'],
  keywords: [],
  mutedKeywords: [],
  favoriteAuthors: [],
};
const KEY = 'prefs.v1';

export async function loadPrefs(): Promise<Preferences> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}
export const savePrefs = (p: Preferences) => AsyncStorage.setItem(KEY, JSON.stringify(p));
