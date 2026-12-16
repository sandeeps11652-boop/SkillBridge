import React, { useMemo, useState } from 'react';
import { DISCOVERY_CATEGORIES } from '../data/seedData';
import { SkillListing, SwapProposal } from '../types';
import { AvatarImage } from '../components/SharedUI';

interface DiscoverSkillsViewProps {
  listings: SkillListing[];
  proposals: SwapProposal[];
  onProposeFromListing: (listing: SkillListing) => void;
}

export const DiscoverSkillsView: React.FC<DiscoverSkillsViewProps> = ({
  listings,
  proposals,
  onProposeFromListing,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [proficiencyFilter, setProficiencyFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const sentListingIds = useMemo(
    () => new Set(proposals.map((p) => p.targetId)),
    [proposals]
  );

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesLevel = proficiencyFilter === 'all' || item.level === proficiencyFilter;
      const matchesFormat =
        formatFilter === 'all' ||
        item.format === formatFilter ||
        item.format === 'Online & In-Person';
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.instructorName.toLowerCase().includes(q) ||
        item.wantsToLearn.toLowerCase().includes(q);

      return matchesCategory && matchesLevel && matchesFormat && matchesQuery;
    });
  }, [listings, searchQuery, proficiencyFilter, formatFilter, selectedCategory]);

  const clearFilters = () => {
    setSearchQuery('');
    setProficiencyFilter('all');
    setFormatFilter('all');
    setSelectedCategory('all');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Search & Heading */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Discover Skills to Learn
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
            Explore peer-taught skills across 15 categories, verified by real portfolios and community swaps.
          </p>
        </div>

        {/* Search & Proficiency Bar */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-6 relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined absolute left-3.5 text-[20px] text-light-on-surface-variant"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Python, Figma, Spanish, Video Editing..."
              aria-label="Search skills"
              className="w-full pl-11 pr-4 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={proficiencyFilter}
              onChange={(e) => setProficiencyFilter(e.target.value)}
              aria-label="Proficiency level"
              className="w-full py-2.5 pl-3.5 pr-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">All Proficiency Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              aria-label="Learning format"
              className="w-full py-2.5 pl-3.5 pr-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="all">Online & In-Person</option>
              <option value="Online 1-on-1 Video">Online 1-on-1 Video</option>
              <option value="In-Person Local">In-Person Local</option>
            </select>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Skill categories">
          {DISCOVERY_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Skill Listings Grid */}
      {filteredListings.length === 0 ? (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <p className="font-title text-title-lg text-light-on-surface">No matching skill listings found</p>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Try broadening your search keyword, selecting another category, or resetting your proficiency filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg cursor-pointer"
          >
            Clear Filters
          </button>
        </section>
      ) : (
        <section
          aria-label="Skill listings"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
        >
          {filteredListings.map((listing) => {
            const isSent = sentListingIds.has(listing.id);
            const categoryLabel =
              listing.category === 'Photography & Video Editing'
                ? 'Photography & Video'
                : listing.category;

            return (
              <article
                key={listing.id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-md">
                      {categoryLabel}
                    </span>
                    <span className="font-label text-label-md text-light-secondary">
                      {listing.level}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-title text-title-lg text-light-on-surface mb-1">
                      {listing.title}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {listing.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <AvatarImage
                      src={listing.instructorAvatarUrl}
                      name={listing.instructorName}
                      className="w-9 h-9"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-light-on-surface truncate">
                        {listing.instructorName}
                      </p>
                      <p className="font-label text-label-md text-light-on-surface-variant truncate">
                        Wants: {listing.wantsToLearn}
                      </p>
                    </div>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {listing.proofLabel}
                  </span>
                  <button
                    type="button"
                    disabled={isSent}
                    onClick={() => onProposeFromListing(listing)}
                    className={`px-4 py-2 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
                      isSent
                        ? 'bg-light-surface-container-high text-light-on-surface-variant cursor-not-allowed'
                        : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                    }`}
                  >
                    {isSent ? 'Request sent' : 'Propose swap'}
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
