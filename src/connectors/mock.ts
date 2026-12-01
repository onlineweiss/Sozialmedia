import type { Connector, Platform, Post } from '../core/types';

// Platzhalter, bis offizielle API-Zugänge (Meta Graph, X API, TikTok) eingerichtet sind.
const hours = (h: number) => new Date(Date.now() - h * 3.6e6).toISOString();

const DEMO: Record<'facebook' | 'instagram' | 'tiktok' | 'x', Post[]> = {
  facebook: [
    { id: 'f1', platform: 'facebook', author: 'Demo Seite', text: 'Neuer Beitrag zu Holzbau und Nachhaltigkeit.', createdAt: hours(2), likes: 40, comments: 5 },
  ],
  instagram: [
    { id: 'i1', platform: 'instagram', author: 'demo_account', text: 'Baustellen-Update: Dachstuhl steht!', createdAt: hours(5), likes: 220, comments: 12 },
  ],
  tiktok: [
    { id: 't1', platform: 'tiktok', author: 'demo_creator', text: 'Zimmermann-Tricks in 30 Sekunden', createdAt: hours(9), likes: 1500, shares: 80 },
  ],
  x: [
    { id: 'x1', platform: 'x', author: 'demo_news', text: 'Eilmeldung: Neue Förderung für Holzbau angekündigt.', createdAt: hours(1), likes: 90, shares: 30 },
  ],
};

export const mockConnector = (platform: keyof typeof DEMO): Connector => ({
  platform: platform as Platform,
  label: `${platform} (Demo)`,
  fetchPosts: async () => DEMO[platform],
});
