export type AppRoute = 'matches' | 'discover' | 'profile' | 'onboarding';

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type LearningFormat = 'Online 1-on-1 Video' | 'Async Project Review' | 'In-Person Local' | 'Online & In-Person';

export interface TaughtSkill {
  id: string;
  name: string;
  category: string;
  level: ProficiencyLevel;
  proofLabel: string;
  proofVerified: boolean;
  description: string;
}

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  roleTitle: string;
  credentials: string;
  location: string;
  languages: string;
  rating: number;
  completedSwaps: number;
  credits: number;
  taughtSkills: TaughtSkill[];
  learningGoals: string[];
  preferredFormat: string;
  weeklyWindows: string;
  experienceLevel: string;
  availabilityTags: string[];
}

export interface MatchCandidate {
  id: string;
  name: string;
  role: string;
  city: string;
  avatarUrl: string;
  mode: 'mutual' | 'oneway';
  matchScore: number;
  teaches: string;
  teachesCategory: string;
  teachesLevel: ProficiencyLevel;
  wantsToLearn: string;
  bio: string;
  badgeIcon: string;
  badgeText: string;
  availability: string;
  isEveningAvailable: boolean;
  isOnlineOneOnOne: boolean;
  formatLabel: string;
  creditCost: number;
  completedSwaps: number;
  availabilityOverlap: number;
  aiRationale?: string;
  suggestedIcebreaker?: string;
}

export interface SkillListing {
  id: string;
  title: string;
  category: string;
  level: ProficiencyLevel;
  description: string;
  instructorName: string;
  instructorAvatarUrl: string;
  wantsToLearn: string;
  proofLabel: string;
  format: 'Online 1-on-1 Video' | 'In-Person Local' | 'Online & In-Person';
}

export interface SwapProposal {
  id: string;
  targetId: string;
  targetName: string;
  targetAvatarUrl: string;
  skillOffered: string;
  skillRequested: string;
  mode: 'mutual' | 'oneway';
  creditCost: number;
  proposedSlot: string;
  message: string;
  createdAt: string;
  status: 'Pending' | 'Accepted';
}

export interface CreditTransaction {
  id: string;
  label: string;
  delta: number;
  timestamp: string;
}
