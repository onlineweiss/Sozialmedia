import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { MetaConfig } from '../connectors/meta';
import type { Preferences } from './types';

export const DEFAULT_PREFS: Preferences = {
  platforms: ['facebook', 'instagram', 'tiktok', 'x', 'bluesky'],
  keywords: [],
  mutedKeywords: [],
  favoriteAuthors: [],
  onlyMedia: false,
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

// Tokens gehören in den Schlüsselbund/Keystore, nicht in AsyncStorage.
const META_KEY = 'meta.config.v1';
export async function loadMeta(): Promise<MetaConfig> {
  try {
    const raw = await SecureStore.getItemAsync(META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
export const saveMeta = (c: MetaConfig) => SecureStore.setItemAsync(META_KEY, JSON.stringify(c));
