import React, { useState } from 'react';
import { AVATAR_URLS } from '../data/seedData';
import { ProficiencyLevel } from '../types';

interface OnboardingCompletePayload {
  fullName: string;
  username: string;
  email: string;
  teachSkill: string;
  teachLevel: ProficiencyLevel;
  learnSkill: string;
  preferredFormat: string;
  availabilityTags: string[];
}

interface OnboardingViewProps {
  initialName: string;
  initialUsername: string;
  initialEmail: string;
  onSignInExisting: () => void;
  onCompleteOnboarding: (payload: OnboardingCompletePayload) => void;
}

const AVAILABILITY_CHOICES = ['Tue Evenings', 'Thu Evenings', 'Sat Mornings'];

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialName,
  initialUsername,
  initialEmail,
  onSignInExisting,
  onCompleteOnboarding,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [illustrationFailed, setIllustrationFailed] = useState(false);

  const [fullName, setFullName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('••••••••••••');
  const [showPw, setShowPw] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [teachSkill, setTeachSkill] = useState('Python Programming');
  const [teachLevel, setTeachLevel] = useState<ProficiencyLevel>('Expert');
  const [learnSkill, setLearnSkill] = useState('UI/UX Design');
  const [preferredFormat, setPreferredFormat] = useState('Online 1-on-1 Video');
  const [availabilityTags, setAvailabilityTags] = useState<string[]>([
    'Tue Evenings',
    'Thu Evenings',
  ]);

  const toggleAvailabilityTag = (tag: string) => {
    setAvailabilityTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setInfoMessage(null);
    setStep(2);
  };

  const handleGoogleContinue = () => {
    setInfoMessage('Signed in with Google workspace profile. Complete your skill preferences below.');
    setStep(2);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteOnboarding({
      fullName: fullName.trim() || 'Elena Rostova',
      username: username.trim() || '@elenarostova',
      email: email.trim() || 'elena@example.com',
      teachSkill: teachSkill.trim() || 'Python Programming',
      teachLevel,
      learnSkill: learnSkill.trim() || 'UI/UX Design',
      preferredFormat,
      availabilityTags: availabilityTags.length > 0 ? availabilityTags : ['Tue Evenings'],
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-8 bg-light-surface">
      {/* Top Brand Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 py-2">
        <button
          type="button"
          onClick={onSignInExisting}
          className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              swap_horiz
            </span>
          </span>
          <span className="font-headline text-title-lg text-light-on-surface">Skill Exchange</span>
        </button>

        <button
          type="button"
          onClick={onSignInExisting}
          className="font-label text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap"
        >
          Already have an account? Sign in
        </button>
      </header>

      {/* Main Centered Split Card */}
      <main className="max-w-6xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Value Proposition Panel */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
            {!illustrationFailed ? (
              <img
                src={AVATAR_URLS.onboardingIllustration}
                alt="Two peers exchanging skill cards"
                referrerPolicy="no-referrer"
                onError={() => setIllustrationFailed(true)}
                className="w-full h-64 object-cover"
              />
            ) : (
              <div className="w-full h-64 bg-light-surface-variant flex flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="w-14 h-14 rounded-xl bg-light-primary text-light-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    swap_horiz
                  </span>
                </span>
                <p className="font-headline text-title-lg text-light-on-surface">
                  Peer-to-Peer Skill Swaps
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
              Trade knowledge, not tuition
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              Teach what you already know, earn exchange credits, and let our AI match you with peers who complement your learning goals.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-headline text-headline-md text-light-primary tabular-nums">15</p>
              <p className="font-body text-body-md text-light-on-surface-variant">Skill categories</p>
            </div>
            <div className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
              <p className="font-headline text-headline-md text-light-secondary tabular-nums">1,420+</p>
              <p className="font-body text-body-md text-light-on-surface-variant">Active mutual swaps</p>
            </div>
          </div>
        </section>

        {/* Right Auth & Onboarding Card */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
          {/* Step Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  step === 1
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                1. Create Account
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  step === 2
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                2. Skill Profile Setup
              </button>
            </div>

            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Step {step} of 2
            </span>
          </div>

          {infoMessage && (
            <div
              role="status"
              className="px-4 py-2.5 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-body text-body-md"
            >
              {infoMessage}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStep1Submit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Create your free account
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Start with email or Google authentication. Verified profiles keep swaps trusted.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleContinue}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  account_circle
                </span>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-light-outline-variant" />
                <span className="font-label text-label-md text-light-on-surface-variant">
                  or register with email
                </span>
                <div className="flex-1 h-px bg-light-outline-variant" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Full name</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Rostova"
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Username</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@elenarostova"
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Email address</span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined absolute left-3.5 text-[18px] text-light-on-surface-variant"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface">Password</span>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMessage('Password reset instructions can be sent to your verified email.')
                    }
                    className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-4 pr-11 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPw((prev) => !prev)}
                    className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                <span>Continue to Skill Setup</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Complete your swap profile
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Tell our AI what you can teach and what you want to learn so we can find mutual matches.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Skill I can teach
                  </span>
                  <input
                    type="text"
                    required
                    value={teachSkill}
                    onChange={(e) => setTeachSkill(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Proficiency level
                  </span>
                  <select
                    value={teachLevel}
                    onChange={(e) => setTeachLevel(e.target.value as ProficiencyLevel)}
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Skill I want to learn
                  </span>
                  <input
                    type="text"
                    required
                    value={learnSkill}
                    onChange={(e) => setLearnSkill(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Preferred learning method
                  </span>
                  <select
                    value={preferredFormat}
                    onChange={(e) => setPreferredFormat(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  >
                    <option>Online 1-on-1 Video</option>
                    <option>Async Project Review</option>
                    <option>In-Person Local</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  Weekly availability
                </span>
                <div className="flex flex-wrap gap-2">
                  {AVAILABILITY_CHOICES.map((tag) => {
                    const selected = availabilityTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleAvailabilityTag(tag)}
                        className={`px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          selected
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change cursor-pointer"
                >
                  <span>Find My AI Matches</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>
      </main>

      <footer className="max-w-6xl w-full mx-auto py-3 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Verified peer profiles · Saved locally across sessions
        </p>
      </footer>
    </div>
  );
};
