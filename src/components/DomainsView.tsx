import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DOMAINS } from '../data/domains';
import { DomainId, Subhashita } from '../types';

interface DomainsViewProps {
  subhashitas: Subhashita[];
  onSelectDomain: (domainId: DomainId) => void;
}

export const DomainsView: React.FC<DomainsViewProps> = ({ subhashitas, onSelectDomain }) => {
  const counts = new Map<DomainId, number>();
  for (const sh of subhashitas) {
    counts.set(sh.domain, (counts.get(sh.domain) ?? 0) + 1);
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="font-sanskrit text-sm font-medium text-[#8B261D] dark:text-[#E27B70]">
          विषयानुक्रमः
        </p>
        <h2 className="font-display text-balance mt-2 text-4xl font-semibold tracking-tight text-[#181614] dark:text-[#F1EDE7]">
          Domain-Wise Index
        </h2>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-[#524E49] dark:text-[#B9B2A8]">
          Organized along the classical thematic divisions found in anthologies such as the
          <em> Subhashita Ratna Bhandagara</em>, Sanskrit Documents, and Sanskrit.Today.
          Select a domain to browse its verses.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-px border border-[#E3DFD7] bg-[#E3DFD7] md:grid-cols-2 dark:border-[#2E2B27] dark:bg-[#2E2B27]">
        {DOMAINS.map((domain, index) => {
          const count = counts.get(domain.id) ?? 0;
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => onSelectDomain(domain.id)}
              className="group flex flex-col justify-between bg-[#FFFFFF] p-7 text-left transition-colors hover:bg-[#FBF9F5] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#8B261D] dark:bg-[#1D1B19] dark:hover:bg-[#24211E]"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="tabular-nums text-xs text-[#6E6860] dark:text-[#A8A29E]">
                    {String(index + 1).padStart(2, '0')}. {domain.subtitle}
                  </span>
                  <span className="tabular-nums shrink-0 text-xs font-medium text-[#524E49] dark:text-[#C7C0B6]">
                    {count} {count === 1 ? 'verse' : 'verses'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <h3 className="font-display text-2xl font-semibold text-[#181614] transition-colors group-hover:text-[#8B261D] dark:text-[#F1EDE7] dark:group-hover:text-[#E27B70]">
                    {domain.title}
                  </h3>
                  <span className="font-sanskrit text-lg text-[#6E6860] dark:text-[#A8A29E]">
                    {domain.sanskrit}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
                  {domain.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#ECE9E2] pt-4 dark:border-[#2B2824]">
                <span className="font-sanskrit text-sm text-[#6E6860] dark:text-[#A8A29E]">
                  {domain.motto}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#8B261D] dark:text-[#E27B70]">
                  Browse
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
