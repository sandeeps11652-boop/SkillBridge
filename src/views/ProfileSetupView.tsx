import React, { useState } from 'react';
import { ProficiencyLevel, TaughtSkill, UserProfile } from '../types';
import { AvatarImage } from '../components/SharedUI';

interface ProfileSetupViewProps {
  user: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onAddTaughtSkill: (skill: Omit<TaughtSkill, 'id'>) => void;
  onRemoveTaughtSkill: (skillId: string) => void;
  onAddLearningGoal: (goal: string) => void;
  onRemoveLearningGoal: (goal: string) => void;
  onNavigateMatches: () => void;
  onOpenOnboarding: () => void;
}

export const ProfileSetupView: React.FC<ProfileSetupViewProps> = ({
  user,
  onUpdateProfile,
  onAddTaughtSkill,
  onRemoveTaughtSkill,
  onAddLearningGoal,
  onRemoveLearningGoal,
  onNavigateMatches,
  onOpenOnboarding,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editUsername, setEditUsername] = useState(user.username);
  const [editRoleTitle, setEditRoleTitle] = useState(user.roleTitle);
  const [editLocation, setEditLocation] = useState(user.location);
  const [editLanguages, setEditLanguages] = useState(user.languages);

  const [showAddSkillForm, setShowAddSkillForm] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Programming & Development');
  const [newSkillLevel, setNewSkillLevel] = useState<ProficiencyLevel>('Advanced');
  const [newSkillProof, setNewSkillProof] = useState('GitHub Portfolio');
  const [newSkillDescription, setNewSkillDescription] = useState('');

  const [newGoalInput, setNewGoalInput] = useState('');

  const [isEditingAvailability, setIsEditingAvailability] = useState(false);
  const [editFormat, setEditFormat] = useState(user.preferredFormat);
  const [editWindows, setEditWindows] = useState(user.weeklyWindows);
  const [editExperience, setEditExperience] = useState(user.experienceLevel);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || user.name,
      username: editUsername.trim() || user.username,
      roleTitle: editRoleTitle.trim() || user.roleTitle,
      location: editLocation.trim() || user.location,
      languages: editLanguages.trim() || user.languages,
    });
    setIsEditingProfile(false);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    onAddTaughtSkill({
      name: trimmed,
      category: newSkillCategory,
      level: newSkillLevel,
      proofLabel: newSkillProof.trim() || 'Portfolio Link',
      proofVerified: true,
      description:
        newSkillDescription.trim() ||
        `Hands-on mentoring and guided practice in ${trimmed}.`,
    });
    setNewSkillName('');
    setNewSkillDescription('');
    setShowAddSkillForm(false);
  };

  const handleAddGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGoalInput.trim();
    if (!trimmed) return;
    onAddLearningGoal(trimmed);
    setNewGoalInput('');
  };

  const handleSaveAvailability = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      preferredFormat: editFormat,
      weeklyWindows: editWindows.trim() || user.weeklyWindows,
      experienceLevel: editExperience,
    });
    setIsEditingAvailability(false);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Profile Identity Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <AvatarImage
              src={user.avatarUrl}
              name={user.name}
              className="w-20 h-20 border-2 border-light-outline-variant"
            />
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-headline text-headline-lg text-light-on-surface">
                  {user.name}
                </h1>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {user.username}
                </span>
                <span className="px-3 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm tabular-nums">
                  {user.rating.toFixed(1)} ★ · {user.completedSwaps} Swaps
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl text-pretty">
                {user.roleTitle} · {user.credentials} · {user.location} · Languages: {user.languages}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditName(user.name);
                setEditUsername(user.username);
                setEditRoleTitle(user.roleTitle);
                setEditLocation(user.location);
                setEditLanguages(user.languages);
                setIsEditingProfile((prev) => !prev);
              }}
              className="px-4 py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isEditingProfile ? 'Cancel Edit' : 'Edit Profile'}
            </button>

            <button
              type="button"
              onClick={onNavigateMatches}
              className="px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              View AI Matches
            </button>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-3.5 py-2.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out / Onboarding
            </button>
          </div>
        </div>

        {isEditingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="pt-6 border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Full name</span>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Username</span>
              <input
                type="text"
                required
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Headline role</span>
              <input
                type="text"
                required
                value={editRoleTitle}
                onChange={(e) => setEditRoleTitle(e.target.value)}
                className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Location</span>
              <input
                type="text"
                required
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Languages</span>
              <input
                type="text"
                required
                value={editLanguages}
                onChange={(e) => setEditLanguages(e.target.value)}
                className="px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
              />
            </label>
            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 rounded-md text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Two-Column Skill Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Skills I Can Teach */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Skills I Can Teach
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Add proficiency, experience, and portfolio proof to boost match confidence.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddSkillForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {showAddSkillForm ? 'close' : 'add'}
              </span>
              <span>{showAddSkillForm ? 'Close' : 'Add skill'}</span>
            </button>
          </div>

          {showAddSkillForm && (
            <form
              onSubmit={handleCreateSkill}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex flex-col gap-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Skill name</span>
                  <input
                    type="text"
                    placeholder="e.g. FastAPI & Async Python"
                    required
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Proficiency</span>
                  <select
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(e.target.value as ProficiencyLevel)}
                    className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Category</span>
                  <select
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  >
                    <option>Programming & Development</option>
                    <option>Artificial Intelligence</option>
                    <option>UI/UX Design</option>
                    <option>Data Science</option>
                    <option>Digital Marketing</option>
                    <option>Photography & Video Editing</option>
                    <option>Music & Arts</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">Portfolio proof</span>
                  <input
                    type="text"
                    value={newSkillProof}
                    onChange={(e) => setNewSkillProof(e.target.value)}
                    placeholder="GitHub Portfolio / Case Study"
                    className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Teaching summary (optional)
                </span>
                <textarea
                  rows={2}
                  value={newSkillDescription}
                  onChange={(e) => setNewSkillDescription(e.target.value)}
                  placeholder="Describe what learners will build with you..."
                  className="w-full px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md"
                />
              </label>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSkillForm(false)}
                  className="px-3.5 py-1.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-md cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md cursor-pointer"
                >
                  Save Skill
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-4">
            {user.taughtSkills.length === 0 ? (
              <div className="p-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-center text-light-on-surface-variant font-body text-body-md">
                Add at least one skill you can teach so peers can propose mutual swaps with you.
              </div>
            ) : (
              user.taughtSkills.map((skill) => (
                <article
                  key={skill.id}
                  className="p-5 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface">{skill.name}</h3>
                      <p className="font-label text-label-md text-light-on-surface-variant">
                        {skill.category} · {skill.level}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-md ${
                          skill.proofVerified
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-variant text-light-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          {skill.proofVerified ? 'verified' : 'description'}
                        </span>
                        <span>{skill.proofLabel}</span>
                      </span>
                      {user.taughtSkills.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveTaughtSkill(skill.id)}
                          aria-label={`Remove ${skill.name}`}
                          className="w-7 h-7 rounded-full hover:bg-light-surface-container-high flex items-center justify-center text-light-on-surface-variant cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    {skill.description}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Right Column: Learning Goals & Availability */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Skills I Want to Learn */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Skills I Want to Learn
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Used by our Gemini AI matching engine to rank mutual swaps.
            </p>

            <div className="flex flex-wrap gap-2">
              {user.learningGoals.map((goal) => (
                <span
                  key={goal}
                  className="inline-flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 rounded-full bg-light-surface-variant text-light-on-surface-variant"
                >
                  <span className="font-label text-label-md">{goal}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${goal}`}
                    onClick={() => onRemoveLearningGoal(goal)}
                    className="w-5 h-5 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container-highest cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddGoalSubmit} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newGoalInput}
                onChange={(e) => setNewGoalInput(e.target.value)}
                placeholder="Add a learning goal..."
                aria-label="Add a learning goal"
                className="flex-1 px-3.5 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add Goal
              </button>
            </form>
          </section>

          {/* Availability & Preferences */}
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Availability & Preferences
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditFormat(user.preferredFormat);
                  setEditWindows(user.weeklyWindows);
                  setEditExperience(user.experienceLevel);
                  setIsEditingAvailability((prev) => !prev);
                }}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                {isEditingAvailability ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {isEditingAvailability ? (
              <form onSubmit={handleSaveAvailability} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Preferred format
                  </span>
                  <select
                    value={editFormat}
                    onChange={(e) => setEditFormat(e.target.value)}
                    className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  >
                    <option>Online 1-on-1 Video</option>
                    <option>Async Project Review</option>
                    <option>In-Person Local</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Weekly windows
                  </span>
                  <input
                    type="text"
                    value={editWindows}
                    onChange={(e) => setEditWindows(e.target.value)}
                    className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Experience level
                  </span>
                  <select
                    value={editExperience}
                    onChange={(e) => setEditExperience(e.target.value)}
                    className="px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md"
                  >
                    <option>Junior (1–2 yrs)</option>
                    <option>Mid-level (3–4 yrs)</option>
                    <option>Senior (5+ yrs)</option>
                    <option>Staff / Principal (8+ yrs)</option>
                  </select>
                </label>
                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between py-2 border-b border-light-outline-variant gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Preferred format
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface text-right">
                    {user.preferredFormat}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-light-outline-variant gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Weekly windows
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface text-right">
                    {user.weeklyWindows}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Experience level
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface text-right">
                    {user.experienceLevel}
                  </span>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};
