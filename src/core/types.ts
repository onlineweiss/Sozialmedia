export type Platform = 'facebook' | 'instagram' | 'tiktok' | 'x' | 'bluesky';

export interface Post {
  id: string;
  platform: Platform;
  author: string;
  text: string;
  url?: string;
  createdAt: string; // ISO
  likes?: number;
  comments?: number;
  shares?: number;
}

export interface Preferences {
  platforms: Platform[];        // aktive Quellen
  keywords: string[];           // Themen, die wichtig sind
  mutedKeywords: string[];      // Themen, die ausgeblendet werden
  favoriteAuthors: string[];    // Konten, die bevorzugt werden
}

export interface Connector {
  platform: Platform;
  label: string;
  fetchPosts(): Promise<Post[]>;
}
