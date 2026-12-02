import { describe, expect, it } from 'vitest';
import { buildDigest, shorten } from './digest';
import type { Post, Preferences } from './types';

const now = Date.parse('2026-12-01T12:00:00Z');
const mk = (o: Partial<Post>): Post => ({
  id: '1', platform: 'x', author: 'a', text: 't', createdAt: '2026-12-01T11:00:00Z', ...o,
});
const prefs: Preferences = {
  platforms: ['x', 'bluesky'], keywords: ['holz'], mutedKeywords: ['werbung'], favoriteAuthors: [], onlyMedia: false,
};

describe('buildDigest', () => {
  it('filtert Plattformen und stummgeschaltete Begriffe', () => {
    const out = buildDigest([
      mk({ id: '1' }),
      mk({ id: '2', platform: 'tiktok' }),
      mk({ id: '3', text: 'Werbung hier' }),
    ], prefs, now);
    expect(out.map((p) => p.id)).toEqual(['1']);
  });
  it('bevorzugt Stichwort-Treffer', () => {
    const out = buildDigest([mk({ id: 'a' }), mk({ id: 'b', text: 'Holz Neuigkeit' })], prefs, now);
    expect(out[0].id).toBe('b');
  });
  it('entfernt Duplikate', () => {
    expect(buildDigest([mk({}), mk({})], prefs, now)).toHaveLength(1);
  });
});

describe('onlyMedia', () => {
  it('zeigt nur Beiträge mit Medien', () => {
    const out = buildDigest([
      mk({ id: 'a' }),
      mk({ id: 'b', media: [{ kind: 'image', uri: 'https://x/y.jpg' }] }),
    ], { ...prefs, onlyMedia: true }, now);
    expect(out.map((p) => p.id)).toEqual(['b']);
  });
});

describe('shorten', () => {
  it('kürzt lange Texte', () => {
    expect(shorten('x'.repeat(200), 10)).toHaveLength(10);
  });
});
