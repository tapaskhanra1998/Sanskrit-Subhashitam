export type DomainId =
  | 'niti'
  | 'vidya'
  | 'dharma'
  | 'maitri'
  | 'durjana'
  | 'kala'
  | 'prakriti'
  | 'vairagya'
  | 'rajaniti'
  | 'hasya';

export type ScriptMode = 'both' | 'devanagari' | 'iast';

export type ConcordanceMode = 'opening' | 'pada' | 'word';

export type SearchScope = 'all' | 'starts' | 'exact' | 'meaning' | 'words';

export type ActiveView = 'index' | 'concordance' | 'domains' | 'saved' | 'sources';

export interface WordGloss {
  sa: string;
  iast: string;
  meaning: string;
}

export interface Subhashita {
  id: string;
  accession: string;
  verseNumber?: number;
  collection?: 'curated' | 'wikisource';
  devanagari: string;
  iast: string;
  domain: DomainId;
  source: string;
  author: string;
  meter: string;
  anvaya: string;
  translation: string;
  note: string;
  words: WordGloss[];
  tags: string[];
  referenceUrl?: string;
}

export interface DomainInfo {
  id: DomainId;
  sanskrit: string;
  title: string;
  subtitle: string;
  description: string;
  motto: string;
}
