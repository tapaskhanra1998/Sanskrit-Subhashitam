import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { ConcordanceMode, ScriptMode, Subhashita } from '../types';
import {
  VARNAMALA_GROUPS,
  WordConcordanceEntry,
  compareDevanagari,
  getBaseLetter,
  getFirstAkshara,
  getPadaSegments,
} from '../utils/devanagari';
import { VerseCard } from './VerseCard';

const PAGE_SIZE = 48;
const WORD_LIST_PAGE = 120;

interface ConcordanceViewProps {
  subhashitas: Subhashita[];
  wordIndex: WordConcordanceEntry[];
  scriptMode: ScriptMode;
  savedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onOpenReader: (verse: Subhashita) => void;
  onFilterDomain: (domainId: Subhashita['domain']) => void;
}

export const ConcordanceView: React.FC<ConcordanceViewProps> = ({
  subhashitas,
  wordIndex,
  scriptMode,
  savedIds,
  onToggleSave,
  onOpenReader,
  onFilterDomain,
}) => {
  const [mode, setMode] = useState<ConcordanceMode>('opening');
  const [selectedBase, setSelectedBase] = useState<string>('अ');
  const [selectedAkshara, setSelectedAkshara] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [visibleWordsCount, setVisibleWordsCount] = useState(WORD_LIST_PAGE);

  // Compute counts per base Devanagari letter for the active concordance mode
  const letterCounts = useMemo(() => {
    const counts = new Map<string, number>();

    if (mode === 'opening') {
      for (const sh of subhashitas) {
        const base = getBaseLetter(sh.devanagari);
        if (base) counts.set(base, (counts.get(base) ?? 0) + 1);
      }
    } else if (mode === 'pada') {
      for (const sh of subhashitas) {
        const seen = new Set<string>();
        for (const pada of getPadaSegments(sh)) {
          const base = getBaseLetter(pada);
          if (base && !seen.has(base)) {
            seen.add(base);
            counts.set(base, (counts.get(base) ?? 0) + 1);
          }
        }
      }
    } else {
      for (const entry of wordIndex) {
        if (entry.baseLetter) {
          counts.set(entry.baseLetter, (counts.get(entry.baseLetter) ?? 0) + 1);
        }
      }
    }

    return counts;
  }, [mode, subhashitas, wordIndex]);

  // Compute attested syllable (akshara) variants for the selected base letter
  const attestedAksharas = useMemo(() => {
    if (!selectedBase || mode === 'word') return [];
    const map = new Map<string, number>();

    for (const sh of subhashitas) {
      if (mode === 'opening') {
        if (getBaseLetter(sh.devanagari) === selectedBase) {
          const ak = getFirstAkshara(sh.devanagari);
          if (ak) map.set(ak, (map.get(ak) ?? 0) + 1);
        }
      } else {
        const seen = new Set<string>();
        for (const pada of getPadaSegments(sh)) {
          if (getBaseLetter(pada) === selectedBase) {
            const ak = getFirstAkshara(pada);
            if (ak && !seen.has(ak)) {
              seen.add(ak);
              map.set(ak, (map.get(ak) ?? 0) + 1);
            }
          }
        }
      }
    }

    return Array.from(map.entries()).sort((a, b) => compareDevanagari(a[0], b[0]));
  }, [mode, selectedBase, subhashitas]);

  // Filter verses matching current base letter / akshara / word selection
  const matchedVerses = useMemo(() => {
    if (mode === 'word') {
      if (!selectedWord) return [];
      const entry = wordIndex.find((w) => w.word === selectedWord);
      if (!entry) return [];
      const idSet = new Set(entry.subhashitaIds);
      return subhashitas.filter((s) => idSet.has(s.id));
    }

    return subhashitas
      .filter((sh) => {
        if (mode === 'opening') {
          if (selectedBase && getBaseLetter(sh.devanagari) !== selectedBase) return false;
          if (selectedAkshara && getFirstAkshara(sh.devanagari) !== selectedAkshara) return false;
          return true;
        }
        // pada mode
        const padas = getPadaSegments(sh);
        return padas.some((p) => {
          if (selectedBase && getBaseLetter(p) !== selectedBase) return false;
          if (selectedAkshara && getFirstAkshara(p) !== selectedAkshara) return false;
          return true;
        });
      })
      .sort((a, b) => compareDevanagari(a.devanagari, b.devanagari));
  }, [mode, selectedBase, selectedAkshara, selectedWord, subhashitas, wordIndex]);

  const wordsForLetter = useMemo(() => {
    if (mode !== 'word') return [];
    return selectedBase ? wordIndex.filter((w) => w.baseLetter === selectedBase) : wordIndex;
  }, [mode, selectedBase, wordIndex]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [mode, selectedBase, selectedAkshara, selectedWord]);

  useEffect(() => {
    setVisibleWordsCount(WORD_LIST_PAGE);
  }, [mode, selectedBase]);

  const visibleVerses = useMemo(
    () => matchedVerses.slice(0, visibleCount),
    [matchedVerses, visibleCount],
  );
  const remainingVerses = matchedVerses.length - visibleVerses.length;

  const visibleWords = useMemo(
    () => wordsForLetter.slice(0, visibleWordsCount),
    [wordsForLetter, visibleWordsCount],
  );
  const remainingWords = wordsForLetter.length - visibleWords.length;

  const handleModeChange = (next: ConcordanceMode) => {
    setMode(next);
    setSelectedAkshara(null);
    setSelectedWord(null);
    if (next === 'word') {
      // keep selectedBase if it has words, otherwise pick first populated
      const firstPopulated = wordIndex[0]?.baseLetter ?? 'अ';
      const hasCurrent = wordIndex.some((w) => w.baseLetter === selectedBase);
      if (!hasCurrent) setSelectedBase(firstPopulated);
    }
  };

  const handleSelectBase = (letter: string) => {
    setSelectedBase(letter);
    setSelectedAkshara(null);
    setSelectedWord(null);
  };

  const totalAttestedLetters = Array.from(letterCounts.values()).filter((n) => n > 0).length;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header row */}
      <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[#E3DFD7] pb-8 lg:flex-row lg:items-end dark:border-[#2E2B27]">
        <div className="max-w-2xl">
          <p className="font-sanskrit text-sm font-medium text-[#8B261D] dark:text-[#E27B70]">
            वर्णाक्षरानुक्रमणिका
          </p>
          <h2 className="font-display text-balance mt-2 text-4xl font-semibold tracking-tight text-[#181614] dark:text-[#F1EDE7]">
            Devanagari Letter Concordance
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-[#524E49] dark:text-[#B9B2A8]">
            Arranged in the traditional phonetic <em>varṇamālā</em> sequence. Switch between verse
            openings, any of the four quarter-verses (<em>pādas</em>), or the full alphabetical word
            concordance ({totalAttestedLetters} attested letters).
          </p>
        </div>

        {/* Mode selector (functional segmented tabs) */}
        <div
          role="tablist"
          aria-label="Concordance indexing mode"
          className="flex shrink-0 flex-wrap items-center gap-1 rounded-lg bg-[#ECEAE4] p-1 dark:bg-[#23201E]"
        >
          {(
            [
              { id: 'opening', label: 'Verse Opening' },
              { id: 'pada', label: 'Any Pada Start' },
              { id: 'word', label: 'Word Index' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleModeChange(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#8B261D] ${
                  active
                    ? 'bg-[#FFFFFF] text-[#181614] dark:bg-[#141312] dark:text-[#F1EDE7]'
                    : 'text-[#524E49] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:text-[#F1EDE7]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Traditional Varnamala Matrix */}
      <div className="space-y-6">
        {VARNAMALA_GROUPS.map((group) => (
          <div
            key={group.id}
            className="grid grid-cols-1 gap-3 border-b border-[#ECE9E2] pb-6 md:grid-cols-[190px_1fr] md:items-start dark:border-[#25221F]"
          >
            <div className="pt-1">
              <div className="text-xs font-semibold text-[#181614] dark:text-[#F1EDE7]">
                {group.label}
              </div>
              <div className="font-sanskrit text-sm text-[#6E6860] dark:text-[#A8A29E]">
                {group.sanskrit}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {group.letters.map((letter) => {
                const count = letterCounts.get(letter) ?? 0;
                const isSelected = selectedBase === letter;
                const isEmpty = count === 0;

                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleSelectBase(letter)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[54px] min-w-[54px] flex-col items-center justify-center rounded-md border px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#8B261D] ${
                      isSelected
                        ? 'border-[#8B261D] bg-[#8B261D] text-white dark:border-[#D15B4F] dark:bg-[#B83B30] dark:text-white'
                        : isEmpty
                          ? 'border-[#ECE9E2] bg-transparent text-[#9D978E] hover:border-[#D3CEC5] hover:text-[#524E49] dark:border-[#25221F] dark:text-[#5F5A54] dark:hover:border-[#3D3833]'
                          : 'border-[#E3DFD7] bg-[#FFFFFF] text-[#181614] hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7] dark:hover:border-[#D15B4F] dark:hover:text-[#E27B70]'
                    }`}
                  >
                    <span className="font-sanskrit text-xl leading-none font-semibold">
                      {letter}
                    </span>
                    <span
                      className={`mt-1 tabular-nums text-[11px] leading-none ${
                        isSelected
                          ? 'text-white/85'
                          : isEmpty
                            ? 'text-[#B5B0A7] dark:text-[#4D4843]'
                            : 'text-[#6E6860] dark:text-[#A8A29E]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Syllable Drilldown (Barakhadi) when in Opening or Pada mode */}
      {mode !== 'word' && attestedAksharas.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#E3DFD7] pb-6 dark:border-[#2E2B27]">
          <span className="mr-2 text-xs font-medium text-[#524E49] dark:text-[#A8A29E]">
            Syllable forms under{' '}
            <span className="font-sanskrit font-semibold text-[#181614] dark:text-[#F1EDE7]">
              {selectedBase}
            </span>
            :
          </span>

          <button
            type="button"
            onClick={() => setSelectedAkshara(null)}
            className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedAkshara === null
                ? 'border-[#181614] bg-[#181614] text-white dark:border-[#F1EDE7] dark:bg-[#F1EDE7] dark:text-[#141312]'
                : 'border-[#E3DFD7] bg-[#FFFFFF] text-[#524E49] hover:border-[#181614] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#C7C0B6]'
            }`}
          >
            All ({letterCounts.get(selectedBase) ?? 0})
          </button>

          {attestedAksharas.map(([ak, cnt]) => (
            <button
              key={ak}
              type="button"
              onClick={() => setSelectedAkshara(selectedAkshara === ak ? null : ak)}
              className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-sm transition-colors ${
                selectedAkshara === ak
                  ? 'border-[#8B261D] bg-[#8B261D] text-white dark:border-[#D15B4F] dark:bg-[#B83B30]'
                  : 'border-[#E3DFD7] bg-[#FFFFFF] text-[#181614] hover:border-[#8B261D] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]'
              }`}
            >
              <span className="font-sanskrit font-semibold">{ak}</span>
              <span
                className={`ml-1.5 tabular-nums text-[11px] ${
                  selectedAkshara === ak ? 'text-white/85' : 'text-[#6E6860] dark:text-[#A8A29E]'
                }`}
              >
                {cnt}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Results Area */}
      <div className="mt-10">
        {mode === 'word' ? (
          <>
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                Words beginning with{' '}
                <span className="font-sanskrit text-[#8B261D] dark:text-[#E27B70]">
                  {selectedBase}
                </span>
                <span className="ml-2 font-sans text-sm font-normal tabular-nums text-[#6E6860] dark:text-[#A8A29E]">
                  {wordsForLetter.length} entries
                </span>
              </h3>

              {selectedWord && (
                <button
                  type="button"
                  onClick={() => setSelectedWord(null)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#8B261D] hover:underline dark:text-[#E27B70]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear selected word ({selectedWord})
                </button>
              )}
            </div>

            {wordsForLetter.length === 0 ? (
              <div className="border border-[#E3DFD7] bg-[#FFFFFF] p-10 text-center dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                <p className="font-sanskrit text-2xl text-[#6E6860] dark:text-[#A8A29E]">
                  {selectedBase}
                </p>
                <p className="mt-2 text-sm text-[#524E49] dark:text-[#B9B2A8]">
                  No indexed glossary words begin with this Devanagari letter in the current corpus.
                  Select another highlighted letter above.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
                <div className="max-h-[540px] overflow-y-auto border border-[#E3DFD7] bg-[#FFFFFF] divide-y divide-[#ECE9E2] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:divide-[#2B2824]">
                  {visibleWords.map((entry) => {
                    const active = selectedWord === entry.word;
                    return (
                      <button
                        key={entry.word}
                        type="button"
                        onClick={() => setSelectedWord(entry.word)}
                        className={`flex w-full items-baseline justify-between gap-3 px-4 py-3 text-left transition-colors ${
                          active
                            ? 'bg-[#F4E9E7] text-[#6B1A13] dark:bg-[#321E1C] dark:text-[#F9D9D5]'
                            : 'hover:bg-[#F8F7F4] dark:hover:bg-[#24211E]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-sanskrit text-base font-semibold">
                              {entry.word}
                            </span>
                            <span className="text-xs italic text-[#6E6860] dark:text-[#A8A29E]">
                              {entry.iast}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs text-[#524E49] dark:text-[#C7C0B6]">
                            {entry.sampleMeaning}
                          </div>
                        </div>
                        <span className="tabular-nums shrink-0 text-xs text-[#6E6860] dark:text-[#A8A29E]">
                          {entry.subhashitaIds.length}
                        </span>
                      </button>
                    );
                  })}
                  {remainingWords > 0 && (
                    <button
                      type="button"
                      onClick={() => setVisibleWordsCount((prev) => prev + WORD_LIST_PAGE)}
                      className="w-full px-4 py-3 text-center text-xs font-medium text-[#8B261D] hover:bg-[#F8F7F4] dark:text-[#E27B70] dark:hover:bg-[#24211E]"
                    >
                      Show {Math.min(WORD_LIST_PAGE, remainingWords)} more words ({remainingWords} remaining)
                    </button>
                  )}
                </div>

                <div>
                  {selectedWord ? (
                    <div>
                      <div className="grid grid-cols-1 gap-6">
                        {visibleVerses.map((v) => (
                          <VerseCard
                            key={v.id}
                            verse={v}
                            scriptMode={scriptMode}
                            searchQuery={selectedWord}
                            isSaved={savedIds.has(v.id)}
                            onToggleSave={onToggleSave}
                            onOpenReader={onOpenReader}
                            onFilterDomain={onFilterDomain}
                          />
                        ))}
                      </div>
                      {remainingVerses > 0 && (
                        <div className="mt-6 flex justify-center">
                          <button
                            type="button"
                            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                            className="inline-flex items-center gap-2 rounded-md border border-[#CFC9BE] bg-[#FFFFFF] px-5 py-2 text-xs font-semibold text-[#181614] hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#3A3530] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                          >
                            Show {Math.min(PAGE_SIZE, remainingVerses)} more ({remainingVerses} remaining)
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="border border-dashed border-[#D6D0C5] p-10 text-center dark:border-[#3A3530]">
                      <p className="text-sm text-[#524E49] dark:text-[#B9B2A8]">
                        Choose any Sanskrit word from the index on the left to display every
                        subhashita containing it.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                {mode === 'opening' ? 'Verses opening with ' : 'Verses with a pada starting in '}
                <span className="font-sanskrit text-[#8B261D] dark:text-[#E27B70]">
                  {selectedAkshara ?? selectedBase}
                </span>
                <span className="ml-2 font-sans text-sm font-normal tabular-nums text-[#6E6860] dark:text-[#A8A29E]">
                  {matchedVerses.length} {matchedVerses.length === 1 ? 'verse' : 'verses'}
                </span>
              </h3>
            </div>

            {matchedVerses.length === 0 ? (
              <div className="border border-[#E3DFD7] bg-[#FFFFFF] p-12 text-center dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                <p className="font-sanskrit text-3xl text-[#8C857B] dark:text-[#6E6860]">
                  {selectedBase}
                </p>
                <p className="mt-3 text-sm text-[#524E49] dark:text-[#B9B2A8]">
                  No verses in this collection currently start with{' '}
                  <span className="font-sanskrit font-semibold">{selectedBase}</span>
                  {mode === 'opening' ? ' in the first line.' : ' in any quarter-verse (pada).'}
                </p>
                {mode === 'opening' && (
                  <button
                    type="button"
                    onClick={() => handleModeChange('pada')}
                    className="mt-4 text-xs font-medium text-[#8B261D] underline underline-offset-4 hover:text-[#701E16] dark:text-[#E27B70]"
                  >
                    Try searching Any Pada Start instead
                  </button>
                )}
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {visibleVerses.map((verse) => (
                    <VerseCard
                      key={verse.id}
                      verse={verse}
                      scriptMode={scriptMode}
                      searchQuery=""
                      isSaved={savedIds.has(verse.id)}
                      onToggleSave={onToggleSave}
                      onOpenReader={onOpenReader}
                      onFilterDomain={onFilterDomain}
                    />
                  ))}
                </div>
                {remainingVerses > 0 && (
                  <div className="mt-10 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="inline-flex items-center gap-2 rounded-md border border-[#CFC9BE] bg-[#FFFFFF] px-6 py-2.5 text-xs font-semibold text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#3A3530] dark:bg-[#1D1B19] dark:text-[#F1EDE7] dark:hover:border-[#D15B4F] dark:hover:text-[#E27B70]"
                    >
                      Show {Math.min(PAGE_SIZE, remainingVerses)} more
                      <span className="tabular-nums text-[#6E6860] dark:text-[#A8A29E]">
                        ({remainingVerses} remaining)
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
