import React from 'react';
import { ExternalLink } from 'lucide-react';
import { UNIQUE_METERS, UNIQUE_SOURCES } from '../data/subhashitas';

export const SourcesView: React.FC = () => {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E3DFD7] pb-8 dark:border-[#2E2B27]">
        <p className="font-sanskrit text-sm font-medium text-[#8B261D] dark:text-[#E27B70]">
          आधारग्रन्थाः
        </p>
        <h2 className="font-display mt-2 text-4xl font-semibold tracking-tight text-[#181614] dark:text-[#F1EDE7]">
          Sources &amp; Archival Methodology
        </h2>
        <p className="mt-3 max-w-prose text-[0.95rem] leading-relaxed text-[#524E49] dark:text-[#B9B2A8]">
          This reference interface draws its structure, thematic categorization, and canonical
          repertoire from two longstanding open Sanskrit digital archives.
        </p>
      </div>

      {/* Primary Digital Repositories */}
      <div className="divide-y divide-[#E3DFD7] border-b border-[#E3DFD7] dark:divide-[#2E2B27] dark:border-[#2E2B27]">
        <div className="py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h3 className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
              Sanskrit Documents — Subhashita Archive
            </h3>
            <a
              href="https://sanskritdocuments.org/subhashita/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B261D] underline underline-offset-4 hover:text-[#701E16] dark:text-[#E27B70]"
            >
              sanskritdocuments.org/subhashita/
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
            Volunteer-maintained repository preserving classical Sanskrit literature,
            <em> subhāṣita-saṅgraha</em> anthologies, <em>Nīti Śatakas</em>, proverbs, and
            miscellaneous epigrams in Devanagari and transliteration formats.
          </p>
        </div>

        <div className="py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h3 className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
              Shloka · Sanskrit.Today
            </h3>
            <a
              href="https://shloka.sanskrit.today/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B261D] underline underline-offset-4 hover:text-[#701E16] dark:text-[#E27B70]"
            >
              shloka.sanskrit.today/
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
            A learner-oriented shloka archive presenting Devanagari verses alongside IAST
            transliteration, prose word order (<em>anvaya</em>), semantic meanings, and thematic
            tags spanning Dharma, Niti, Vidya, Maitri, Vairagya, and wit.
          </p>
        </div>

        <div className="py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
                Sanskrit Wikisource Anthology Texts ·{' '}
                <span className="font-sanskrit">सुभाषितसङ्ग्रहाः</span>
              </h3>
              <p className="mt-1 text-xs text-[#6E6860] dark:text-[#A8A29E]">
                Sanskrit Wikisource XML Dump (November 16, 2026) · 3,893 verses · CC BY-SA 4.0
              </p>
            </div>
            <a
              href="https://sa.wikisource.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B261D] underline underline-offset-4 hover:text-[#701E16] dark:text-[#E27B70]"
            >
              sa.wikisource.org
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
            Includes 1,738 verses from <em>Subhāṣitaratnakośaḥ</em> (
            <span className="font-sanskrit">सुभाषितरत्नकोशः</span>, compiled by Vidyākara across
            50 classical <em>vrajyā</em> sections with 692 resolved poet attributions and 8 source
            citations preserved), 1,040 verses from <em>Subhāṣitāvaliḥ</em> (
            <span className="font-sanskrit">सुभाषितावलिः</span>, compiled by Vallabhadeva,
            organized across <em>stuti</em>, <em>kāvya</em>, <em>sujana</em>, <em>durjana</em>,{' '}
            <em>kṛpaṇa</em>, <em>manasvi</em>, and <em>anyokti</em> sections with poet attributions
            preserved), 686 distinct verses from <em>Subhāṣitaratnabhāṇḍāgāraḥ</em> (
            <span className="font-sanskrit">सुभाषितरत्नभाण्डागारः</span>, Saptamaṃ
            Saṅkīrṇaprakaraṇam — deduplicated across both editions with 492 expanded classical
            citations), 194 verses from <em>Subhāṣitaratnakaraṇḍakaḥ</em> (
            <span className="font-sanskrit">सुभाषितरत्नकरण्डकः</span>, Pāramitāparikathā attributed
            to Ācārya Śūra, across 27 <em>kathā</em> sections plus 3 summary verses), 162 verses
            from <em>Subhāṣitāni Saṃskṛte</em>, and 73 distinct verses from <em>Subhāṣitāni</em> (
            <span className="font-sanskrit">सुभाषितानि</span>). Extracted from the official Wikimedia
            XML dump of Sanskrit Wikisource in UTF-8 IAST, with Devanagari regenerated locally for
            letter concordance indexing. Digital transcription and compilation formatted under{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#181614] dark:hover:text-[#F1EDE7]"
            >
              CC BY-SA 4.0
            </a>
            , repository maintained by Roberto de Andrade Martins.
          </p>
        </div>
      </div>

      {/* Indexing Notes */}
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
            Devanagari Collation
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
            The letter concordance sorts verses and glossary words according to the classical
            Paninian phonetic sequence (vowels अ–औ, five stop series क–म, semi-vowels य–व, and
            sibilants/aspirate श–ह). Conjunct openings such as <span className="font-sanskrit">क्ष</span>{' '}
            are indexed beneath their initial consonant (<span className="font-sanskrit">क</span>)
            and surfaced separately via the syllable drilldown strip.
          </p>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-[#181614] dark:text-[#F1EDE7]">
            Multi-Script Search
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#524E49] dark:text-[#C7C0B6]">
            Search normalizes both Devanagari punctuation and Latin diacritics, allowing queries in
            Devanagari (<span className="font-sanskrit">विद्या</span>), IAST (<em>vidyā</em>), or
            everyday ASCII (<code>vidya</code>, <code>shanti</code>, <code>kshama</code>). Use the
            scope selector to target verse openings, exact phrases, English translations, or word
            glosses.
          </p>
        </div>
      </div>

      {/* Canonical texts & meters represented */}
      <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E3DFD7] pt-8 md:grid-cols-2 dark:border-[#2E2B27]">
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
            Classical Works Represented
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-[#383430] dark:text-[#DDD7CE]">
            {UNIQUE_SOURCES.map((src) => (
              <li key={src}>{src}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-[#6E6860] uppercase dark:text-[#A8A29E]">
            Meters (Chandas) Indexed
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-[#383430] dark:text-[#DDD7CE]">
            {UNIQUE_METERS.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
