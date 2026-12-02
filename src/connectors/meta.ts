import type { Connector, Media, Post } from '../core/types';

// Meta ändert Versionen regelmäßig; bei Ablauf hier anpassen.
export const GRAPH_VERSION = 'v23.0';
const BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

export interface MetaConfig {
  pageId?: string;       // Facebook-Seiten-ID
  pageToken?: string;    // Seiten-Zugriffstoken
  igUserId?: string;     // Instagram-Business-Konto-ID
}

interface FbAttachment {
  media_type?: string;   // z. B. photo, video, album, link
  media?: { image?: { src?: string }; source?: string };
  subattachments?: { data?: FbAttachment[] };
}
interface FbPost {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  likes?: { summary?: { total_count?: number } };
  comments?: { summary?: { total_count?: number } };
  shares?: { count?: number };
  attachments?: { data?: FbAttachment[] };
}
interface IgChild { media_type?: string; media_url?: string; thumbnail_url?: string }
interface IgMedia extends IgChild {
  id: string;
  caption?: string;
  timestamp: string;
  permalink?: string;
  like_count?: number;
  comments_count?: number;
  children?: { data?: IgChild[] };
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${BASE}/${path}?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error(`Meta API ${res.status}`);
  return (await res.json()) as T;
}

function fbMedia(att?: FbAttachment): Media[] {
  if (!att) return [];
  const subs = att.subattachments?.data;
  if (subs?.length) return subs.flatMap(fbMedia);
  const src = att.media?.image?.src;
  if (att.media_type === 'video') {
    return [{ kind: 'video', uri: att.media?.source, thumbnail: src }];
  }
  if (att.media_type === 'photo' && src) return [{ kind: 'image', uri: src }];
  return [];
}

function igMedia(m: IgChild): Media[] {
  if (m.media_type === 'VIDEO') {
    return [{ kind: 'video', uri: m.media_url, thumbnail: m.thumbnail_url }];
  }
  return m.media_url ? [{ kind: 'image', uri: m.media_url }] : [];
}

export const facebookConnector = (cfg: MetaConfig): Connector => ({
  platform: 'facebook',
  label: 'Facebook',
  async fetchPosts() {
    if (!cfg.pageId || !cfg.pageToken) throw new Error('Facebook nicht konfiguriert');
    const sub = 'media_type,media{image,source}';
    const json = await getJson<{ data: FbPost[] }>(`${cfg.pageId}/posts`, {
      fields:
        'id,message,created_time,permalink_url,likes.summary(true),comments.summary(true),shares,' +
        `attachments{${sub},subattachments{${sub}}}`,
      limit: '25',
      access_token: cfg.pageToken,
    });
    return json.data.map((p): Post => ({
      id: p.id,
      platform: 'facebook',
      author: 'Meine Seite',
      text: p.message ?? '',
      url: p.permalink_url,
      createdAt: p.created_time,
      likes: p.likes?.summary?.total_count,
      comments: p.comments?.summary?.total_count,
      shares: p.shares?.count,
      media: p.attachments?.data?.flatMap(fbMedia),
    }));
  },
});

export const instagramConnector = (cfg: MetaConfig): Connector => ({
  platform: 'instagram',
  label: 'Instagram',
  async fetchPosts() {
    // Instagram-Business-Abfragen nutzen das Zugriffstoken der verknüpften Facebook-Seite.
    if (!cfg.igUserId || !cfg.pageToken) throw new Error('Instagram nicht konfiguriert');
    const json = await getJson<{ data: IgMedia[] }>(`${cfg.igUserId}/media`, {
      fields:
        'id,caption,timestamp,permalink,like_count,comments_count,media_type,media_url,thumbnail_url,' +
        'children{media_type,media_url,thumbnail_url}',
      limit: '25',
      access_token: cfg.pageToken,
    });
    return json.data.map((m): Post => ({
      id: m.id,
      platform: 'instagram',
      author: 'Mein Instagram',
      text: m.caption ?? '',
      url: m.permalink,
      createdAt: m.timestamp,
      likes: m.like_count,
      comments: m.comments_count,
      media: m.children?.data?.length ? m.children.data.flatMap(igMedia) : igMedia(m),
    }));
  },
});
