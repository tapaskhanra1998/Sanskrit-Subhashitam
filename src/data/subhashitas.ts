import { SUBHASHITAS_PART_1 } from './subhashitasPart1';
import { SUBHASHITAS_PART_2 } from './subhashitasPart2';
import { WIKISOURCE_SUBHASHITAS } from './wikisourceSubhashitas';
import { Subhashita } from '../types';

export const CURATED_SUBHASHITAS: Subhashita[] = [
  ...SUBHASHITAS_PART_1,
  ...SUBHASHITAS_PART_2,
];

export const SUBHASHITAS: Subhashita[] = [
  ...CURATED_SUBHASHITAS,
  ...WIKISOURCE_SUBHASHITAS,
];

export const UNIQUE_SOURCES = Array.from(new Set(SUBHASHITAS.map((s) => s.source))).sort();
export const UNIQUE_METERS = Array.from(new Set(SUBHASHITAS.map((s) => s.meter))).sort();
