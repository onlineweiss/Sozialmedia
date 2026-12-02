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
  it('liest Instagram-Karussell und Video', async () => {
    stub({ data: [
      { id: '1', timestamp: 't', media_type: 'CAROUSEL_ALBUM', children: { data: [
        { media_type: 'IMAGE', media_url: 'a.jpg' }, { media_type: 'IMAGE', media_url: 'b.jpg' }] } },
      { id: '2', timestamp: 't', media_type: 'VIDEO', media_url: 'v.mp4', thumbnail_url: 'v.jpg' },
    ] });
    const [car, vid] = await instagramConnector({ igUserId: 'I', pageToken: 'T' }).fetchPosts();
    expect(car.media).toEqual([{ kind: 'image', uri: 'a.jpg' }, { kind: 'image', uri: 'b.jpg' }]);
    expect(vid.media).toEqual([{ kind: 'video', uri: 'v.mp4', thumbnail: 'v.jpg' }]);
  });
  it('liest Facebook-Foto, Album und Video', async () => {
    stub({ data: [
      { id: '1', created_time: 't', attachments: { data: [{ media_type: 'photo', media: { image: { src: 'p.jpg' } } }] } },
      { id: '2', created_time: 't', attachments: { data: [{ media_type: 'album', subattachments: { data: [
        { media_type: 'photo', media: { image: { src: 'a.jpg' } } }, { media_type: 'photo', media: { image: { src: 'b.jpg' } } }] } }] } },
      { id: '3', created_time: 't', attachments: { data: [{ media_type: 'video', media: { image: { src: 't.jpg' } } }] } },
    ] });
    const [a, b, c] = await facebookConnector({ pageId: 'P', pageToken: 'T' }).fetchPosts();
    expect(a.media).toEqual([{ kind: 'image', uri: 'p.jpg' }]);
    expect(b.media).toHaveLength(2);
    expect(c.media).toEqual([{ kind: 'video', uri: undefined, thumbnail: 't.jpg' }]);
  });
  it('wirft ohne Zugangsdaten', async () => {
    await expect(facebookConnector({}).fetchPosts()).rejects.toThrow();
  });
  it('wirft bei API-Fehler', async () => {
    stub({}, false);
    await expect(facebookConnector({ pageId: 'P', pageToken: 'T' }).fetchPosts()).rejects.toThrow('400');
  });
});
