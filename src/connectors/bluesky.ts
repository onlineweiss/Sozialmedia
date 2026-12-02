import type { Connector, Media, Post } from '../core/types';

const API = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed';

interface Embed {
  $type?: string;
  images?: { thumb?: string; fullsize?: string; alt?: string }[];
  playlist?: string;     // HLS-Stream
  thumbnail?: string;
  alt?: string;
  media?: Embed;         // bei recordWithMedia
}

export function embedMedia(e?: Embed): Media[] {
  if (!e) return [];
  if (e.$type?.startsWith('app.bsky.embed.recordWithMedia')) return embedMedia(e.media);
  if (e.$type?.startsWith('app.bsky.embed.images') && e.images) {
    return e.images
      .map((i): Media => ({ kind: 'image', uri: i.fullsize ?? i.thumb, alt: i.alt }))
      .filter((m) => m.uri);
  }
  if (e.$type?.startsWith('app.bsky.embed.video')) {
    return [{ kind: 'video', uri: e.playlist, thumbnail: e.thumbnail, alt: e.alt }];
  }
  return [];
}

interface FeedItem {
  post: {
    uri: string;
    author: { handle: string };
    record: { text?: string; createdAt?: string };
    likeCount?: number;
    replyCount?: number;
    repostCount?: number;
    embed?: Embed;
  };
}

/** Echte Quelle: öffentliche Bluesky-Profile (kein Login nötig). */
export const blueskyConnector = (handles: string[]): Connector => ({
  platform: 'bluesky',
  label: 'Bluesky',
  async fetchPosts() {
    const results = await Promise.all(
      handles.map(async (h): Promise<Post[]> => {
        const res = await fetch(`${API}?actor=${encodeURIComponent(h)}&limit=20`);
        if (!res.ok) return [];
        const json = (await res.json()) as { feed: FeedItem[] };
        return json.feed.map(({ post }) => ({
          id: post.uri,
          platform: 'bluesky' as const,
          author: post.author.handle,
          text: post.record.text ?? '',
          createdAt: post.record.createdAt ?? new Date().toISOString(),
          likes: post.likeCount,
          comments: post.replyCount,
          shares: post.repostCount,
          media: embedMedia(post.embed),
          url: `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split('/').pop()}`,
        }));
      }),
    );
    return results.flat();
  },
});
