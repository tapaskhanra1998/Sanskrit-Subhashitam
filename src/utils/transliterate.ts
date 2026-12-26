const VIRAMA = '\u094D';

const INDEPENDENT_VOWELS: Record<string, string> = {
  ai: 'ऐ',
  au: 'औ',
  a: 'अ',
  ā: 'आ',
  i: 'इ',
  ī: 'ई',
  u: 'उ',
  ū: 'ऊ',
  ṛ: 'ऋ',
  ṝ: 'ॠ',
  ḷ: 'ऌ',
  ḹ: 'ॡ',
  e: 'ए',
  o: 'ओ',
};

const MATRAS: Record<string, string> = {
  ai: 'ै',
  au: 'ौ',
  a: '',
  ā: 'ा',
  i: 'ि',
  ī: 'ी',
  u: 'ु',
  ū: 'ू',
  ṛ: 'ृ',
  ṝ: 'ॄ',
  ḷ: 'ॢ',
  ḹ: 'ॣ',
  e: 'े',
  o: 'ो',
};

const CONSONANTS: Record<string, string> = {
  kh: 'ख',
  gh: 'घ',
  ch: 'छ',
  jh: 'झ',
  ṭh: 'ठ',
  ḍh: 'ढ',
  th: 'थ',
  dh: 'ध',
  ph: 'फ',
  bh: 'भ',
  k: 'क',
  g: 'ग',
  ṅ: 'ङ',
  c: 'च',
  j: 'ज',
  ñ: 'ञ',
  ṭ: 'ट',
  ḍ: 'ड',
  ṇ: 'ण',
  t: 'त',
  d: 'द',
  n: 'न',
  p: 'प',
  b: 'ब',
  m: 'म',
  y: 'य',
  r: 'र',
  l: 'ल',
  v: 'व',
  w: 'व',
  ś: 'श',
  ṣ: 'ष',
  s: 'स',
  h: 'ह',
  ḻ: 'ळ',
};

const MULTI_VOWELS = ['ai', 'au'];
const SINGLE_VOWELS = new Set(['a', 'ā', 'i', 'ī', 'u', 'ū', 'ṛ', 'ṝ', 'ḷ', 'ḹ', 'e', 'o']);
const MULTI_CONS = ['kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh'];

const DEV_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toDevanagariDigits(num: number): string {
  return String(num)
    .split('')
    .map((d) => DEV_DIGITS[Number(d)] ?? d)
    .join('');
}

function matchVowel(str: string, pos: number): string | null {
  const two = str.slice(pos, pos + 2);
  if (MULTI_VOWELS.includes(two)) return two;
  const one = str[pos];
  if (SINGLE_VOWELS.has(one)) return one;
  return null;
}

function matchConsonant(str: string, pos: number): string | null {
  const two = str.slice(pos, pos + 2);
  if (MULTI_CONS.includes(two)) return two;
  const one = str[pos];
  if (one && Object.prototype.hasOwnProperty.call(CONSONANTS, one)) return one;
  return null;
}

/**
 * Deterministic IAST → Devanagari transliterator tuned for classical Sanskrit verses.
 * Handles aspirated digraphs, diphthongs, conjunct viramas, anusvara, visarga,
 * avagraha (' / ’ -> ऽ), and single/double dandas (| -> ।, || -> ॥).
 */
export function iastToDevanagari(input: string): string {
  const src = input
    .replace(/[\u200c\u200d\ufeff]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/ṁ/g, 'ṃ')
    .replace(/ò/g, 'o')
    .replace(/è/g, 'e')
    .replace(/ṟu?/g, 'ṛ')
    .replace(/~/g, 'ँ')
    .replace(/([aāiīuūṛṝḷeioauṃ]):/g, '$1ḥ');

  let out = '';
  let i = 0;

  while (i < src.length) {
    // Double & single danda
    if (src[i] === '|' && src[i + 1] === '|') {
      out += '॥';
      i += 2;
      continue;
    }
    if (src[i] === '|') {
      out += '।';
      i += 1;
      continue;
    }

    // Anusvara / Visarga / Chandrabindu
    if (src[i] === 'ṃ') {
      out += 'ं';
      i += 1;
      continue;
    }
    if (src[i] === 'ḥ') {
      out += 'ः';
      i += 1;
      continue;
    }
    if (src[i] === 'ँ') {
      out += 'ँ';
      i += 1;
      continue;
    }

    // Avagraha (only when written between Sanskrit letters, e.g. loko'yam -> लोकोऽयम्)
    if (src[i] === "'") {
      out += 'ऽ';
      i += 1;
      continue;
    }

    // Consonant
    const c = matchConsonant(src, i);
    if (c) {
      out += CONSONANTS[c];
      i += c.length;

      // Peek for following vowel
      const v = matchVowel(src, i);
      if (v) {
        out += MATRAS[v];
        i += v.length;
      } else if (src[i] === "'") {
        // Rare elision right after consonant
        out += VIRAMA;
      } else {
        // Consonant cluster or word-final consonant takes virama
        out += VIRAMA;
      }
      continue;
    }

    // Independent vowel
    const v = matchVowel(src, i);
    if (v) {
      out += INDEPENDENT_VOWELS[v];
      i += v.length;
      continue;
    }

    // Preserve ASCII digits as Devanagari digits when inside verse numbers
    if (src[i] >= '0' && src[i] <= '9') {
      out += DEV_DIGITS[Number(src[i])];
      i += 1;
      continue;
    }

    // Pass through whitespace / punctuation verbatim
    out += src[i];
    i += 1;
  }

  // Clean accidental virama before avagraha when preceded by vowel (handled above),
  // and ensure double danda spacing looks crisp
  return out.trim();
}

/** Count approximate Sanskrit vowel syllables (aksharas) in an IAST verse for meter estimation. */
export function estimateMeterFromIast(iast: string): string {
  const cleaned = iast
    .normalize('NFC')
    .toLowerCase()
    .replace(/\|\|\s*\d+\s*\|\|/g, '')
    .replace(/[|!?.,'’\s]/g, '');

  let count = 0;
  let i = 0;
  while (i < cleaned.length) {
    const v = matchVowel(cleaned, i);
    if (v) {
      count += 1;
      i += v.length;
    } else {
      i += 1;
    }
  }

  if (count >= 30 && count <= 34) return 'Anushtup';
  if (count >= 42 && count <= 46) return 'Upajati / Indravajra';
  if (count >= 47 && count <= 50) return 'Vamshastha';
  if (count >= 54 && count <= 58) return 'Vasantatilaka';
  if (count >= 66 && count <= 70) return 'Mandakranta / Shikharini';
  if (count >= 74 && count <= 78) return 'Shardulavikridita';
  if (count >= 82 && count <= 86) return 'Sragdhara';
  return 'Classical Meter';
}
