import { useMemo, useState } from 'react';
import { BookOpen, Play, Search, X } from 'lucide-react';
import { GAME_CATALOG, SKILL_DOMAINS } from '../lib/catalog';
import { DOMAIN_GAME_SUMMARIES } from '../lib/curriculum';
import { getBestScoreForGame, isDifficultyUnlocked } from '../lib/storage';
import { CurriculumTopic, GameId, GameSession, PlayerProfile, SkillDomain } from '../lib/types';
import GameArtwork from '../components/GameArtwork';

interface GamesPageProps {
  profile: PlayerProfile;
  sessions: GameSession[];
  selectedTopic: CurriculumTopic | null;
  onPlayGame: (id: GameId) => void;
  onOpenTopics: () => void;
  onClearTopic: () => void;
}

export default function GamesPage({
  profile,
  sessions,
  selectedTopic,
  onPlayGame,
  onOpenTopics,
  onClearTopic,
}: GamesPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | SkillDomain>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | 'easy-ready' | 'hard-unlocked'>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'best-score' | 'time' | 'title'>('recommended');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = GAME_CATALOG.filter((game) => {
      if (category !== 'all' && game.skill !== category) return false;
      const hardReady = isDifficultyUnlocked(sessions, profile.id, game.id, 'hard');
      if (diffFilter === 'hard-unlocked' && !hardReady) return false;
      if (q) {
        const hay = `${game.title} ${game.category} ${game.description} ${game.secondarySkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'time') return a.estimatedMinutes - b.estimatedMinutes;
      if (sortBy === 'best-score') {
        return (
          getBestScoreForGame(sessions, profile.id, b.id) -
          getBestScoreForGame(sessions, profile.id, a.id)
        );
      }
      // Recommended: prioritize unplayed first, then higher baseXp
      const aPlayed = sessions.some((s) => s.profileId === profile.id && s.gameId === a.id) ? 1 : 0;
      const bPlayed = sessions.some((s) => s.profileId === profile.id && s.gameId === b.id) ? 1 : 0;
      if (aPlayed !== bPlayed) return aPlayed - bPlayed;
      return b.baseXp - a.baseXp;
    });
  }, [search, category, diffFilter, sortBy, sessions, profile.id]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            Game Library
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#52607D] sm:text-base">
            All six educational games adapt automatically to your chosen curriculum topic across
            School (Classes 1–10), Intermediate, and B.Tech.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTopics}
          className="arcade-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6C47FF] px-5 py-3 text-sm font-extrabold text-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookOpen className="h-4 w-4" />
          <span>{selectedTopic ? 'Change Topic' : 'Select a Topic'}</span>
        </button>
      </div>

      {/* Active Topic Banner */}
      <div className="arcade-card mb-6 flex flex-col gap-3 rounded-2xl bg-purple-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#6C47FF]">
            {selectedTopic
              ? `Active Topic · ${selectedTopic.levelLabel} · ${selectedTopic.subject}`
              : 'Active Mode · General Mix'}
          </div>
          <div className="truncate font-display text-lg font-extrabold text-[#172038]">
            {selectedTopic ? selectedTopic.title : 'Pick any School, Intermediate, or B.Tech topic'}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {selectedTopic && (
            <button
              type="button"
              onClick={onClearTopic}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#172038] bg-white px-3 py-2 text-xs font-bold text-[#172038] cursor-pointer whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenTopics}
            className="arcade-btn rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
          >
            Browse Topics
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="arcade-card mb-7 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52607D]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search games or skills…"
              aria-label="Search games"
              className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] py-2.5 pl-10 pr-4 text-sm font-medium text-[#172038]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as typeof diffFilter)}
              aria-label="Filter by difficulty status"
              className="rounded-xl border-2 border-[#172038] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
            >
              <option value="all">All Difficulty Tiers</option>
              <option value="easy-ready">Easy & Medium Ready</option>
              <option value="hard-unlocked">Hard Mode Unlocked</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort games"
              className="rounded-xl border-2 border-[#172038] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="best-score">Sort: Best Score</option>
              <option value="time">Sort: Play Time</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-xl border-2 border-[#172038] px-3.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              category === 'all' ? 'bg-[#172038] text-white' : 'bg-white text-[#172038] hover:bg-slate-50'
            }`}
          >
            All Skills
          </button>
          {SKILL_DOMAINS.map((sk) => (
            <button
              key={sk}
              type="button"
              onClick={() => setCategory(sk)}
              className={`rounded-xl border-2 border-[#172038] px-3.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                category === sk ? 'bg-[#6C47FF] text-white' : 'bg-white text-[#172038] hover:bg-slate-50'
              }`}
            >
              {sk}
            </button>
          ))}
        </div>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="arcade-card rounded-3xl p-12 text-center">
          <h2 className="font-display text-xl font-bold text-[#172038]">No matching games</h2>
          <p className="mt-2 text-sm text-[#52607D]">
            Try clearing your search or switching back to All Skills.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
              setDiffFilter('all');
            }}
            className="arcade-btn mt-4 rounded-xl bg-[#FACC15] px-5 py-2 text-sm font-extrabold text-[#172038] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((game) => {
            const best = getBestScoreForGame(sessions, profile.id, game.id);
            const hardReady = isDifficultyUnlocked(sessions, profile.id, game.id, 'hard');
            const timesPlayed = sessions.filter(
              (s) => s.profileId === profile.id && s.gameId === game.id,
            ).length;

            return (
              <article
                key={game.id}
                className="arcade-card arcade-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b-2 border-[#172038]">
                  <GameArtwork
                    gameId={game.id}
                    src={game.image}
                    alt={`${game.title} illustration`}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-[#52607D]">
                    {game.category} · {game.estimatedMinutes} min · {hardReady ? 'Easy / Med / Hard' : 'Easy / Med'}
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#172038]">
                    {game.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#52607D]">
                    {selectedTopic
                      ? DOMAIN_GAME_SUMMARIES[game.id](selectedTopic.title)
                      : game.description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs font-medium text-[#52607D]">
                    <span>{selectedTopic ? selectedTopic.subject : game.secondarySkills.join(' · ')}</span>
                    <span className="font-mono font-bold text-[#172038] tabular-nums">
                      {timesPlayed > 0 ? `Best ${best}` : 'New'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayGame(game.id)}
                    className="arcade-btn mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: game.accentSolid }}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>{selectedTopic ? `Play · ${selectedTopic.title}` : 'Play Now'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
