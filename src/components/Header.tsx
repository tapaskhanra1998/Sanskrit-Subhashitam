import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActiveView } from '../types';

interface HeaderProps {
  activeView: ActiveView;
  savedCount: number;
  onSelectView: (view: ActiveView) => void;
  onOpenDaily: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'index', label: 'Index' },
  { id: 'concordance', label: 'Concordance' },
  { id: 'domains', label: 'Domains' },
  { id: 'saved', label: 'Saved' },
  { id: 'sources', label: 'Sources' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  savedCount,
  onSelectView,
  onOpenDaily,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onSelectView(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DFD7] bg-[#F8F7F4]/95 backdrop-blur-sm dark:border-[#2E2B27] dark:bg-[#141312]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('index')}
          className="font-display shrink-0 whitespace-nowrap text-2xl font-semibold tracking-tight text-[#181614] transition-colors hover:text-[#8B261D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B261D] dark:text-[#F1EDE7] dark:hover:text-[#D15B4F]"
        >
          Subhashitam
        </button>

        {/* Zone 2: Clean single-line typography nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B261D] ${
                  isActive
                    ? 'border-[#8B261D] text-[#181614] dark:border-[#D15B4F] dark:text-[#F1EDE7]'
                    : 'border-transparent text-[#524E49] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:text-[#F1EDE7]'
                }`}
              >
                {item.label}
                {item.id === 'saved' && savedCount > 0 ? (
                  <span className="ml-1 tabular-nums text-xs text-[#6E6860] dark:text-[#A8A29E]">
                    ({savedCount})
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action + mobile menu button */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenDaily}
            className="shrink-0 whitespace-nowrap rounded-md bg-[#8B261D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#701E16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B261D] dark:bg-[#B83B30] dark:hover:bg-[#9E2F26]"
          >
            Daily Verse
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#181614] hover:bg-[#F1EFEA] md:hidden dark:text-[#F1EDE7] dark:hover:bg-[#23201E]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E3DFD7] bg-[#F8F7F4] px-4 py-3 md:hidden dark:border-[#2E2B27] dark:bg-[#141312]"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F1EFEA] text-[#8B261D] dark:bg-[#23201E] dark:text-[#E27B70]'
                      : 'text-[#524E49] hover:bg-[#F1EFEA] dark:text-[#A8A29E] dark:hover:bg-[#23201E]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedCount > 0 ? (
                    <span className="tabular-nums text-xs">{savedCount}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
