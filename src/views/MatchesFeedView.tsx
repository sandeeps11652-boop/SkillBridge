import React, { useMemo, useState } from 'react';
import { MatchCandidate, SwapProposal, UserProfile } from '../types';
import { AvatarImage } from '../components/SharedUI';

interface MatchesFeedViewProps {
  user: UserProfile;
  candidates: MatchCandidate[];
  proposals: SwapProposal[];
  onOpenProposal: (candidate: MatchCandidate) => void;
  onUpdateMatchesWithAI: () => Promise<{ ok: boolean; error?: string }>;
  isRefreshingAI: boolean;
  aiNotice: string | null;
}

type MatchFilter = 'all' | 'topGoal' | 'evening' | 'online';
type SortOption = 'score' | 'overlap' | 'swaps';

export const MatchesFeedView: React.FC<MatchesFeedViewProps> = ({
  user,
  candidates,
  proposals,
  onOpenProposal,
  onUpdateMatchesWithAI,
  isRefreshingAI,
  aiNotice,
}) => {
  const [matchMode, setMatchMode] = useState<'mutual' | 'oneway'>('mutual');
  const [activeFilter, setActiveFilter] = useState<MatchFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('score');
  const [expandedRationaleId, setExpandedRationaleId] = useState<string | null>(null);

  const primaryTaught = user.taughtSkills[0]?.name || 'Python Programming';
  const primaryGoal = user.learningGoals[0] || 'UI/UX Design';

  const sentTargetIds = useMemo(
    () => new Set(proposals.map((p) => p.targetId)),
    [proposals]
  );

  const filteredCandidates = useMemo(() => {
    const modeList = candidates.filter((c) => c.mode === matchMode);

    const filtered = modeList.filter((c) => {
      if (activeFilter === 'topGoal') {
        const goalLower = primaryGoal.toLowerCase();
        return (
          c.teaches.toLowerCase().includes(goalLower) ||
          c.teachesCategory.toLowerCase().includes(goalLower)
        );
      }
      if (activeFilter === 'evening') {
        return c.isEveningAvailable;
      }
      if (activeFilter === 'online') {
        return c.isOnlineOneOnOne;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'overlap') return b.availabilityOverlap - a.availabilityOverlap;
      if (sortBy === 'swaps') return b.completedSwaps - a.completedSwaps;
      return b.matchScore - a.matchScore;
    });
  }, [candidates, matchMode, activeFilter, sortBy, primaryGoal]);

  const totalMatchesCount = candidates.length;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Page Header & AI Match Mode Switcher */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Your AI Skill Matches
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Matched from your teaching skill (
            <strong className="font-semibold text-light-on-surface">{primaryTaught}</strong>) and learning goal (
            <strong className="font-semibold text-light-on-surface">{primaryGoal}</strong>).
          </p>
        </div>

        {/* Mutual vs One-Way Toggle */}
        <div
          role="tablist"
          aria-label="Matching mode"
          className="inline-flex p-1.5 rounded-xl bg-light-surface-container border border-light-outline-variant self-start lg:self-auto"
        >
          <button
            role="tab"
            aria-selected={matchMode === 'mutual'}
            type="button"
            onClick={() => setMatchMode('mutual')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change cursor-pointer ${
              matchMode === 'mutual'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              sync_alt
            </span>
            <span>Mutual Matching</span>
          </button>

          <button
            role="tab"
            aria-selected={matchMode === 'oneway'}
            type="button"
            onClick={() => setMatchMode('oneway')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change cursor-pointer ${
              matchMode === 'oneway'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              school
            </span>
            <span>One-Way Mentors</span>
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <section
        aria-label="Match filters"
        className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            aria-pressed={activeFilter === 'all'}
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
              activeFilter === 'all'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            All Matches ({totalMatchesCount})
          </button>

          <button
            aria-pressed={activeFilter === 'topGoal'}
            type="button"
            onClick={() => setActiveFilter('topGoal')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
              activeFilter === 'topGoal'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            {primaryGoal}
          </button>

          <button
            aria-pressed={activeFilter === 'evening'}
            type="button"
            onClick={() => setActiveFilter('evening')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
              activeFilter === 'evening'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Evening Availability
          </button>

          <button
            aria-pressed={activeFilter === 'online'}
            type="button"
            onClick={() => setActiveFilter('online')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ${
              activeFilter === 'online'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            Online 1-on-1
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isRefreshingAI}
            onClick={() => onUpdateMatchesWithAI()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container disabled:opacity-60 font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>{isRefreshingAI ? 'Analyzing skills...' : 'Refresh AI Ranking'}</span>
          </button>

          <label className="flex items-center gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
              Sort by
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="score">Highest Match %</option>
              <option value="overlap">Best Availability Overlap</option>
              <option value="swaps">Most Completed Swaps</option>
            </select>
          </label>
        </div>
      </section>

      {aiNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-body text-body-md flex items-center justify-between gap-3"
        >
          <span>{aiNotice}</span>
        </div>
      )}

      {/* Match Cards Grid */}
      {filteredCandidates.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <p className="font-title text-title-lg text-light-on-surface">
            No {matchMode === 'mutual' ? 'mutual matches' : 'one-way mentors'} match this filter
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Try switching back to All Matches or adjusting your mode between Mutual Matching and One-Way Mentors.
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className="mt-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
          >
            Show All Matches
          </button>
        </section>
      ) : (
        <section
          aria-label={matchMode === 'mutual' ? 'Mutual match recommendations' : 'One-way mentor recommendations'}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          {filteredCandidates.map((candidate) => {
            const isSent = sentTargetIds.has(candidate.id);
            const showRationale = expandedRationaleId === candidate.id;

            return (
              <article
                key={candidate.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-4">
                  <header className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarImage
                        src={candidate.avatarUrl}
                        name={candidate.name}
                        className="w-12 h-12 border border-light-outline-variant"
                      />
                      <div className="min-w-0">
                        <h2 className="font-title text-title-lg text-light-on-surface truncate">
                          {candidate.name}
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant truncate">
                          {candidate.role} · {candidate.city}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 px-3 py-1 rounded-full font-mono text-mono-sm tabular-nums ${
                        candidate.mode === 'mutual'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-tertiary-container text-light-on-tertiary-container'
                      }`}
                    >
                      {candidate.matchScore}% {candidate.mode === 'mutual' ? 'Match' : 'Fit'}
                    </span>
                  </header>

                  <div className="bg-light-surface-container-low rounded-lg p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        Teaches
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-md">
                        {candidate.teaches} · {candidate.teachesLevel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        Wants to learn
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                          candidate.mode === 'mutual'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-container-high text-light-on-surface-variant'
                        }`}
                      >
                        {candidate.wantsToLearn}
                      </span>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    {candidate.bio}
                  </p>

                  {candidate.aiRationale && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRationaleId(showRationale ? null : candidate.id)
                        }
                        className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          auto_awesome
                        </span>
                        <span>{showRationale ? 'Hide match reason' : 'Why this match works'}</span>
                      </button>
                      {showRationale && (
                        <p className="mt-2 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface-variant">
                          {candidate.aiRationale}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        {candidate.badgeIcon}
                      </span>
                      <span className="font-label text-label-md">{candidate.badgeText}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-container text-light-on-surface-variant">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        schedule
                      </span>
                      <span className="font-label text-label-md">{candidate.availability}</span>
                    </span>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                  <span
                    className={
                      candidate.mode === 'oneway'
                        ? 'font-mono text-mono-sm text-light-secondary tabular-nums'
                        : 'font-label text-label-md text-light-on-surface-variant'
                    }
                  >
                    {candidate.formatLabel}
                  </span>

                  <button
                    type="button"
                    disabled={isSent}
                    onClick={() => onOpenProposal(candidate)}
                    className={`inline-flex items-center justify-center px-4 py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change ${
                      isSent
                        ? 'bg-light-surface-container-high text-light-on-surface-variant cursor-not-allowed'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                    }`}
                  >
                    {isSent
                      ? 'Request sent'
                      : candidate.mode === 'oneway'
                      ? 'Request session'
                      : 'Propose swap'}
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
};
