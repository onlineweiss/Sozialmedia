import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList, Linking, Pressable, RefreshControl, SafeAreaView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { MediaView } from './src/components/MediaView';
import { buildConnectors, loadAll } from './src/connectors';
import { buildDigest, shorten } from './src/core/digest';
import type { MetaConfig } from './src/connectors/meta';
import { DEFAULT_PREFS, loadMeta, loadPrefs, savePrefs, saveMeta } from './src/core/storage';
import type { Platform, Post, Preferences } from './src/core/types';

const PLATFORMS: Platform[] = ['facebook', 'instagram', 'tiktok', 'x', 'bluesky'];
const csv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export default function App() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [posts, setPosts] = useState<Post[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [meta, setMeta] = useState<MetaConfig>({});
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const refresh = useCallback(async (cfg: MetaConfig = meta) => {
    setLoading(true);
    const { posts, failed } = await loadAll(buildConnectors(['bsky.app'], cfg));
    setPosts(posts);
    setFailed(failed);
    setLoading(false);
  }, [meta]);

  useEffect(() => {
    (async () => {
      setPrefs(await loadPrefs());
      const m = await loadMeta();
      setMeta(m);
      refresh(m);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (p: Preferences) => { setPrefs(p); savePrefs(p); };
  const digest = useMemo(() => buildDigest(posts, prefs), [posts, prefs]);

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="auto" />
      <View style={s.header}>
        <Text style={s.title}>Mein Überblick</Text>
        <Pressable onPress={() => setShowSettings((v) => !v)}><Text style={s.link}>{showSettings ? 'Fertig' : 'Filter'}</Text></Pressable>
      </View>

      {showSettings && (
        <View style={s.panel}>
          <View style={s.row}>
            {PLATFORMS.map((pl) => {
              const on = prefs.platforms.includes(pl);
              return (
                <Pressable key={pl} style={[s.chip, on && s.chipOn]}
                  onPress={() => update({ ...prefs, platforms: on ? prefs.platforms.filter((x) => x !== pl) : [...prefs.platforms, pl] })}>
                  <Text style={on ? s.chipOnText : undefined}>{pl}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable style={[s.chip, prefs.onlyMedia && s.chipOn, { alignSelf: 'flex-start' }]}
            onPress={() => update({ ...prefs, onlyMedia: !prefs.onlyMedia })}>
            <Text style={prefs.onlyMedia ? s.chipOnText : undefined}>Nur Beiträge mit Bild/Video</Text>
          </Pressable>
          <TextInput style={s.input} placeholder="Wichtige Themen (Komma-getrennt)" defaultValue={prefs.keywords.join(', ')}
            onEndEditing={(e) => update({ ...prefs, keywords: csv(e.nativeEvent.text) })} />
          <TextInput style={s.input} placeholder="Ausblenden (Komma-getrennt)" defaultValue={prefs.mutedKeywords.join(', ')}
            onEndEditing={(e) => update({ ...prefs, mutedKeywords: csv(e.nativeEvent.text) })} />
          <Text style={s.meta}>Meta-Zugang (Facebook-Seite / Instagram-Business)</Text>
          {(['pageId', 'pageToken', 'igUserId'] as const).map((k) => (
            <TextInput key={k} style={s.input} autoCapitalize="none" autoCorrect={false}
              secureTextEntry={k === 'pageToken'}
              placeholder={{ pageId: 'Facebook-Seiten-ID', pageToken: 'Seiten-Zugriffstoken', igUserId: 'Instagram-Business-ID' }[k]}
              defaultValue={meta[k]}
              onEndEditing={(e) => { const n = { ...meta, [k]: e.nativeEvent.text.trim() }; setMeta(n); saveMeta(n); refresh(n); }} />
          ))}
          <TextInput style={s.input} placeholder="Lieblingskonten (Komma-getrennt)" defaultValue={prefs.favoriteAuthors.join(', ')}
            onEndEditing={(e) => update({ ...prefs, favoriteAuthors: csv(e.nativeEvent.text) })} />
        </View>
      )}

      {failed.length > 0 && <Text style={s.warn}>Nicht erreichbar: {failed.join(', ')}</Text>}

      <FlatList
        data={digest}
        keyExtractor={(p) => `${p.platform}:${p.id}`}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => refresh()} />}
        ListEmptyComponent={<Text style={s.empty}>Keine Beiträge für deine Filter.</Text>}
        renderItem={({ item }) => (
          <Pressable style={s.card} onPress={() => item.url && Linking.openURL(item.url)}>
            <Text style={s.meta}>{item.platform} · {item.author}</Text>
            <Text style={s.text}>{shorten(item.text, 200)}</Text>
            {item.media?.length ? <MediaView media={item.media} postUrl={item.url} /> : null}
            <Text style={s.meta}>♥ {item.likes ?? 0}  💬 {item.comments ?? 0}</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f4f4f6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 22, fontWeight: '700' },
  link: { color: '#2563eb', fontSize: 16 },
  panel: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, backgroundColor: '#e5e7eb' },
  chipOn: { backgroundColor: '#2563eb' },
  chipOnText: { color: '#fff' },
  input: { backgroundColor: '#fff', borderRadius: 8, padding: 10 },
  warn: { color: '#b45309', paddingHorizontal: 16 },
  empty: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 6, padding: 14, borderRadius: 12, gap: 4 },
  meta: { color: '#6b7280', fontSize: 12 },
  text: { fontSize: 15 },
});
