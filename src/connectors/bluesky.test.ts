import { describe, expect, it } from 'vitest';
import { embedMedia } from './bluesky';

describe('embedMedia', () => {
  it('liest Bilder', () => {
    expect(embedMedia({ $type: 'app.bsky.embed.images#view', images: [{ thumb: 't', fullsize: 'f', alt: 'a' }] }))
      .toEqual([{ kind: 'image', uri: 'f', alt: 'a' }]);
  });
  it('liest Video', () => {
    expect(embedMedia({ $type: 'app.bsky.embed.video#view', playlist: 'p.m3u8', thumbnail: 't' }))
      .toEqual([{ kind: 'video', uri: 'p.m3u8', thumbnail: 't', alt: undefined }]);
  });
  it('liest Medien aus recordWithMedia', () => {
    expect(embedMedia({ $type: 'app.bsky.embed.recordWithMedia#view',
      media: { $type: 'app.bsky.embed.images#view', images: [{ thumb: 't' }] } })).toHaveLength(1);
  });
  it('ignoriert alles andere', () => {
    expect(embedMedia({ $type: 'app.bsky.embed.external#view' })).toEqual([]);
    expect(embedMedia(undefined)).toEqual([]);
  });
});
