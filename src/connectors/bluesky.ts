import type { Connector, Post } from '../core/types';

const API = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed';

interface FeedItem {
  post: {
    uri: string;
    author: { handle: string };
    record: { text?: string; createdAt?: string };
    likeCount?: number;
    replyCount?: number;
    repostCount?: number;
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
          url: `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split('/').pop()}`,
        }));
      }),
    );
    return results.flat();
  },
});
