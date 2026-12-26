import { Subhashita } from '../types';

export interface VarnamalaGroup {
  id: string;
  label: string;
  sanskrit: string;
  letters: string[];
}

export const VARNAMALA_GROUPS: VarnamalaGroup[] = [
  {
    id: 'svara',
    label: 'Vowels',
    sanskrit: 'स्वराः',
    letters: ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ'],
  },
  {
    id: 'kavarga',
    label: 'Gutturals',
    sanskrit: 'क-वर्गः',
    letters: ['क', 'ख', 'ग', 'घ', 'ङ'],
  },
  {
    id: 'cavarga',
    label: 'Palatals',
    sanskrit: 'च-वर्गः',
    letters: ['च', 'छ', 'ज', 'झ', 'ञ'],
  },
  {
    id: 'tavarga-retro',
    label: 'Retroflexes',
    sanskrit: 'ट-वर्गः',
    letters: ['ट', 'ठ', 'ड', 'ढ', 'ण'],
  },
  {
    id: 'tavarga-dental',
    label: 'Dentals',
    sanskrit: 'त-वर्गः',
    letters: ['त', 'थ', 'द', 'ध', 'न'],
  },
  {
    id: 'pavarga',
    label: 'Labials',
    sanskrit: 'प-वर्गः',
    letters: ['प', 'फ', 'ब', 'भ', 'म'],
  },
  {
    id: 'antastha',
    label: 'Semi-vowels',
    sanskrit: 'अन्तःस्थाः',
    letters: ['य', 'र', 'ल', 'व'],
  },
  {
    id: 'ushma',
    label: 'Sibilants & Aspirate',
    sanskrit: 'ऊष्माणः',
    letters: ['श', 'ष', 'स', 'ह'],
  },
];

export const ALL_VARNAMALA_LETTERS: string[] = VARNAMALA_GROUPS.flatMap((g) => g.letters);

const LETTER_ORDER = new Map<string, number>();
ALL_VARNAMALA_LETTERS.forEach((l, i) => LETTER_ORDER.set(l, i));

