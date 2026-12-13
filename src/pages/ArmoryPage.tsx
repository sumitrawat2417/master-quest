import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { armoryData } from '../data';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { QuestIcon } from '../components/common/QuestIcon';

export function ArmoryPage() {
  const [searchParams] = useSearchParams();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    armoryData.sections[0]?.id ?? 'python-cheat-sheet'
  );

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      searchRef.current?.focus();
    }
  }, [searchParams]);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingSections = useMemo(() => {
    if (!normalizedQuery) return armoryData.sections;
    return armoryData.sections.filter(
      (sec) =>
        sec.title.toLowerCase().includes(normalizedQuery) ||
        sec.category.toLowerCase().includes(normalizedQuery) ||
        sec.markdown.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const activeSection =
    matchingSections.find((s) => s.id === selectedId) ??
    matchingSections[0] ??
    null;

  return (
    <div className="space-y-6">
      {/* Header & Instant Search */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6]/15 border-2 border-[#1CB0F6]/40 flex items-center justify-center text-[#1CB0F6] shrink-0">
              <QuestIcon name="BookOpen" className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                Knowledge Armory
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[var(--mq-text-muted)]">
                Quick syntax lookup, Python-to-C translator, error decoder, and
                algorithm patterns.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-80">
            <QuestIcon
              name="Search"
              className="w-4 h-4 text-[var(--mq-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter guides (e.g. IndexError, heap, BFS)..."
              aria-label="Search Knowledge Armory"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border-2 border-[var(--mq-border)] focus:border-[#1CB0F6] bg-[var(--mq-surface-muted)]/60 text-sm font-semibold outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Desktop 2-Column Armory Browser */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
        {/* Section Tabs */}
        <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-3 space-y-1.5 lg:sticky lg:top-20">
          {matchingSections.length === 0 ? (
            <div className="p-4 text-center text-xs font-bold text-[var(--mq-text-muted)]">
              No guides match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matchingSections.map((sec) => {
              const isSelected = activeSection?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedId(sec.id)}
                  className={`w-full text-left flex items-center gap-3 px-3.5 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1CB0F6]/12 border-[#1CB0F6]/50 text-[#148BC4] dark:text-[#57C9FF]'
                      : 'border-transparent hover:bg-[var(--mq-surface-muted)] text-[var(--mq-text)]'
                  }`}
                >
                  <QuestIcon name={sec.icon} className="w-5 h-5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-black truncate">{sec.title}</div>
                    <div className="text-[11px] font-bold text-[var(--mq-text-muted)]">
                      {sec.category}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Active Reference Sheet */}
        <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-7 min-h-[420px]">
          {activeSection ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--mq-border)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1CB0F6]/15 text-[#1CB0F6] flex items-center justify-center">
                    <QuestIcon name={activeSection.icon} className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
                      {activeSection.category}
                    </div>
                    <h2 className="text-xl font-black">{activeSection.title}</h2>
                  </div>
                </div>
              </div>

              <MarkdownRenderer content={activeSection.markdown} />
            </div>
          ) : (
            <div className="py-16 text-center space-y-2 text-[var(--mq-text-muted)]">
              <QuestIcon name="Search" className="w-8 h-8 mx-auto opacity-60" />
              <p className="text-sm font-bold">
                Try another keyword or clear your search filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
