import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Printer,
  Volume2,
  Square,
  X,
} from 'lucide-react';
import { DOMAIN_MAP } from '../data/domains';
import { Subhashita } from '../types';
import { getBaseLetter, getEndingBaseLetter, getFirstAkshara } from '../utils/devanagari';

interface VerseReaderModalProps {
  verse: Subhashita | null;
  allVerses: Subhashita[];
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onNavigate: (verse: Subhashita) => void;
}

export const VerseReaderModal: React.FC<VerseReaderModalProps> = ({
  verse,
  allVerses,
  isSaved,
  onClose,
  onToggleSave,
  onNavigate,
}) => {
  const [copiedType, setCopiedType] = useState<'verse' | 'citation' | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!verse) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      setSpeechNotice(null);
    };
  }, [verse, onClose]);

  const currentIndex = useMemo(
    () => (verse ? allVerses.findIndex((v) => v.id === verse.id) : -1),
    [verse, allVerses],
  );

  const prevVerse = currentIndex > 0 ? allVerses[currentIndex - 1] : null;
  const nextVerse =
    currentIndex >= 0 && currentIndex < allVerses.length - 1 ? allVerses[currentIndex + 1] : null;

  const antakshariMatches = useMemo(() => {
    if (!verse) return { letter: '', verses: [] as Subhashita[] };
    const endLetter = getEndingBaseLetter(verse);
    if (!endLetter) return { letter: '', verses: [] as Subhashita[] };
    const matches = allVerses
      .filter((v) => v.id !== verse.id && getBaseLetter(v.devanagari) === endLetter)
      .slice(0, 4);
    return { letter: endLetter, verses: matches };
  }, [verse, allVerses]);

  if (!verse) return null;

  const domain = DOMAIN_MAP[verse.domain];
  const openingAkshara = getFirstAkshara(verse.devanagari);

  const handleCopy = async (kind: 'verse' | 'citation') => {
    const parts = [verse.devanagari, '', verse.iast];
    if (verse.anvaya) parts.push('', `Anvaya: ${verse.anvaya}`);
    if (verse.translation) parts.push('', `Meaning: ${verse.translation}`);
    parts.push('', `Source: ${verse.source} (${verse.meter})`);
    const content =
      kind === 'verse'
        ? parts.join('\n')
        : `${verse.accession} · ${verse.source} · ${verse.author} · Meter: ${verse.meter} · Opening: ${openingAkshara}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(kind);
      window.setTimeout(() => setCopiedType(null), 1600);
    } catch {
      setCopiedType(null);
    }
  };

  const handleDownload = () => {
    const lines = [
      `Sanskrit Subhashitam — ${verse.accession}`,
      `Domain: ${domain.title} (${domain.sanskrit})`,
      `Source: ${verse.source}`,
      `Author / Compiler: ${verse.author}`,
      `Meter (Chandas): ${verse.meter}`,
      `Opening Akshara: ${openingAkshara}`,
      '',
      'Verse (Devanagari):',
      verse.devanagari,
      '',
      'Transliteration (IAST):',
      verse.iast,
      ...(verse.anvaya ? ['', 'Prose Order (Anvaya):', verse.anvaya] : []),
      ...(verse.translation ? ['', 'Translation:', verse.translation] : []),
      ...(verse.words.length > 0
        ? [
            '',
            'Word-by-Word Meaning:',
            ...verse.words.map((w) => `- ${w.sa} (${w.iast}): ${w.meaning}`),
          ]
        : []),
      '',
      `Note: ${verse.note}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${verse.accession.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      setSpeechNotice('Speech playback is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    setSpeechNotice(null);
    const cleaned = verse.devanagari.replace(/[।॥]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleaned);
    const voices = window.speechSynthesis.getVoices();
    const indicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));

    if (indicVoice) {
      utterance.voice = indicVoice;
      utterance.lang = indicVoice.lang;
    } else {
      utterance.lang = 'hi-IN';
      setSpeechNotice('No Sanskrit voice installed; using browser default recitation.');
    }

    utterance.rate = 0.85;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => {
      setIsSpeaking(false);
      setSpeechNotice('Unable to start audio playback in this browser.');
    };

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-[#D8D2C8] bg-[#FBF9F5] dark:border-[#34302C] dark:bg-[#181614]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="no-print flex items-center justify-between gap-4 border-b border-[#E3DFD7] bg-[#FFFFFF] px-5 py-3.5 sm:px-8 dark:border-[#2E2B27] dark:bg-[#1D1B19]">
          <div className="flex min-w-0 items-center gap-2 text-xs text-[#6E6860] dark:text-[#A8A29E]">
            <span className="tabular-nums font-semibold text-[#181614] dark:text-[#F1EDE7]">
              {verse.accession}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{domain.title}</span>
            <span aria-hidden="true">·</span>
            <span className="hidden sm:inline">{verse.meter}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleSave(verse.id)}
              aria-pressed={isSaved}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors ${
                isSaved
                  ? 'bg-[#F4E0DD] text-[#6B1A13] dark:bg-[#4A221F] dark:text-[#F9D9D5]'
                  : 'text-[#524E49] hover:bg-[#F1EFEA] dark:text-[#C7C0B6] dark:hover:bg-[#2A2623]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close verse reader"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#524E49] transition-colors hover:bg-[#F1EFEA] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:bg-[#2A2623] dark:hover:text-[#F1EDE7]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Study Body */}
        <div className="overflow-y-auto px-5 py-8 sm:px-10">
          {/* Ceremonial Verse Block */}
          <div className="border-b border-[#E3DFD7] pb-8 text-center dark:border-[#2E2B27]">
            <p
              id="reader-title"
              className="font-sanskrit whitespace-pre-line text-2xl leading-[2] font-semibold text-[#181614] sm:text-3xl dark:text-[#F6F2EB]"
            >
              {verse.devanagari}
            </p>
            <p className="mt-5 whitespace-pre-line font-display text-lg italic leading-relaxed text-[#524E49] sm:text-xl dark:text-[#C7C0B6]">
              {verse.iast}
            </p>

            {/* Study Action Row */}
            <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleSpeak}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#35312D] dark:bg-[#221F1D] dark:text-[#F1EDE7]"
              >
                {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {isSpeaking ? 'Stop Audio' : 'Read Aloud'}
              </button>

              <button
                type="button"
                onClick={() => handleCopy('verse')}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#35312D] dark:bg-[#221F1D] dark:text-[#F1EDE7]"
              >
                {copiedType === 'verse' ? (
                  <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#86EFAC]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedType === 'verse' ? 'Copied' : 'Copy Study Text'}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#35312D] dark:bg-[#221F1D] dark:text-[#F1EDE7]"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-3 text-xs font-medium text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#35312D] dark:bg-[#221F1D] dark:text-[#F1EDE7]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>

            {speechNotice && (
              <p className="mt-3 text-xs text-[#6E6860] dark:text-[#A8A29E]">{speechNotice}</p>
            )}
          </div>

          {/* Two-column editorial analysis + metadata */}
          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_260px]">
            <div className="space-y-8">
              {verse.translation ? (
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
                    Translation
                  </h3>
                  <p className="mt-2 font-display text-2xl leading-snug text-[#181614] dark:text-[#F1EDE7]">
                    {verse.translation}
                  </p>
                </div>
              ) : null}

              {verse.anvaya ? (
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
                    Prose Order · अन्वयः
                  </h3>
                  <p className="font-sanskrit mt-2 text-base leading-relaxed text-[#383430] dark:text-[#DDD7CE]">
                    {verse.anvaya}
                  </p>
                </div>
              ) : null}

              {verse.words.length > 0 ? (
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
                    Word-by-Word Meaning · पदच्छेदः
                  </h3>
                  <div className="mt-3 overflow-x-auto border border-[#E3DFD7] bg-[#FFFFFF] dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                    <table className="w-full border-collapse text-left text-sm">
                      <tbody className="divide-y divide-[#ECE9E2] dark:divide-[#2B2824]">
                        {verse.words.map((w, idx) => (
                          <tr key={`${w.sa}-${idx}`}>
                            <td className="font-sanskrit whitespace-nowrap px-4 py-2.5 font-semibold text-[#181614] dark:text-[#F1EDE7]">
                              {w.sa}
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 italic text-[#6E6860] dark:text-[#A8A29E]">
                              {w.iast}
                            </td>
                            <td className="px-4 py-2.5 text-[#383430] dark:text-[#DDD7CE]">
                              {w.meaning}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              <div>
                <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
                  {verse.collection === 'wikisource' ? 'Source & Edition Note' : 'Commentary Note'}
                </h3>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
                  {verse.note}
                </p>
              </div>

              {/* Antakshari Chaining Section */}
              {antakshariMatches.letter && (
                <div className="border-t border-[#E3DFD7] pt-6 dark:border-[#2E2B27]">
                  <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
                    Antakshari Chain · Ends with{' '}
                    <span className="font-sanskrit text-sm normal-case text-[#8B261D] dark:text-[#E27B70]">
                      {antakshariMatches.letter}
                    </span>
                  </h3>
                  {antakshariMatches.verses.length === 0 ? (
                    <p className="mt-2 text-xs text-[#6E6860] dark:text-[#A8A29E]">
                      No other verse in the current corpus starts with{' '}
                      <span className="font-sanskrit">{antakshariMatches.letter}</span>.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {antakshariMatches.verses.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onNavigate(m)}
                          className="flex w-full items-center justify-between gap-4 border border-[#E3DFD7] bg-[#FFFFFF] px-4 py-3 text-left transition-colors hover:border-[#8B261D] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:hover:border-[#D15B4F]"
                        >
                          <span className="font-sanskrit truncate text-sm font-medium text-[#181614] dark:text-[#F1EDE7]">
                            {m.devanagari.split('\n')[0]}
                          </span>
                          <span className="tabular-nums shrink-0 text-xs text-[#6E6860] dark:text-[#A8A29E]">
                            {m.accession}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Accession Metadata Rail */}
            <aside className="space-y-6 lg:border-l lg:border-[#E3DFD7] lg:pl-8 dark:lg:border-[#2E2B27]">
              <dl className="divide-y divide-[#ECE9E2] text-xs dark:divide-[#2B2824]">
                <div className="py-3 first:pt-0">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Domain</dt>
                  <dd className="mt-1 font-medium text-[#181614] dark:text-[#F1EDE7]">
                    {domain.title} <span className="font-sanskrit">({domain.sanskrit})</span>
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Source Work</dt>
                  <dd className="mt-1 font-medium text-[#181614] dark:text-[#F1EDE7]">
                    {verse.source}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Author / Compiler</dt>
                  <dd className="mt-1 font-medium text-[#181614] dark:text-[#F1EDE7]">
                    {verse.author}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Meter (Chandas)</dt>
                  <dd className="mt-1 font-medium text-[#181614] dark:text-[#F1EDE7]">
                    {verse.meter}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Opening Akshara</dt>
                  <dd className="font-sanskrit mt-1 text-base font-semibold text-[#8B261D] dark:text-[#E27B70]">
                    {openingAkshara}
                  </dd>
                </div>
                <div className="py-3">
                  <dt className="text-[#6E6860] dark:text-[#A8A29E]">Subjects</dt>
                  <dd className="mt-1 leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
                    {verse.tags.join(' · ')}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => handleCopy('citation')}
                className="no-print flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] py-2 text-xs font-medium text-[#524E49] transition-colors hover:border-[#181614] hover:text-[#181614] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#C7C0B6]"
              >
                {copiedType === 'citation' ? (
                  <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#86EFAC]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedType === 'citation' ? 'Citation Copied' : 'Copy Citation'}
              </button>

              <div className="no-print space-y-2 border-t border-[#ECE9E2] pt-4 text-xs dark:border-[#2B2824]">
                <div className="text-[#6E6860] dark:text-[#A8A29E]">External Archives</div>
                <a
                  href="https://sanskritdocuments.org/subhashita/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-[#1E3A5F] hover:underline dark:text-[#93B4E0]"
                >
                  Sanskrit Documents
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://shloka.sanskrit.today/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-[#1E3A5F] hover:underline dark:text-[#93B4E0]"
                >
                  Shloka · Sanskrit.Today
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://sa.wikisource.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between text-[#1E3A5F] hover:underline dark:text-[#93B4E0]"
                >
                  Sanskrit Wikisource
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </aside>
          </div>
        </div>

        {/* Bottom Prev / Next bar */}
        <div className="no-print flex items-center justify-between border-t border-[#E3DFD7] bg-[#FFFFFF] px-5 py-3 sm:px-8 dark:border-[#2E2B27] dark:bg-[#1D1B19]">
          <button
            type="button"
            disabled={!prevVerse}
            onClick={() => prevVerse && onNavigate(prevVerse)}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#181614] transition-colors hover:text-[#8B261D] disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#F1EDE7] dark:hover:text-[#E27B70]"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Verse
          </button>

          <span className="tabular-nums text-xs text-[#6E6860] dark:text-[#A8A29E]">
            {currentIndex + 1} / {allVerses.length}
          </span>

          <button
            type="button"
            disabled={!nextVerse}
            onClick={() => nextVerse && onNavigate(nextVerse)}
            className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#181614] transition-colors hover:text-[#8B261D] disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#F1EDE7] dark:hover:text-[#E27B70]"
          >
            Next Verse
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
