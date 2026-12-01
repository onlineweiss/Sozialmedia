import type { Connector } from '../core/types';
import { blueskyConnector } from './bluesky';
import { facebookConnector, instagramConnector, type MetaConfig } from './meta';
import { mockConnector } from './mock';

export const buildConnectors = (blueskyHandles: string[], meta: MetaConfig = {}): Connector[] => [
  meta.pageId && meta.pageToken ? facebookConnector(meta) : mockConnector('facebook'),
  meta.igUserId && meta.pageToken ? instagramConnector(meta) : mockConnector('instagram'),
  mockConnector('tiktok'),
  mockConnector('x'),
  blueskyConnector(blueskyHandles),
];

/** Lädt alle Quellen; ein Fehler einer Quelle blockiert die anderen nicht. */
export async function loadAll(connectors: Connector[]) {
  const settled = await Promise.allSettled(connectors.map((c) => c.fetchPosts()));
  return {
    posts: settled.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])),
    failed: connectors.filter((_, i) => settled[i].status === 'rejected').map((c) => c.label),
  };
}
