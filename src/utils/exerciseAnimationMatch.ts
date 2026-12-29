import { ANIMATION_CATALOG } from '../shared/exerciseAnimationCatalog.ts';

/** Tokens that mean the same thing across exercise names. */
const TOKEN_ALIASES: Record<string, string> = {
  single: 'one',
};

/** Lowercase, accent-free tokens; trailing plural "s" is dropped. */
function tokens(value: string): string[] {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((raw) => {
      const token = raw.length > 3 && raw.endsWith('s') ? raw.slice(0, -1) : raw;
      return TOKEN_ALIASES[token] ?? token;
    });
}

/**
 * Best catalog slug whose name words all appear in `name`; the most specific
 * (longest) catalog name wins, so "Front Squat" picks front-squat over squat.
 * Returns null when no catalog name fits, so an unknown exercise never shows
 * the wrong guide.
 */
export function matchCatalogSlug(name: string): string | null {
  const query = new Set(tokens(name));
  if (query.size === 0) return null;
  let best: { slug: string; size: number } | null = null;
  for (const [slug, catalogName] of ANIMATION_CATALOG) {
    const words = tokens(catalogName);
    if (words.length === 0 || !words.every((word) => query.has(word))) continue;
    if (best && words.length <= best.size) continue;
    best = { slug, size: words.length };
  }
  return best?.slug ?? null;
}

/** Frame order 0..n-1..1 so the animation plays forward and back. */
export function animationSequence(frameCount: number): number[] {
  const sequence = Array.from({ length: frameCount }, (_, index) => index);
  for (let index = frameCount - 2; index > 0; index -= 1) sequence.push(index);
  return sequence;
}
