import React, { useState } from 'react';
import { AppRoute, CreditTransaction, SwapProposal, UserProfile } from '../types';

interface AvatarImageProps {
  src?: string;
  name: string;
  className?: string;
}

export const AvatarImage: React.FC<AvatarImageProps> = ({ src, name, className = 'w-12 h-12' }) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (!src || failed) {
    return (
      <div
        aria-label={name}
        className={`${className} rounded-full bg-light-surface-variant text-light-primary border border-light-outline-variant flex items-center justify-center font-headline font-semibold select-none shrink-0`}
      >
        <span className="text-xs tracking-wide">{initials || 'SE'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover shrink-0`}
    />
  );
};

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserProfile;
  pendingProposalCount: number;
  onOpenCredits: () => void;
}

export const AppHeader: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  user,
  pendingProposalCount,
  onOpenCredits,
}) => {
  const shortName = (() => {
    const parts = user.name.trim().split(/\s+/);
    if (parts.length <= 1) return parts[0] || 'Member';
    return `${parts[0]} ${parts[1][0]}.`;
  })();

  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: 'matches', label: 'AI Matches' },
    { id: 'discover', label: 'Discover Skills' },
    { id: 'profile', label: 'My Profile' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 lg:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('matches')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                swap_horiz
              </span>
            </span>
            <span className="font-headline text-title-lg text-light-on-surface whitespace-nowrap">
              Skill Exchange
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCredits}
            title="View credit balance & sent proposals"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:brightness-95 transition-all duration-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              toll
            </span>
            <span className="font-mono text-mono-sm tabular-nums">
              {user.credits} {user.credits === 1 ? 'Credit' : 'Credits'}
              {pendingProposalCount > 0 ? ` · ${pendingProposalCount} Sent` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <AvatarImage src={user.avatarUrl} name={user.name} className="w-7 h-7" />
            <span className="hidden sm:inline font-label text-label-md text-light-on-surface">
              {shortName}
            </span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-light-outline-variant bg-light-surface px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenCredits}
          className="px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
        >
          {user.credits} Cr
        </button>
      </nav>
    </header>
  );
};

interface ProposalModalProps {
  isOpen: boolean;
  targetName: string;
  targetAvatarUrl: string;
  skillRequested: string;
  mode: 'mutual' | 'oneway';
  creditCost: number;
  userCredits: number;
  userTaughtSkills: string[];
  defaultSlot: string;
  defaultMessage: string;
  onClose: () => void;
  onSubmit: (payload: { skillOffered: string; proposedSlot: string; message: string }) => void;
}

export const ProposalModal: React.FC<ProposalModalProps> = ({
  isOpen,
  targetName,
  targetAvatarUrl,
  skillRequested,
  mode,
  creditCost,
  userCredits,
  userTaughtSkills,
  defaultSlot,
  defaultMessage,
  onClose,
  onSubmit,
}) => {
  const [skillOffered, setSkillOffered] = useState(userTaughtSkills[0] || 'Python Programming');
  const [proposedSlot, setProposedSlot] = useState(defaultSlot || 'Tue 6:30 PM CST');
  const [message, setMessage] = useState(defaultMessage);

  if (!isOpen) return null;

  const insufficientCredits = mode === 'oneway' && userCredits < creditCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (insufficientCredits) return;
    onSubmit({ skillOffered, proposedSlot, message });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="proposal-modal-title"
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <AvatarImage src={targetAvatarUrl} name={targetName} className="w-11 h-11 border border-light-outline-variant" />
            <div>
              <h2 id="proposal-modal-title" className="font-headline text-headline-md text-light-on-surface">
                {mode === 'oneway' ? `Request Session with ${targetName}` : `Propose Swap with ${targetName}`}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Learning: <strong className="font-semibold text-light-on-surface">{skillRequested}</strong>
                {mode === 'oneway' ? ` · ${creditCost} Credit / hr` : ' · Mutual 1-on-1 Swap'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full hover:bg-light-surface-container flex items-center justify-center text-light-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'mutual' && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Skill you will teach in exchange</span>
              <select
                value={skillOffered}
                onChange={(e) => setSkillOffered(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                {(userTaughtSkills.length > 0 ? userTaughtSkills : ['Python Programming']).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Proposed time window</span>
            <input
              type="text"
              required
              value={proposedSlot}
              onChange={(e) => setProposedSlot(e.target.value)}
              placeholder="e.g. Tue/Thu 6:30 PM"
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Introduction note</span>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          {insufficientCredits && (
            <p className="font-body text-body-md text-light-error bg-light-error-container px-3.5 py-2 rounded-md">
              You need at least {creditCost} Credit to book a one-way session. Teach a mutual skill to earn more credits.
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={insufficientCredits}
              className="px-5 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-lg cursor-pointer"
            >
              {mode === 'oneway' ? `Confirm (${creditCost} Credit)` : 'Send Swap Proposal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CreditsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  credits: number;
  proposals: SwapProposal[];
  transactions: CreditTransaction[];
  onCancelProposal: (proposalId: string) => void;
}

export const CreditsDrawer: React.FC<CreditsDrawerProps> = ({
  isOpen,
  onClose,
  credits,
  proposals,
  transactions,
  onCancelProposal,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-drawer-title"
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex justify-end"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest h-full border-l border-light-outline-variant p-6 flex flex-col gap-6 overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <h2 id="credits-drawer-title" className="font-headline text-headline-md text-light-on-surface">
              Swaps & Credit Ledger
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Current balance: <strong className="font-mono text-light-secondary tabular-nums">{credits} Credits</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded-full hover:bg-light-surface-container flex items-center justify-center text-light-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="font-title text-title-md text-light-on-surface">
            Active Swap Requests ({proposals.length})
          </h3>
          {proposals.length === 0 ? (
            <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-body text-body-md">
              No swap proposals sent yet. Propose a swap from AI Matches or Discover Skills to get started.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {proposals.map((prop) => (
                <article
                  key={prop.id}
                  className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <AvatarImage src={prop.targetAvatarUrl} name={prop.targetName} className="w-8 h-8" />
                      <div>
                        <p className="font-label text-label-lg text-light-on-surface">{prop.targetName}</p>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {prop.skillRequested}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                      {prop.status}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Window: {prop.proposedSlot} · {prop.mode === 'oneway' ? `${prop.creditCost} Credit` : `Offering ${prop.skillOffered}`}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onCancelProposal(prop.id)}
                      className="font-label text-label-md text-light-error hover:underline cursor-pointer"
                    >
                      Withdraw request
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="font-title text-title-md text-light-on-surface">Recent Credit Activity</h3>
          <div className="flex flex-col divide-y divide-light-outline-variant border border-light-outline-variant rounded-xl bg-light-surface-container-low">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-body text-body-md text-light-on-surface">{tx.label}</p>
                  <p className="font-label text-label-md text-light-on-surface-variant">{tx.timestamp}</p>
                </div>
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    tx.delta >= 0 ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} Cr
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
