import { SUBHASHITAS_PART_1 } from './subhashitasPart1';
import { SUBHASHITAS_PART_2 } from './subhashitasPart2';
import { WIKISOURCE_SUBHASHITAS } from './wikisourceSubhashitas';
import { WIKISOURCE_SUBHASHITANI_2 } from './wikisourceSubhashitani2';
import { SRB_SUBHASHITAS } from './srbSubhashitas';
import { SRK_SUBHASHITAS } from './srkSubhashitas';
import { SUBHASHITAVALI_SUBHASHITAS } from './subhashitavaliSubhashitas';
import { SUBHASHITARATNAKOSA_SUBHASHITAS } from './subhashitaratnakosaSubhashitas';
import { Subhashita } from '../types';

export const CURATED_SUBHASHITAS: Subhashita[] = [
  ...SUBHASHITAS_PART_1,
  ...SUBHASHITAS_PART_2,
];

export const SUBHASHITAS: Subhashita[] = [
  ...CURATED_SUBHASHITAS,
  ...WIKISOURCE_SUBHASHITAS,
  ...WIKISOURCE_SUBHASHITANI_2,
  ...SRB_SUBHASHITAS,
  ...SRK_SUBHASHITAS,
  ...SUBHASHITAVALI_SUBHASHITAS,
  ...SUBHASHITARATNAKOSA_SUBHASHITAS,
];

export const UNIQUE_SOURCES = Array.from(new Set(SUBHASHITAS.map((s) => s.source))).sort();
export const UNIQUE_METERS = Array.from(new Set(SUBHASHITAS.map((s) => s.meter))).sort();
