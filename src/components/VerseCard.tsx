import React, { useState } from 'react';
import { Bookmark, Check, Copy, ArrowUpRight } from 'lucide-react';
import { DOMAIN_MAP } from '../data/domains';
import { ScriptMode, Subhashita } from '../types';
import { getFirstAkshara } from '../utils/devanagari';
import { HighlightText } from './HighlightText';

interface VerseCardProps {
  verse: Subhashita;
  scriptMode: ScriptMode;
  searchQuery: string;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onOpenReader: (verse: Subhashita) => void;
  onFilterDomain: (domainId: Subhashita['domain']) => void;
}

export const VerseCard: React.FC<VerseCardProps> = ({
  verse,
  scriptMode,
  searchQuery,
  isSaved,
  onToggleSave,
  onOpenReader,
  onFilterDomain,
}) => {
  const [copied, setCopied] = useState(false);
  const domain = DOMAIN_MAP[verse.domain];
  const openingAkshara = getFirstAkshara(verse.devanagari);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = verse.translation
      ? `${verse.devanagari}\n\n${verse.iast}\n\n"${verse.translation}"\n— ${verse.source}`
      : `${verse.devanagari}\n\n${verse.iast}\n— ${verse.source}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      onClick={() => onOpenReader(verse)}
      className="group flex h-full cursor-pointer flex-col justify-between border border-[#E3DFD7] bg-[#FFFFFF] p-6 transition-colors hover:border-[#8B261D]/60 dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:hover:border-[#D15B4F]/60"
    >
      <div>
        {/* Quiet unboxed metadata line */}
        <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6E6860] dark:text-[#A8A29E]">
          <span className="tabular-nums font-medium tracking-wide text-[#524E49] dark:text-[#CFC9C0]">
            {verse.accession}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-sanskrit font-semibold text-[#8B261D] dark:text-[#E27B70]">
            {openingAkshara}
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFilterDomain(verse.domain);
            }}
            className="underline-offset-2 hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
          >
            {domain.title}
          </button>
          <span aria-hidden="true">·</span>
          <span>{verse.meter}</span>
        </div>

        {/* Primary Verse Presentation */}
        {(scriptMode === 'both' || scriptMode === 'devanagari') && (
          <p className="font-sanskrit whitespace-pre-line text-xl leading-[1.85] font-medium text-[#181614] sm:text-[1.32rem] dark:text-[#F4F0E8]">
            <HighlightText text={verse.devanagari} query={searchQuery} />
          </p>
        )}

        {(scriptMode === 'both' || scriptMode === 'iast') && (
          <p
            className={`whitespace-pre-line text-sm italic leading-relaxed text-[#524E49] dark:text-[#C7C0B6] ${
              scriptMode === 'both' ? 'mt-3' : 'text-base leading-loose'
            }`}
          >
            <HighlightText text={verse.iast} query={searchQuery} />
          </p>
        )}

        {/* Translation */}
        <p className="mt-4 max-w-prose text-[0.94rem] leading-relaxed text-[#383430] dark:text-[#DDD7CE]">
          <HighlightText text={verse.translation} query={searchQuery} />
        </p>
      </div>

      {/* Footer attribution & functional affordances */}
      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#ECE9E2] pt-4 dark:border-[#2B2824]">
        <span className="truncate text-xs text-[#6E6860] dark:text-[#A8A29E]">
          <HighlightText text={verse.source} query={searchQuery} />
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            title="Copy verse"
            aria-label={copied ? 'Copied verse' : 'Copy verse'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#6E6860] transition-colors hover:bg-[#F1EFEA] hover:text-[#181614] focus-visible:outline-2 focus-visible:outline-[#8B261D] dark:text-[#A8A29E] dark:hover:bg-[#2A2623] dark:hover:text-[#F1EDE7]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#14532D] dark:text-[#86EFAC]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(verse.id);
            }}
            title={isSaved ? 'Remove from saved' : 'Save verse'}
            aria-label={isSaved ? 'Remove verse from saved' : 'Save verse'}
            aria-pressed={isSaved}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-[#F1EFEA] focus-visible:outline-2 focus-visible:outline-[#8B261D] dark:hover:bg-[#2A2623] ${
              isSaved
                ? 'text-[#8B261D] dark:text-[#E27B70]'
                : 'text-[#6E6860] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:text-[#F1EDE7]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenReader(verse);
            }}
            className="inline-flex h-9 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-[#181614] transition-colors hover:bg-[#F1EFEA] hover:text-[#8B261D] focus-visible:outline-2 focus-visible:outline-[#8B261D] dark:text-[#F1EDE7] dark:hover:bg-[#2A2623] dark:hover:text-[#E27B70]"
          >
            Study
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
