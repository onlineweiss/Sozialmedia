import type { Post, Preferences } from './types';

const norm = (s: string) => s.toLowerCase();

export function scorePost(post: Post, prefs: Preferences, now = Date.now()): number {
  const text = norm(post.text);
  let score = 0;
  for (const k of prefs.keywords) if (k && text.includes(norm(k))) score += 5;
  if (prefs.favoriteAuthors.some((a) => norm(a) === norm(post.author))) score += 4;
  const engagement = (post.likes ?? 0) + 2 * (post.comments ?? 0) + 3 * (post.shares ?? 0);
  score += Math.log10(1 + engagement);
  const ageH = Math.max(0, (now - new Date(post.createdAt).getTime()) / 3.6e6);
  score += Math.max(0, 3 - ageH / 12); // Frische-Bonus, 36h Abfall
  return score;
}

/** Filtert nach Einstellungen, entfernt Duplikate, sortiert nach Relevanz. */
export function buildDigest(posts: Post[], prefs: Preferences, now = Date.now()): Post[] {
  const seen = new Set<string>();
  return posts
    .filter((p) => prefs.platforms.includes(p.platform))
    .filter((p) => !prefs.onlyMedia || (p.media?.length ?? 0) > 0)
    .filter((p) => !prefs.mutedKeywords.some((k) => k && norm(p.text).includes(norm(k))))
    .filter((p) => {
      const key = `${p.platform}:${p.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((p) => ({ p, s: scorePost(p, prefs, now) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
}

/** Kurzfassung für die Kompaktansicht. */
export function shorten(text: string, max = 140): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + '…';
}
