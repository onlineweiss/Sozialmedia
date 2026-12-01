import type { Connector, Post } from '../core/types';

// Meta ändert Versionen regelmäßig; bei Ablauf hier anpassen.
export const GRAPH_VERSION = 'v23.0';
const BASE = `https://graph.facebook.com/${GRAPH_VERSION}`;

export interface MetaConfig {
  pageId?: string;       // Facebook-Seiten-ID
  pageToken?: string;    // Seiten-Zugriffstoken
  igUserId?: string;     // Instagram-Business-Konto-ID
}

interface FbPost {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  likes?: { summary?: { total_count?: number } };
  comments?: { summary?: { total_count?: number } };
  shares?: { count?: number };
}
interface IgMedia {
  id: string;
  caption?: string;
  timestamp: string;
  permalink?: string;
  like_count?: number;
  comments_count?: number;
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${BASE}/${path}?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error(`Meta API ${res.status}`);
  return (await res.json()) as T;
}

export const facebookConnector = (cfg: MetaConfig): Connector => ({
  platform: 'facebook',
  label: 'Facebook',
  async fetchPosts() {
    if (!cfg.pageId || !cfg.pageToken) throw new Error('Facebook nicht konfiguriert');
    const json = await getJson<{ data: FbPost[] }>(`${cfg.pageId}/posts`, {
      fields: 'id,message,created_time,permalink_url,likes.summary(true),comments.summary(true),shares',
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
      fields: 'id,caption,timestamp,permalink,like_count,comments_count',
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
    }));
  },
});
