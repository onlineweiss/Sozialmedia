import { afterEach, describe, expect, it, vi } from 'vitest';
import { facebookConnector, instagramConnector } from './meta';

afterEach(() => vi.unstubAllGlobals());
const stub = (body: unknown, ok = true) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok, status: ok ? 200 : 400, json: async () => body })));

describe('Meta-Connectoren', () => {
  it('mappt Facebook-Beiträge', async () => {
    stub({ data: [{ id: '1', message: 'Hallo', created_time: '2026-12-01T10:00:00Z',
      likes: { summary: { total_count: 3 } }, comments: { summary: { total_count: 2 } }, shares: { count: 1 } }] });
    const [p] = await facebookConnector({ pageId: 'P', pageToken: 'T' }).fetchPosts();
    expect(p).toMatchObject({ platform: 'facebook', text: 'Hallo', likes: 3, comments: 2, shares: 1 });
  });
  it('mappt Instagram-Beiträge', async () => {
    stub({ data: [{ id: '9', caption: 'Dach', timestamp: '2026-12-01T10:00:00Z', like_count: 7, comments_count: 1 }] });
    const [p] = await instagramConnector({ igUserId: 'I', pageToken: 'T' }).fetchPosts();
    expect(p).toMatchObject({ platform: 'instagram', text: 'Dach', likes: 7 });
  });
  it('wirft ohne Zugangsdaten', async () => {
    await expect(facebookConnector({}).fetchPosts()).rejects.toThrow();
  });
  it('wirft bei API-Fehler', async () => {
    stub({}, false);
    await expect(facebookConnector({ pageId: 'P', pageToken: 'T' }).fetchPosts()).rejects.toThrow('400');
  });
});
