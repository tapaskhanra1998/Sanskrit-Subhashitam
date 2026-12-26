import { SUBHASHITAS_PART_1 } from './subhashitasPart1';
import { SUBHASHITAS_PART_2 } from './subhashitasPart2';
import { Subhashita } from '../types';

export const SUBHASHITAS: Subhashita[] = [...SUBHASHITAS_PART_1, ...SUBHASHITAS_PART_2];

export const UNIQUE_SOURCES = Array.from(new Set(SUBHASHITAS.map((s) => s.source))).sort();
export const UNIQUE_METERS = Array.from(new Set(SUBHASHITAS.map((s) => s.meter))).sort();
