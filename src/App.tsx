import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  Keyboard,
  Moon,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import heroManuscript from './assets/images/palm_leaf_manuscript_hero_1798252472732.jpg';
import { ConcordanceView } from './components/ConcordanceView';
import { DomainsView } from './components/DomainsView';
import { Header } from './components/Header';
import { SourcesView } from './components/SourcesView';
import { VerseCard } from './components/VerseCard';
import { VerseReaderModal } from './components/VerseReaderModal';
import { DOMAINS, DOMAIN_MAP } from './data/domains';
import { SUBHASHITAS, UNIQUE_METERS, UNIQUE_SOURCES } from './data/subhashitas';
import { ActiveView, DomainId, ScriptMode, SearchScope, Subhashita } from './types';
import {
  QUICK_DEVANAGARI_KEYS,
  buildWordConcordance,
  compareDevanagari,
  getBaseLetter,
} from './utils/devanagari';
import { getDailySubhashita, matchesSearch } from './utils/search';

const SAVED_STORAGE_KEY = 'subhashitam-saved-ids';
const SCRIPT_STORAGE_KEY = 'subhashitam-script-mode';
const THEME_STORAGE_KEY = 'subhashitam-theme';
const PAGE_SIZE = 48;

type SortMode = 'varnamala' | 'accession' | 'source';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('index');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<SearchScope>('all');
  const [selectedDomain, setSelectedDomain] = useState<DomainId | 'all'>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [selectedMeter, setSelectedMeter] = useState<string>('all');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('varnamala');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [activeVerse, setActiveVerse] = useState<Subhashita | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [scriptMode, setScriptMode] = useState<ScriptMode>(() => {
    try {
      const saved = localStorage.getItem(SCRIPT_STORAGE_KEY);
      if (saved === 'both' || saved === 'devanagari' || saved === 'iast') return saved;
    } catch {
      // ignore storage errors
    }
    return 'both';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed.filter((x) => typeof x === 'string'));
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(Array.from(savedIds)));
    } catch {
      // ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRIPT_STORAGE_KEY, scriptMode);
    } catch {
      // ignore storage errors
    }
  }, [scriptMode]);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT' &&
        !activeVerse
      ) {
        e.preventDefault();
        setActiveView('index');
        window.setTimeout(() => {
          searchInputRef.current?.focus();
        }, 0);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [activeVerse]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const dailyVerse = useMemo(() => getDailySubhashita(SUBHASHITAS), []);

  const wordIndex = useMemo(() => buildWordConcordance(SUBHASHITAS), []);

  const openingLetters = useMemo(() => {
    const map = new Map<string, number>();
    for (const sh of SUBHASHITAS) {
      const base = getBaseLetter(sh.devanagari);
      if (base) map.set(base, (map.get(base) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => compareDevanagari(a[0], b[0]));
  }, []);

  const filteredVerses = useMemo(() => {
    const results = SUBHASHITAS.filter((item) => {
      if (selectedDomain !== 'all' && item.domain !== selectedDomain) return false;
      if (selectedSource !== 'all' && item.source !== selectedSource) return false;
      if (selectedMeter !== 'all' && item.meter !== selectedMeter) return false;
      if (selectedLetter && getBaseLetter(item.devanagari) !== selectedLetter) return false;
      if (!matchesSearch(item, searchQuery, searchScope)) return false;
      return true;
    });

    const sorted = [...results];
    if (sortMode === 'varnamala') {
      sorted.sort((a, b) => compareDevanagari(a.devanagari, b.devanagari));
    } else if (sortMode === 'source') {
      sorted.sort((a, b) => a.source.localeCompare(b.source) || compareDevanagari(a.devanagari, b.devanagari));
    } else {
      sorted.sort((a, b) => a.accession.localeCompare(b.accession));
    }
    return sorted;
  }, [
    selectedDomain,
    selectedSource,
    selectedMeter,
    selectedLetter,
    searchQuery,
    searchScope,
    sortMode,
  ]);

  const savedVerses = useMemo(
    () => SUBHASHITAS.filter((v) => savedIds.has(v.id)),
    [savedIds],
  );

  // Reset pagination whenever filters, search, or sorting change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    selectedDomain,
    selectedSource,
    selectedMeter,
    selectedLetter,
    searchQuery,
    searchScope,
    sortMode,
  ]);

  const visibleVerses = useMemo(
    () => filteredVerses.slice(0, visibleCount),
    [filteredVerses, visibleCount],
  );
  const remainingCount = filteredVerses.length - visibleVerses.length;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    searchScope !== 'all' ||
    selectedDomain !== 'all' ||
    selectedSource !== 'all' ||
    selectedMeter !== 'all' ||
    selectedLetter !== null;

  const resetFilters = () => {
    setSearchQuery('');
    setSearchScope('all');
    setSelectedDomain('all');
    setSelectedSource('all');
    setSelectedMeter('all');
    setSelectedLetter(null);
  };

  const handleFilterDomain = (domainId: DomainId) => {
    setSelectedDomain(domainId);
    setSelectedLetter(null);
    setActiveView('index');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInsertKey = (char: string) => {
    const input = searchInputRef.current;
    if (!input) {
      setSearchQuery((prev) => prev + char);
      return;
    }
    const start = input.selectionStart ?? searchQuery.length;
    const end = input.selectionEnd ?? searchQuery.length;
    const updated = searchQuery.slice(0, start) + char + searchQuery.slice(end);
    setSearchQuery(updated);
    window.requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + char.length, start + char.length);
    });
  };

  const handleExportSaved = () => {
    if (savedVerses.length === 0) return;
    const content = savedVerses
      .map((v) =>
        [
          `${v.accession} — ${DOMAIN_MAP[v.domain].title} (${v.source}, ${v.meter})`,
          v.devanagari,
          v.iast,
          ...(v.translation ? [`Meaning: ${v.translation}`] : []),
          ...(v.anvaya ? [`Anvaya: ${v.anvaya}`] : []),
        ].join('\n'),
      )
      .join('\n\n────────────────────────────────────────\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saved-subhashitas.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#181614] dark:bg-[#141312] dark:text-[#F1EDE7]">
      <Header
        activeView={activeView}
        savedCount={savedIds.size}
        onSelectView={handleSelectView}
        onOpenDaily={() => setActiveVerse(dailyVerse)}
      />

      <main className="flex-1">
        {activeView === 'index' && (
          <>
            {/* Editorial Archival Hero Split */}
            <section className="border-b border-[#E3DFD7] dark:border-[#2E2B27]">
              <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-14">
                {/* Left Column: Title, Search & Quick Concordance Entry */}
                <div className="flex flex-col justify-center lg:col-span-7">
                  <p className="font-sanskrit text-base font-medium text-[#8B261D] dark:text-[#E27B70]">
                    सुभाषितरत्नावली · वर्णाक्षरानुक्रमणिका
                  </p>
                  <h1 className="font-display text-balance mt-3 text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[1.06] font-semibold tracking-tight text-[#181614] dark:text-[#F6F2EB]">
                    Classical Sanskrit Subhashitas &amp; Concordance
                  </h1>
                  <p className="mt-4 max-w-xl text-[0.97rem] leading-relaxed text-[#524E49] dark:text-[#B9B2A8]">
                    Search aphorisms across Devanagari, IAST transliteration, phonetic English, and
                    word glosses—or browse by traditional letter concordance and thematic domain.
                  </p>

                  {/* Dominant Focal Anchor: Multi-script Search Bar */}
                  <div className="mt-7 max-w-xl">
                    <div className="relative flex items-center border border-[#CFC9BE] bg-[#FFFFFF] transition-colors focus-within:border-[#8B261D] dark:border-[#3A3530] dark:bg-[#1D1B19] dark:focus-within:border-[#D15B4F]">
                      <Search
                        className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-[#6E6860] dark:text-[#A8A29E]"
                        aria-hidden="true"
                      />
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search विद्या, vidya, truth, lion, Hitopadesha..."
                        aria-label="Search Sanskrit subhashitas"
                        className="h-12 w-full bg-transparent px-3 text-sm text-[#181614] placeholder:text-[#867F75] focus:outline-none dark:text-[#F1EDE7] dark:placeholder:text-[#7F7970]"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#6E6860] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:text-[#F1EDE7]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowKeyboard((prev) => !prev)}
                        aria-pressed={showKeyboard}
                        title="Toggle Devanagari quick-type bar"
                        className={`mr-1.5 inline-flex h-9 shrink-0 items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors ${
                          showKeyboard
                            ? 'bg-[#8B261D] text-white dark:bg-[#B83B30]'
                            : 'text-[#524E49] hover:bg-[#F1EFEA] dark:text-[#C7C0B6] dark:hover:bg-[#2A2623]'
                        }`}
                      >
                        <Keyboard className="h-3.5 w-3.5" />
                        <span className="font-sanskrit hidden sm:inline">देव</span>
                      </button>
                    </div>

                    {/* Toggleable Devanagari Quick-Type Helper */}
                    {showKeyboard && (
                      <div className="mt-2 border border-[#E3DFD7] bg-[#FFFFFF] p-3 dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                        <div className="mb-2 flex items-center justify-between text-[11px] text-[#6E6860] dark:text-[#A8A29E]">
                          <span>Click letters to insert into search</span>
                          <button
                            type="button"
                            onClick={() => setSearchQuery((prev) => prev.slice(0, -1))}
                            className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
                          >
                            Backspace
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {QUICK_DEVANAGARI_KEYS.vowels.map((ch) => (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => handleInsertKey(ch)}
                              className="font-sanskrit flex h-8 min-w-[30px] items-center justify-center rounded border border-[#E3DFD7] bg-[#F8F7F4] px-1 text-sm font-medium text-[#8B261D] hover:bg-[#F4E0DD] dark:border-[#34302C] dark:bg-[#141312] dark:text-[#E27B70] dark:hover:bg-[#321E1C]"
                            >
                              {ch}
                            </button>
                          ))}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {QUICK_DEVANAGARI_KEYS.consonants.map((ch) => (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => handleInsertKey(ch)}
                              className="font-sanskrit flex h-8 min-w-[30px] items-center justify-center rounded border border-[#E3DFD7] bg-[#FFFFFF] px-1 text-sm text-[#181614] hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#2E2B27] dark:bg-[#23201E] dark:text-[#F1EDE7] dark:hover:border-[#D15B4F]"
                            >
                              {ch}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quick navigation links under search */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#524E49] dark:text-[#B9B2A8]">
                      <button
                        type="button"
                        onClick={() => handleSelectView('concordance')}
                        className="inline-flex items-center gap-1 font-medium text-[#181614] underline decoration-[#CFC9BE] underline-offset-4 transition-colors hover:text-[#8B261D] hover:decoration-[#8B261D] dark:text-[#F1EDE7] dark:decoration-[#4A453F] dark:hover:text-[#E27B70]"
                      >
                        Open Devanagari Concordance
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectView('domains')}
                        className="inline-flex items-center gap-1 font-medium text-[#181614] underline decoration-[#CFC9BE] underline-offset-4 transition-colors hover:text-[#8B261D] hover:decoration-[#8B261D] dark:text-[#F1EDE7] dark:decoration-[#4A453F] dark:hover:text-[#E27B70]"
                      >
                        Browse 10 Domains
                        <ArrowRight className="h-3 w-3" />
                      </button>
                      <span className="hidden text-[#6E6860] sm:inline dark:text-[#8F897F]">
                        Press <kbd className="rounded border border-[#D6D0C5] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#3A3530]">/</kbd> to search
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Archival Manuscript Photograph */}
                <figure className="flex flex-col lg:col-span-5">
                  <div className="relative min-h-[240px] flex-1 overflow-hidden border border-[#E3DFD7] bg-[#EAE6DE] dark:border-[#2E2B27] dark:bg-[#211E1C]">
                    {!imgFailed ? (
                      <img
                        src={heroManuscript}
                        alt="Antique Sanskrit palm-leaf manuscripts bound with muted crimson cotton cord resting on linen paper"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                        <span className="font-sanskrit text-3xl text-[#8B261D] dark:text-[#E27B70]">
                          सुभाषितम्
                        </span>
                        <span className="mt-2 font-display text-sm italic text-[#524E49] dark:text-[#B9B2A8]">
                          Classical Sanskrit Wisdom Archive
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5 font-display text-xs italic text-[#6E6860] dark:text-[#9A948B]">
                    Fig. 1 — Palm-leaf folios (tālapatra) bound in traditional crimson thread.
                  </figcaption>
                </figure>
              </div>

              {/* Full-width quiet corpus strip below hero split */}
              <div className="border-t border-[#E3DFD7] bg-[#FFFFFF]/60 dark:border-[#2E2B27] dark:bg-[#191715]">
                <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-[#ECE9E2] sm:grid-cols-4 sm:divide-y-0 dark:divide-[#292622]">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="tabular-nums font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                      {SUBHASHITAS.length}
                    </div>
                    <div className="text-xs text-[#6E6860] dark:text-[#A8A29E]">
                      Indexed Subhashitas
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="tabular-nums font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                      {openingLetters.length}
                    </div>
                    <div className="text-xs text-[#6E6860] dark:text-[#A8A29E]">
                      Opening Aksharas
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="tabular-nums font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                      {DOMAINS.length}
                    </div>
                    <div className="text-xs text-[#6E6860] dark:text-[#A8A29E]">
                      Thematic Domains
                    </div>
                  </div>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="tabular-nums font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                      {wordIndex.length}
                    </div>
                    <div className="text-xs text-[#6E6860] dark:text-[#A8A29E]">
                      Indexed Sanskrit Words
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Devanagari Letter Jump Strip */}
            <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-3 border-b border-[#E3DFD7] pb-5 dark:border-[#2E2B27]">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#524E49] dark:text-[#A8A29E]">
                    Quick filter by opening letter
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectView('concordance')}
                    className="shrink-0 whitespace-nowrap text-xs font-medium text-[#8B261D] hover:underline dark:text-[#E27B70]"
                  >
                    Full matrix &amp; word index
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setSelectedLetter(null)}
                    className={`shrink-0 whitespace-nowrap rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedLetter === null
                        ? 'border-[#181614] bg-[#181614] text-white dark:border-[#F1EDE7] dark:bg-[#F1EDE7] dark:text-[#141312]'
                        : 'border-[#E3DFD7] bg-[#FFFFFF] text-[#524E49] hover:border-[#181614] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#C7C0B6]'
                    }`}
                  >
                    All
                  </button>
                  {openingLetters.map(([letter, count]) => {
                    const active = selectedLetter === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => setSelectedLetter(active ? null : letter)}
                        title={`${count} verse(s) opening with ${letter}`}
                        className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1.5 text-sm transition-colors ${
                          active
                            ? 'border-[#8B261D] bg-[#8B261D] text-white dark:border-[#D15B4F] dark:bg-[#B83B30]'
                            : 'border-[#E3DFD7] bg-[#FFFFFF] text-[#181614] hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]'
                        }`}
                      >
                        <span className="font-sanskrit font-semibold leading-none">{letter}</span>
                        <span
                          className={`tabular-nums text-[10px] leading-none ${
                            active ? 'text-white/80' : 'text-[#867F75] dark:text-[#8E887F]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Workspace Toolbar: Filters, Script Mode & Theme Switch */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Search scope"
                    value={searchScope}
                    onChange={(e) => setSearchScope(e.target.value as SearchScope)}
                    className="h-9 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#181614] focus:border-[#8B261D] focus:outline-none dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <option value="all">Scope: All Fields</option>
                    <option value="starts">Scope: Starts With</option>
                    <option value="exact">Scope: Exact Phrase</option>
                    <option value="meaning">Scope: Translation &amp; Tags</option>
                    <option value="words">Scope: Word Glosses</option>
                  </select>

                  <select
                    aria-label="Filter by domain"
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value as DomainId | 'all')}
                    className="h-9 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#181614] focus:border-[#8B261D] focus:outline-none dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <option value="all">All Domains</option>
                    {DOMAINS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.sanskrit})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by source text"
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value)}
                    className="h-9 max-w-[200px] truncate rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#181614] focus:border-[#8B261D] focus:outline-none dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <option value="all">All Sources</option>
                    {UNIQUE_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by poetic meter"
                    value={selectedMeter}
                    onChange={(e) => setSelectedMeter(e.target.value)}
                    className="h-9 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#181614] focus:border-[#8B261D] focus:outline-none dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <option value="all">All Meters</option>
                    {UNIQUE_METERS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Sort verses"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    className="h-9 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#181614] focus:border-[#8B261D] focus:outline-none dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <option value="varnamala">Sort: अ–ह Order</option>
                    <option value="accession">Sort: Archive ID</option>
                    <option value="source">Sort: Source Work</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex h-9 items-center gap-1 rounded-md px-2.5 text-xs font-medium text-[#8B261D] hover:bg-[#F4E0DD]/60 dark:text-[#E27B70] dark:hover:bg-[#321E1C]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                {/* Right toolbar controls: Script mode & Theme */}
                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Script display mode"
                    className="flex items-center rounded-md bg-[#ECEAE4] p-0.5 dark:bg-[#23201E]"
                  >
                    {(
                      [
                        { id: 'both', label: 'Both' },
                        { id: 'devanagari', label: 'Devanagari' },
                        { id: 'iast', label: 'IAST' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setScriptMode(opt.id)}
                        aria-pressed={scriptMode === opt.id}
                        className={`shrink-0 whitespace-nowrap rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          scriptMode === opt.id
                            ? 'bg-[#FFFFFF] text-[#181614] dark:bg-[#141312] dark:text-[#F1EDE7]'
                            : 'text-[#524E49] hover:text-[#181614] dark:text-[#A8A29E] dark:hover:text-[#F1EDE7]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                    title={isDark ? 'Light reading mode' : 'Dark reading mode'}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E3DFD7] bg-[#FFFFFF] text-[#524E49] transition-colors hover:text-[#181614] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#C7C0B6] dark:hover:text-[#F1EDE7]"
                  >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Result summary */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E6860] dark:text-[#A8A29E]">
                <span className="tabular-nums">
                  Showing {visibleVerses.length} of {filteredVerses.length} matching subhashitas
                  {filteredVerses.length !== SUBHASHITAS.length ? ` (${SUBHASHITAS.length} total)` : ''}
                  {selectedDomain !== 'all' ? ` · ${DOMAIN_MAP[selectedDomain].title}` : ''}
                  {selectedLetter ? ` · Opening with ${selectedLetter}` : ''}
                </span>
                <span>Click any card for word-by-word gloss &amp; anvaya</span>
              </div>

              {/* Verse Archive Grid */}
              {filteredVerses.length === 0 ? (
                <div className="mb-16 border border-[#E3DFD7] bg-[#FFFFFF] px-6 py-16 text-center dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                  <p className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                    No matching subhashitas
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#524E49] dark:text-[#B9B2A8]">
                    Try loosening the search scope, searching in plain ASCII (for example,{' '}
                    <em>vidya</em> or <em>satya</em>), or resetting active domain and letter filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 rounded-md bg-[#8B261D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#701E16] dark:bg-[#B83B30]"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                <div className="pb-16">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {visibleVerses.map((verse) => (
                      <VerseCard
                        key={verse.id}
                        verse={verse}
                        scriptMode={scriptMode}
                        searchQuery={searchQuery}
                        isSaved={savedIds.has(verse.id)}
                        onToggleSave={toggleSave}
                        onOpenReader={setActiveVerse}
                        onFilterDomain={handleFilterDomain}
                      />
                    ))}
                  </div>
                  {remainingCount > 0 && (
                    <div className="mt-10 flex flex-col items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="inline-flex items-center gap-2 rounded-md border border-[#CFC9BE] bg-[#FFFFFF] px-6 py-2.5 text-xs font-semibold text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#3A3530] dark:bg-[#1D1B19] dark:text-[#F1EDE7] dark:hover:border-[#D15B4F] dark:hover:text-[#E27B70]"
                      >
                        Show {Math.min(PAGE_SIZE, remainingCount)} more
                        <span className="tabular-nums text-[#6E6860] dark:text-[#A8A29E]">
                          ({remainingCount} remaining)
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'concordance' && (
          <ConcordanceView
            subhashitas={SUBHASHITAS}
            wordIndex={wordIndex}
            scriptMode={scriptMode}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onOpenReader={setActiveVerse}
            onFilterDomain={handleFilterDomain}
          />
        )}

        {activeView === 'domains' && (
          <DomainsView subhashitas={SUBHASHITAS} onSelectDomain={handleFilterDomain} />
        )}

        {activeView === 'saved' && (
          <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#E3DFD7] pb-6 dark:border-[#2E2B27]">
              <div>
                <p className="font-sanskrit text-sm font-medium text-[#8B261D] dark:text-[#E27B70]">
                  सङ्गृहीतानि
                </p>
                <h2 className="font-display mt-2 text-4xl font-semibold tracking-tight text-[#181614] dark:text-[#F1EDE7]">
                  Saved Subhashitas
                </h2>
                <p className="mt-2 text-sm text-[#524E49] dark:text-[#B9B2A8]">
                  Bookmarks are stored locally in your browser for quick revision and export.
                </p>
              </div>

              {savedVerses.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportSaved}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E3DFD7] bg-[#FFFFFF] px-3.5 text-xs font-medium text-[#181614] transition-colors hover:border-[#8B261D] hover:text-[#8B261D] dark:border-[#2E2B27] dark:bg-[#1D1B19] dark:text-[#F1EDE7]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export .txt
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavedIds(new Set())}
                    className="inline-flex h-9 items-center rounded-md px-3 text-xs font-medium text-[#8B261D] hover:bg-[#F4E0DD]/60 dark:text-[#E27B70] dark:hover:bg-[#321E1C]"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {savedVerses.length === 0 ? (
              <div className="border border-[#E3DFD7] bg-[#FFFFFF] p-14 text-center dark:border-[#2E2B27] dark:bg-[#1D1B19]">
                <p className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                  No verses saved yet
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#524E49] dark:text-[#B9B2A8]">
                  Use the bookmark icon on any subhashita card or inside the study reader to keep
                  a personal collection for recitation and study.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectView('index')}
                  className="mt-5 rounded-md bg-[#8B261D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#701E16] dark:bg-[#B83B30]"
                >
                  Explore Subhashitas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {savedVerses.map((v) => (
                  <VerseCard
                    key={v.id}
                    verse={v}
                    scriptMode={scriptMode}
                    searchQuery=""
                    isSaved={true}
                    onToggleSave={toggleSave}
                    onOpenReader={setActiveVerse}
                    onFilterDomain={handleFilterDomain}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'sources' && <SourcesView />}
      </main>

      {/* Quiet Archival Footer */}
      <footer className="no-print border-t border-[#E3DFD7] bg-[#FFFFFF] dark:border-[#2E2B27] dark:bg-[#181614]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-8 text-xs text-[#6E6860] sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-[#A8A29E]">
          <div>
            <span className="font-display text-base font-semibold text-[#181614] dark:text-[#F1EDE7]">
              Subhashitam
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Classical Sanskrit verse index and Devanagari concordance</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="https://sanskritdocuments.org/subhashita/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
            >
              Sanskrit Documents
            </a>
            <a
              href="https://shloka.sanskrit.today/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
            >
              Shloka.Sanskrit.Today
            </a>
            <a
              href="https://sa.wikisource.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
            >
              Sanskrit Wikisource
            </a>
            <button
              type="button"
              onClick={() => handleSelectView('concordance')}
              className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
            >
              Concordance
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('domains')}
              className="hover:text-[#181614] hover:underline dark:hover:text-[#F1EDE7]"
            >
              Domains
            </button>
          </div>
        </div>
      </footer>

      <VerseReaderModal
        verse={activeVerse}
        allVerses={activeView === 'saved' ? savedVerses : filteredVerses.length > 0 ? filteredVerses : SUBHASHITAS}
        isSaved={activeVerse ? savedIds.has(activeVerse.id) : false}
        onClose={() => setActiveVerse(null)}
        onToggleSave={toggleSave}
        onNavigate={setActiveVerse}
      />
    </div>
  );
}
