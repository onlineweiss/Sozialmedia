export type Platform = 'facebook' | 'instagram' | 'tiktok' | 'x' | 'bluesky';

export interface Media {
  kind: 'image' | 'video';
  uri?: string;        // Bild-URL bzw. Video-Quelle (kann fehlen, z. B. bei Facebook-Videos)
  thumbnail?: string;  // Vorschaubild (bei Videos)
  alt?: string;
}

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
  media?: Media[];
}

export interface Preferences {
  platforms: Platform[];        // aktive Quellen
  keywords: string[];           // Themen, die wichtig sind
  mutedKeywords: string[];      // Themen, die ausgeblendet werden
  favoriteAuthors: string[];    // Konten, die bevorzugt werden
  onlyMedia: boolean;           // nur Beiträge mit Bild/Video
}

export interface Connector {
  platform: Platform;
  label: string;
  fetchPosts(): Promise<Post[]>;
}
