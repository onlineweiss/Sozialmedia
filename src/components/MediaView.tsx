import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Media } from '../core/types';

const RATIO = 4 / 3;

function Player({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => { p.play(); });
  return <VideoView player={player} style={StyleSheet.absoluteFill} nativeControls contentFit="contain" />;
}

function VideoItem({ media, postUrl, width }: { media: Media; postUrl?: string; width: number }) {
  const [playing, setPlaying] = useState(false);
  const open = () => {
    if (media.uri) setPlaying(true);
    else if (postUrl) Linking.openURL(postUrl); // keine direkte Video-Adresse geliefert
  };
  return (
    <View style={{ width, height: width / RATIO, backgroundColor: '#000' }}>
      {playing && media.uri ? (
        <Player uri={media.uri} />
      ) : (
        <Pressable style={StyleSheet.absoluteFill} onPress={open}
          accessibilityRole="button" accessibilityLabel={media.alt ?? 'Video abspielen'}>
          {media.thumbnail ? <Image source={{ uri: media.thumbnail }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
          <View style={s.playWrap}><View style={s.play}><Text style={s.playIcon}>▶</Text></View></View>
        </Pressable>
      )}
    </View>
  );
}

export function MediaView({ media, postUrl }: { media: Media[]; postUrl?: string }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  if (!media.length) return null;
  return (
    <View style={s.box} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <FlatList
          data={media}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(m, i) => `${i}:${m.uri ?? m.thumbnail}`}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          renderItem={({ item }) =>
            item.kind === 'video' ? (
              <VideoItem media={item} postUrl={postUrl} width={width} />
            ) : (
              <Image source={{ uri: item.uri }} accessibilityLabel={item.alt}
                style={{ width, height: width / RATIO }} resizeMode="cover" />
            )
          }
        />
      )}
      {media.length > 1 && <Text style={s.count}>{index + 1}/{media.length}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderRadius: 10, overflow: 'hidden', backgroundColor: '#e5e7eb' },
  playWrap: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  play: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  playIcon: { color: '#fff', fontSize: 18 },
  count: { position: 'absolute', top: 8, right: 8, color: '#fff', backgroundColor: 'rgba(0,0,0,0.6)', fontSize: 11, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: 'hidden' },
});
