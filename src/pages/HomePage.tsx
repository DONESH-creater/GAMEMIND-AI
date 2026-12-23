import { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  GraduationCap,
  Play,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { GAME_CATALOG, levelFromXp } from '../lib/catalog';
import { getCurriculumStats } from '../lib/curriculum';
import { computeOverallStats } from '../lib/analytics';
import { DEMO_CLASSROOM_SEEDS, getBestScoreForGame } from '../lib/storage';
import { CurriculumTopic, GameId, GameSession, PlayerProfile, RoutePage } from '../lib/types';
import HeroScene3D from '../components/HeroScene3D';
import GameArtwork from '../components/GameArtwork';

interface HomePageProps {
  profile: PlayerProfile;
  sessions: GameSession[];
  selectedTopic: CurriculumTopic | null;
  onPlayGame: (id: GameId) => void;
  onNavigate: (page: RoutePage) => void;
  onOpenCoach: () => void;
}

export default function HomePage({
  profile,
  sessions,
  selectedTopic,
  onPlayGame,
  onNavigate,
  onOpenCoach,
}: HomePageProps) {
  const stats = useMemo(() => computeOverallStats(sessions), [sessions]);
  const curriculumStats = useMemo(() => getCurriculumStats(), []);
  const levelInfo = levelFromXp(profile.xp);

  const previewRanks = useMemo(() => {
    const demoTop = DEMO_CLASSROOM_SEEDS.slice(0, 3).map((d) => ({
      id: d.id,
      name: d.nickname,
      xp: d.xp,
      color: d.avatarColor,
      initials: d.avatarInitials,
      isDemo: true,
    }));
    const list = [
      ...demoTop,
      {
        id: profile.id,
        name: `${profile.nickname} (You)`,
        xp: profile.xp,
        color: profile.avatarColor,
        initials: profile.avatarInitials,
        isDemo: false,
      },
    ];
    return list.sort((a, b) => b.xp - a.xp).slice(0, 4);
  }, [profile]);

  return (
    <div>
      {/* Hero Split Section */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 lg:pb-16 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-sm font-bold text-[#6C47FF]">
              Play. Learn. Analyse. Improve.
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-[1.06] tracking-tight text-[#172038]">
              Level Up Your Learning!
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52607D] sm:text-lg">
              GameMind AI turns math, memory, logic, vocabulary, coding, and science into six
              fast, playable arcade challenges—backed by real accuracy tracking, transparent
              performance estimates, and actionable teacher insights.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('topics')}
                className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-[#FACC15] px-7 py-3.5 text-base font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-5 w-5" />
                <span>Choose Your Topic</span>
              </button>
              <button
                type="button"
                onClick={() => onPlayGame('math-master')}
                className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-base font-bold text-[#172038] cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Quick Play</span>
              </button>
            </div>
            <p className="mt-5 text-xs font-medium text-[#52607D]">
              {selectedTopic
                ? `Active topic: ${selectedTopic.title} (${selectedTopic.levelLabel}) · `
                : ''}
              {curriculumStats.totalTopics.toLocaleString()} topics · 6 games per topic · School, Intermediate & B.Tech
            </p>
          </div>

          <div className="lg:col-span-6">
            <HeroScene3D />
          </div>
        </div>

        {/* Full-width compact player summary bar below hero split */}
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <div className="arcade-card rounded-2xl px-5 py-4">
            <div className="text-xs font-medium text-[#52607D]">Topics Covered</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#6C47FF] tabular-nums">
              {curriculumStats.totalTopics.toLocaleString()}
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-5 py-4">
            <div className="text-xs font-medium text-[#52607D]">Your Level · XP</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
              Lv.{levelInfo.level} · {profile.xp}
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-5 py-4">
            <div className="text-xs font-medium text-[#52607D]">Your Accuracy</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
              {stats.gamesPlayed > 0 ? `${stats.accuracy}%` : '—'}
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-5 py-4">
            <div className="text-xs font-medium text-[#52607D]">Games Completed</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-orange-600 tabular-nums">
              {stats.gamesPlayed}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Games */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
              Featured Learning Games
            </h2>
            <p className="mt-2 text-sm text-[#52607D] sm:text-base">
              Pick any game to start earning XP, building streaks, and recording skill data right away.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6C47FF] hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Open full library</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_CATALOG.map((game) => {
            const best = getBestScoreForGame(sessions, profile.id, game.id);
            return (
              <article
                key={game.id}
                className="arcade-card arcade-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b-2 border-[#172038] bg-slate-100">
                  <GameArtwork
                    gameId={game.id}
                    src={game.image}
                    alt={`${game.title} game illustration`}
                    className="h-full w-full transition-transform duration-300 hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-[#52607D]">
                    {game.category} · {game.estimatedMinutes} min · {best > 0 ? `Best ${best}` : 'Not played yet'}
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-extrabold text-[#172038]">
                    {game.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#52607D]">
                    {game.shortDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => onPlayGame(game.id)}
                    className="arcade-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: game.accentSolid }}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Play Now</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            How GameMind AI Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#52607D] sm:text-base">
            Every round turns gameplay actions into clear, student-friendly learning analytics.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { num: '01', title: 'Play', desc: 'Tackle timed puzzles across math, memory, logic, words, code, and science.', color: '#2563EB' },
            { num: '02', title: 'Collect Data', desc: 'Track score, accuracy, response pace, streaks, and completed levels locally.', color: '#6C47FF' },
            { num: '03', title: 'Analyse', desc: 'View skill charts and transparent baseline score projections with confidence warnings.', color: '#10B981' },
            { num: '04', title: 'Improve', desc: 'Follow targeted practice goals, unlock Hard mode, and ask the AI Study Coach.', color: '#F97316' },
          ].map((step) => (
            <div key={step.num} className="arcade-card rounded-3xl p-6">
              <div className="font-mono text-2xl font-extrabold" style={{ color: step.color }}>
                {step.num}
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold text-[#172038]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52607D]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics + Leaderboard Preview */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Analytics Preview Card */}
          <div className="arcade-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#6C47FF]">
                <BarChart3 className="h-5 w-5" />
                <span>Learning Analytics & Coaching</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-extrabold text-[#172038] sm:text-3xl">
                Built for both Students and Teachers
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#52607D] sm:text-base">
                Students see streaks, badges, daily challenges, and clear next-step tips. Teachers
                inspect cohort performance, flag learners needing extra support, compare skill
                domains, and export CSV reports anytime.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#172038]">
                    <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                    <span>For Students</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52607D]">
                    XP levels, coin rewards, 10 achievement badges, skill charts, and an interactive
                    AI Study Coach.
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#172038]">
                    <Users className="h-4 w-4 text-emerald-700" />
                    <span>For Teachers</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52607D]">
                    Demo classroom insights, support flags, transparent baseline predictions, and
                    one-click CSV export.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('student')}
                className="arcade-btn rounded-xl bg-[#6C47FF] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                Student Portal
              </button>
              <button
                type="button"
                onClick={() => onNavigate('teacher')}
                className="arcade-btn rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#172038] cursor-pointer"
              >
                Teacher Portal
              </button>
              <button
                type="button"
                onClick={onOpenCoach}
                className="arcade-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-5 py-2.5 text-sm font-bold text-[#172038] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Ask AI Coach</span>
              </button>
            </div>
          </div>

          {/* Leaderboard Preview Card */}
          <div className="arcade-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-amber-600">
                  <Trophy className="h-5 w-5" />
                  <span>Rankings Preview</span>
                </div>
                <span className="text-[11px] font-medium text-[#52607D]">Demo + Local</span>
              </div>
              <div className="mt-5 divide-y divide-slate-200">
                {previewRanks.map((entry, idx) => (
                  <div key={entry.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 font-mono text-sm font-extrabold text-[#52607D] tabular-nums">
                        #{idx + 1}
                      </span>
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#172038] text-xs font-extrabold text-white"
                        style={{ backgroundColor: entry.color }}
                      >
                        {entry.initials}
                      </span>
                      <div className="truncate">
                        <div className="truncate text-sm font-bold text-[#172038]">{entry.name}</div>
                        <div className="text-[11px] text-[#52607D]">
                          {entry.isDemo ? 'Sample learner' : 'Browser profile'}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-extrabold text-[#6C47FF] tabular-nums whitespace-nowrap">
                      {entry.xp.toLocaleString()} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="arcade-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#172038] cursor-pointer"
            >
              <span>View Leaderboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* About strip */}
      <section id="about" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        <div className="arcade-card rounded-3xl bg-[#172038] p-7 text-white sm:p-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FACC15]">
                <BookOpen className="h-4 w-4" />
                <span>About GameMind AI</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                Transparent analytics, honest predictions, real learning play.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                All guest profiles, scores, streaks, and badges persist locally in your browser.
                Performance projections use a documented statistical baseline and clearly label
                demonstration classroom samples—never overclaiming scientific validation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="arcade-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-7 py-3.5 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Playing Free</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