const DEV_VOWELS = /[\u0905-\u0914\u0960\u0961]/;
const DEV_CONSONANTS = /[\u0915-\u0939]/;
const DEV_MATRAS = /[\u093E-\u094C\u0962\u0963]/;
const VIRAMA = '\u094D';
const DEV_LEADING_SKIP = /^[\s“”"'‘’()[\].,;:|\u0964\u0965—–\-]+/;

/** Return the first base Devanagari vowel or consonant (collating conjuncts by initial consonant). */
export function getBaseLetter(text: string): string {
  const cleaned = text.replace(DEV_LEADING_SKIP, '');
  if (!cleaned) return '';
  const ch = cleaned[0];
  if (DEV_VOWELS.test(ch) || DEV_CONSONANTS.test(ch)) {
    return ch;
  }
  // Scan forward for first Devanagari letter if prefixed with symbol
  for (const c of cleaned) {
    if (DEV_VOWELS.test(c) || DEV_CONSONANTS.test(c)) return c;
  }
  return '';
}

/** Extract the first visual orthographic syllable (akshara), e.g., क्ष, का, नि, वै, सु, अ. */
export function getFirstAkshara(text: string): string {
  const cleaned = text.replace(DEV_LEADING_SKIP, '');
  if (!cleaned) return '';

  let idx = 0;
  while (idx < cleaned.length && !DEV_VOWELS.test(cleaned[idx]) && !DEV_CONSONANTS.test(cleaned[idx])) {
    idx++;
  }
  if (idx >= cleaned.length) return '';

  if (DEV_VOWELS.test(cleaned[idx])) {
    return cleaned[idx];
  }

  let akshara = cleaned[idx];
  let cursor = idx + 1;

  // Include conjunct consonants only for the celebrated क्ष / ज्ञ / त्र / श्र style heads, otherwise keep consonant + matra
  while (
    cursor + 1 < cleaned.length &&
    cleaned[cursor] === VIRAMA &&
    DEV_CONSONANTS.test(cleaned[cursor + 1])
  ) {
    akshara += VIRAMA + cleaned[cursor + 1];
    cursor += 2;
  }

  if (cursor < cleaned.length && DEV_MATRAS.test(cleaned[cursor])) {
    akshara += cleaned[cursor];
  }

  return akshara;
}

/**
 * Derive quarter-verse (pada) starting texts.
 * 4-line verses give 4 exact padas; 2-line verses split each line into approximate halves on word boundaries.
 */
export function getPadaSegments(subhashita: Subhashita): string[] {
  const lines = subhashita.devanagari
    .split('\n')
    .map((l) => l.replace(/[\u0964\u0965]+/g, '').trim())
    .filter(Boolean);

  if (lines.length >= 4) {
    return lines.slice(0, 4);
  }

  const padas: string[] = [];
  for (const line of lines) {
    const words = line.split(/\s+/).filter(Boolean);
    if (words.length >= 4) {
      const mid = Math.ceil(words.length / 2);
      padas.push(words.slice(0, mid).join(' '));
      padas.push(words.slice(mid).join(' '));
    } else if (words.length === 3) {
      padas.push(words.slice(0, 2).join(' '));
      padas.push(words[2]);
    } else {
      padas.push(line);
    }
  }
  return padas;
}

/** Extract the base ending letter for classical antakshari chaining (ignoring trailing virama/anusvara/visarga/dandas). */
export function getEndingBaseLetter(subhashita: Subhashita): string {
  const stripped = subhashita.devanagari
    .replace(/[\u0964\u0965\s\u0901\u0902\u0903\u094D.,!?;:"'()]+/g, '')
    .trim();
  for (let i = stripped.length - 1; i >= 0; i--) {
    const ch = stripped[i];
    if (DEV_CONSONANTS.test(ch) || DEV_VOWELS.test(ch)) {
      return ch;
    }
  }
  return '';
}

/** Traditional Sanskrit varnamala sort comparator. */
export function compareDevanagari(a: string, b: string): number {
  const baseA = getBaseLetter(a);
  const baseB = getBaseLetter(b);
  const orderA = LETTER_ORDER.has(baseA) ? (LETTER_ORDER.get(baseA) as number) : 999;
  const orderB = LETTER_ORDER.has(baseB) ? (LETTER_ORDER.get(baseB) as number) : 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.localeCompare(b, 'hi');
}

export interface WordConcordanceEntry {
  word: string;
  baseLetter: string;
  iast: string;
  sampleMeaning: string;
  subhashitaIds: string[];
}

export function buildWordConcordance(items: Subhashita[]): WordConcordanceEntry[] {
  const map = new Map<string, WordConcordanceEntry>();

  for (const sh of items) {
    if (sh.words.length > 0) {
      for (const w of sh.words) {
        const key = w.sa.trim();
        const existing = map.get(key);
        if (existing) {
          if (!existing.subhashitaIds.includes(sh.id)) {
            existing.subhashitaIds.push(sh.id);
          }
        } else {
          map.set(key, {
            word: key,
            baseLetter: getBaseLetter(key),
            iast: w.iast,
            sampleMeaning: w.meaning,
            subhashitaIds: [sh.id],
          });
        }
      }
    } else {
      // Automatically index distinct Sanskrit tokens from unglossed verses (e.g. Wikisource dump)
      const saTokens = sh.devanagari
        .replace(/[।॥!?.,;:"'“”‘’()]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2);
      const iastTokens = sh.iast
        .replace(/[|!?.,;:"'“”‘’()]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2);

      saTokens.forEach((tok, idx) => {
        const key = tok.trim();
        if (!key || !getBaseLetter(key)) return;
        const existing = map.get(key);
        if (existing) {
          if (!existing.subhashitaIds.includes(sh.id)) {
            existing.subhashitaIds.push(sh.id);
          }
        } else {
          map.set(key, {
            word: key,
            baseLetter: getBaseLetter(key),
            iast: iastTokens[idx] ?? '',
            sampleMeaning: sh.tags.slice(0, 2).join(', '),
            subhashitaIds: [sh.id],
          });
        }
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => compareDevanagari(a.word, b.word));
}

/** Quick-type Devanagari keyboard groups for users without a Sanskrit IME. */
export const QUICK_DEVANAGARI_KEYS = {
  vowels: ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'ं', 'ः', '्'],
  consonants: [
    'क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ',
    'ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द',
    'ध', 'न', 'प', 'फ', 'ब', 'भ', 'म', 'य',
    'र', 'ल', 'व', 'श', 'ष', 'स', 'ह', 'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ',
  ],
};
