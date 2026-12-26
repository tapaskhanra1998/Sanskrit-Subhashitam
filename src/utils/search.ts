import { SearchScope, Subhashita } from '../types';
import { getBaseLetter, getPadaSegments } from './devanagari';

/**
 * Normalize Latin diacritics & loose transliteration aliases (sh/s, ch/c, v/w, ee/i, oo/u)
 * so learners typing plain ASCII like "vidya", "kshama", "shanti", or "satya" match accurately.
 */
export function normalizeAsciiPhonetic(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘"“”.,;:!?|।॥()\-]/g, ' ')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/aa/g, 'a')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizePlain(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0901\u0902]/g, 'ं')
    .replace(/[।॥"'“”‘’.,;:!?()\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesSearch(
  item: Subhashita,
  rawQuery: string,
  scope: SearchScope,
): boolean {
  const q = rawQuery.trim();
  if (!q) return true;

  const qLower = q.toLowerCase();
  const qPlain = normalizePlain(q);
  const qPhonetic = normalizeAsciiPhonetic(q);

  const dev = item.devanagari;
  const devPlain = normalizePlain(dev);
  const iastPlain = normalizePlain(item.iast);
  const iastPhonetic = normalizeAsciiPhonetic(item.iast);
  const meaningLower = item.translation.toLowerCase();
  const noteLower = item.note.toLowerCase();
  const sourceLower = item.source.toLowerCase();
  const authorLower = item.author.toLowerCase();
  const meterLower = item.meter.toLowerCase();
  const anvayaPlain = normalizePlain(item.anvaya);
  const tagsText = item.tags.join(' ').toLowerCase();
  const wordText = item.words.map((w) => `${w.sa} ${w.iast} ${w.meaning}`).join(' ');
  const wordPlain = normalizePlain(wordText);
  const wordPhonetic = normalizeAsciiPhonetic(wordText);

  if (scope === 'starts') {
    const padas = getPadaSegments(item);
    return (
      devPlain.startsWith(qPlain) ||
      iastPlain.startsWith(qPlain) ||
      iastPhonetic.startsWith(qPhonetic) ||
      padas.some((p) => normalizePlain(p).startsWith(qPlain)) ||
      (q.length === 1 && getBaseLetter(dev) === q)
    );
  }

  if (scope === 'exact') {
    return (
      dev.includes(q) ||
      item.iast.toLowerCase().includes(qLower) ||
      meaningLower.includes(qLower) ||
      item.anvaya.includes(q)
    );
  }

  if (scope === 'meaning') {
    return meaningLower.includes(qLower) || noteLower.includes(qLower) || tagsText.includes(qLower);
  }

  if (scope === 'words') {
    return (
      wordPlain.includes(qPlain) ||
      (qPhonetic.length > 0 && wordPhonetic.includes(qPhonetic)) ||
      anvayaPlain.includes(qPlain)
    );
  }

  // scope === 'all'
  return (
    dev.includes(q) ||
    devPlain.includes(qPlain) ||
    iastPlain.includes(qPlain) ||
    (qPhonetic.length > 0 && iastPhonetic.includes(qPhonetic)) ||
    meaningLower.includes(qLower) ||
    noteLower.includes(qLower) ||
    sourceLower.includes(qLower) ||
    authorLower.includes(qLower) ||
    meterLower.includes(qLower) ||
    tagsText.includes(qLower) ||
    anvayaPlain.includes(qPlain) ||
    wordPlain.includes(qPlain) ||
    (qPhonetic.length > 0 && wordPhonetic.includes(qPhonetic)) ||
    item.accession.toLowerCase().includes(qLower)
  );
}

/** Pick a deterministic daily verse based on today's local date. */
export function getDailySubhashita(items: Subhashita[]): Subhashita {
  const now = new Date();
  const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 32 + now.getDate();
  return items[daySeed % items.length];
}
