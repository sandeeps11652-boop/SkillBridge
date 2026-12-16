import { useEffect, useState } from 'react';
import {
  DISCOVERY_LISTINGS,
  INITIAL_CANDIDATES,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from './data/seedData';
import {
  AppHeader,
  CreditsDrawer,
  ProposalModal,
} from './components/SharedUI';
import {
  AppRoute,
  CreditTransaction,
  MatchCandidate,
  SkillListing,
  SwapProposal,
  TaughtSkill,
  UserProfile,
} from './types';
import { MatchesFeedView } from './views/MatchesFeedView';
import { DiscoverSkillsView } from './views/DiscoverSkillsView';
import { ProfileSetupView } from './views/ProfileSetupView';
import { OnboardingView } from './views/OnboardingView';

const STORAGE_KEY = 'skill_exchange_state_v1';

interface PersistedState {
  user: UserProfile;
  candidates: MatchCandidate[];
  proposals: SwapProposal[];
  transactions: CreditTransaction[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.user && Array.isArray(parsed.candidates)) {
        return {
          user: parsed.user,
          candidates: parsed.candidates,
          proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
          transactions: Array.isArray(parsed.transactions)
            ? parsed.transactions
            : INITIAL_TRANSACTIONS,
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to seed data
  }

  return {
    user: INITIAL_USER_PROFILE,
    candidates: INITIAL_CANDIDATES,
    proposals: [],
    transactions: INITIAL_TRANSACTIONS,
  };
}

interface ActiveProposalDraft {
  targetId: string;
  targetName: string;
  targetAvatarUrl: string;
  skillRequested: string;
  mode: 'mutual' | 'oneway';
  creditCost: number;
  defaultSlot: string;
  defaultMessage: string;
}

export default function App() {
  const initialState = loadInitialState();

  const [activeRoute, setActiveRoute] = useState<AppRoute>('matches');
  const [user, setUser] = useState<UserProfile>(initialState.user);
  const [candidates, setCandidates] = useState<MatchCandidate[]>(initialState.candidates);
  const [proposals, setProposals] = useState<SwapProposal[]>(initialState.proposals);
  const [transactions, setTransactions] = useState<CreditTransaction[]>(initialState.transactions);

  const [proposalDraft, setProposalDraft] = useState<ActiveProposalDraft | null>(null);
  const [creditsDrawerOpen, setCreditsDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRefreshingAI, setIsRefreshingAI] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stateToSave: PersistedState = { user, candidates, proposals, transactions };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [user, candidates, proposals, transactions]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3400);
  };

  const handleOpenCandidateProposal = (candidate: MatchCandidate) => {
    const primaryTaught = user.taughtSkills[0]?.name || 'Python Programming';
    setProposalDraft({
      targetId: candidate.id,
      targetName: candidate.name,
      targetAvatarUrl: candidate.avatarUrl,
      skillRequested: candidate.teaches,
      mode: candidate.mode,
      creditCost: candidate.creditCost,
      defaultSlot: candidate.availability,
      defaultMessage:
        candidate.suggestedIcebreaker ||
        (candidate.mode === 'oneway'
          ? `Hi ${candidate.name}, I'd love to book a 1-credit session on ${candidate.teaches}.`
          : `Hi ${candidate.name}, I'd love to swap ${primaryTaught} for ${candidate.teaches}!`),
    });
  };

  const handleOpenListingProposal = (listing: SkillListing) => {
    const primaryTaught = user.taughtSkills[0]?.name || 'Python Programming';
    setProposalDraft({
      targetId: listing.id,
      targetName: listing.instructorName,
      targetAvatarUrl: listing.instructorAvatarUrl,
      skillRequested: listing.title,
      mode: 'mutual',
      creditCost: 0,
      defaultSlot: user.weeklyWindows,
      defaultMessage: `Hi ${listing.instructorName}, I saw your "${listing.title}" listing and would love to swap ${primaryTaught} sessions!`,
    });
  };

  const handleSubmitProposal = ({
    skillOffered,
    proposedSlot,
    message,
  }: {
    skillOffered: string;
    proposedSlot: string;
    message: string;
  }) => {
    if (!proposalDraft) return;

    const newProposal: SwapProposal = {
      id: `prop-${Date.now()}`,
      targetId: proposalDraft.targetId,
      targetName: proposalDraft.targetName,
      targetAvatarUrl: proposalDraft.targetAvatarUrl,
      skillOffered,
      skillRequested: proposalDraft.skillRequested,
      mode: proposalDraft.mode,
      creditCost: proposalDraft.creditCost,
      proposedSlot,
      message,
      createdAt: 'Just now',
      status: 'Pending',
    };

    setProposals((prev) => [newProposal, ...prev]);

    if (proposalDraft.mode === 'oneway' && proposalDraft.creditCost > 0) {
      setUser((prev) => ({
        ...prev,
        credits: Math.max(0, prev.credits - proposalDraft.creditCost),
      }));
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          label: `Reserved session with ${proposalDraft.targetName} (${proposalDraft.skillRequested})`,
          delta: -proposalDraft.creditCost,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    }

    const recipientName = proposalDraft.targetName;
    setProposalDraft(null);
    showToast(`Swap proposal sent to ${recipientName}`);
  };

  const handleCancelProposal = (proposalId: string) => {
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;

    setProposals((prev) => prev.filter((p) => p.id !== proposalId));
    if (target.mode === 'oneway' && target.creditCost > 0) {
      setUser((prev) => ({ ...prev, credits: prev.credits + target.creditCost }));
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          label: `Refunded session request with ${target.targetName}`,
          delta: target.creditCost,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    }
    showToast(`Withdrew request to ${target.targetName}`);
  };

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updated }));
    showToast('Profile preferences saved');
  };

  const handleAddTaughtSkill = (skill: Omit<TaughtSkill, 'id'>) => {
    const newSkill: TaughtSkill = {
      ...skill,
      id: `skill-${Date.now()}`,
    };
    setUser((prev) => ({
      ...prev,
      taughtSkills: [newSkill, ...prev.taughtSkills],
    }));
    showToast(`Added "${skill.name}" to your taught skills`);
  };

  const handleRemoveTaughtSkill = (skillId: string) => {
    setUser((prev) => ({
      ...prev,
      taughtSkills: prev.taughtSkills.filter((s) => s.id !== skillId),
    }));
  };

  const handleAddLearningGoal = (goal: string) => {
    setUser((prev) => {
      if (prev.learningGoals.some((g) => g.toLowerCase() === goal.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        learningGoals: [...prev.learningGoals, goal],
      };
    });
    showToast(`Added "${goal}" to learning goals`);
  };

  const handleRemoveLearningGoal = (goal: string) => {
    setUser((prev) => ({
      ...prev,
      learningGoals: prev.learningGoals.filter((g) => g !== goal),
    }));
  };

  const handleRefreshAIMatches = async (): Promise<{ ok: boolean; error?: string }> => {
    setIsRefreshingAI(true);
    setAiNotice(null);

    try {
      const response = await fetch('/api/ai-matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: {
            name: user.name,
            taughtSkills: user.taughtSkills.map((s) => ({
              name: s.name,
              level: s.level,
              category: s.category,
            })),
            learningGoals: user.learningGoals,
            preferredFormat: user.preferredFormat,
            weeklyWindows: user.weeklyWindows,
          },
          candidates: candidates.map((c) => ({
            id: c.id,
            name: c.name,
            role: c.role,
            teaches: c.teaches,
            teachesLevel: c.teachesLevel,
            wantsToLearn: c.wantsToLearn,
            bio: c.bio,
            availability: c.availability,
            format: c.formatLabel,
            mode: c.mode,
          })),
        }),
      });

      const data = (await response.json()) as {
        matches?: Array<{
          candidateId: string;
          matchScore: number;
          matchRationale: string;
          suggestedIcebreaker: string;
        }>;
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.matches)) {
        const errText = data.error || 'Could not refresh AI match insights.';
        setAiNotice(errText);
        return { ok: false, error: errText };
      }

      const insightMap = new Map(data.matches.map((m) => [m.candidateId, m]));
      setCandidates((prev) =>
        prev.map((candidate) => {
          const updated = insightMap.get(candidate.id);
          if (!updated) return candidate;
          return {
            ...candidate,
            matchScore: Math.min(99, Math.max(60, Math.round(updated.matchScore))),
            aiRationale: updated.matchRationale,
            suggestedIcebreaker: updated.suggestedIcebreaker,
          };
        })
      );

      setAiNotice('AI match rankings and compatibility notes updated from your current skills.');
      showToast('AI match rankings refreshed');
      return { ok: true };
    } catch {
      const msg = 'Unable to connect to the AI matching service right now.';
      setAiNotice(msg);
      return { ok: false, error: msg };
    } finally {
      setIsRefreshingAI(false);
    }
  };

  const handleCompleteOnboarding = (payload: {
    fullName: string;
    username: string;
    email: string;
    teachSkill: string;
    teachLevel: TaughtSkill['level'];
    learnSkill: string;
    preferredFormat: string;
    availabilityTags: string[];
  }) => {
    setUser((prev) => {
      const updatedTaught = [...prev.taughtSkills];
      if (updatedTaught.length > 0) {
        updatedTaught[0] = {
          ...updatedTaught[0],
          name: payload.teachSkill,
          level: payload.teachLevel,
        };
      }
      const remainingGoals = prev.learningGoals.filter(
        (g) => g.toLowerCase() !== payload.learnSkill.toLowerCase()
      );
      return {
        ...prev,
        name: payload.fullName,
        username: payload.username.startsWith('@') ? payload.username : `@${payload.username}`,
        email: payload.email,
        taughtSkills: updatedTaught,
        learningGoals: [payload.learnSkill, ...remainingGoals],
        preferredFormat: payload.preferredFormat,
        availabilityTags: payload.availabilityTags,
        weeklyWindows: payload.availabilityTags.join(' · ') || prev.weeklyWindows,
      };
    });

    setActiveRoute('matches');
    showToast('Profile saved — showing your updated AI matches');
  };

  if (activeRoute === 'onboarding') {
    return (
      <OnboardingView
        initialName={user.name}
        initialUsername={user.username}
        initialEmail={user.email}
        onSignInExisting={() => {
          setActiveRoute('matches');
          showToast(`Signed in as ${user.name}`);
        }}
        onCompleteOnboarding={handleCompleteOnboarding}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <AppHeader
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        user={user}
        pendingProposalCount={proposals.length}
        onOpenCredits={() => setCreditsDrawerOpen(true)}
      />

      {activeRoute === 'matches' && (
        <MatchesFeedView
          user={user}
          candidates={candidates}
          proposals={proposals}
          onOpenProposal={handleOpenCandidateProposal}
          onUpdateMatchesWithAI={handleRefreshAIMatches}
          isRefreshingAI={isRefreshingAI}
          aiNotice={aiNotice}
        />
      )}

      {activeRoute === 'discover' && (
        <DiscoverSkillsView
          listings={DISCOVERY_LISTINGS}
          proposals={proposals}
          onProposeFromListing={handleOpenListingProposal}
        />
      )}

      {activeRoute === 'profile' && (
        <ProfileSetupView
          user={user}
          onUpdateProfile={handleUpdateProfile}
          onAddTaughtSkill={handleAddTaughtSkill}
          onRemoveTaughtSkill={handleRemoveTaughtSkill}
          onAddLearningGoal={handleAddLearningGoal}
          onRemoveLearningGoal={handleRemoveLearningGoal}
          onNavigateMatches={() => setActiveRoute('matches')}
          onOpenOnboarding={() => setActiveRoute('onboarding')}
        />
      )}

      <ProposalModal
        key={proposalDraft?.targetId || 'closed'}
        isOpen={Boolean(proposalDraft)}
        targetName={proposalDraft?.targetName || ''}
        targetAvatarUrl={proposalDraft?.targetAvatarUrl || ''}
        skillRequested={proposalDraft?.skillRequested || ''}
        mode={proposalDraft?.mode || 'mutual'}
        creditCost={proposalDraft?.creditCost || 0}
        userCredits={user.credits}
        userTaughtSkills={user.taughtSkills.map((s) => s.name)}
        defaultSlot={proposalDraft?.defaultSlot || ''}
        defaultMessage={proposalDraft?.defaultMessage || ''}
        onClose={() => setProposalDraft(null)}
        onSubmit={handleSubmitProposal}
      />

      <CreditsDrawer
        isOpen={creditsDrawerOpen}
        onClose={() => setCreditsDrawerOpen(false)}
        credits={user.credits}
        proposals={proposals}
        transactions={transactions}
        onCancelProposal={handleCancelProposal}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-5 py-3.5 rounded-xl flex items-center gap-3 shadow-lg"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-inverse-primary"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span className="font-label text-label-lg">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
