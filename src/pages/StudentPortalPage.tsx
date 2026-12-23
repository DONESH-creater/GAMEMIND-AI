import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Flame,
  Pencil,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { ChartConfiguration } from 'chart.js';
import {
  BADGE_DEFS,
  DAILY_CHALLENGES,
  GAME_BY_ID,
  GAME_CATALOG,
  SKILL_COLORS,
  levelFromXp,
} from '../lib/catalog';
import {
  computeOverallStats,
  computeSkillMetrics,
  generateRecommendations,
} from '../lib/analytics';
import { getTodayKey } from '../lib/storage';
import { CurriculumTopic, GameId, GameSession, PlayerProfile, RoutePage } from '../lib/types';
import AnalyticsChart from '../components/AnalyticsChart';

interface StudentPortalPageProps {
  profile: PlayerProfile;
  sessions: GameSession[];
  selectedTopic?: CurriculumTopic | null;
  onOpenTopics?: () => void;
  onRename: (nickname: string) => void;
  onPlayGame: (id: GameId) => void;
  onNavigate: (page: RoutePage) => void;
  onOpenCoach: () => void;
}

export default function StudentPortalPage({
  profile,
  sessions,
  selectedTopic,
  onOpenTopics,
  onRename,
  onPlayGame,
  onNavigate,
  onOpenCoach,
}: StudentPortalPageProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.nickname);

  const levelInfo = levelFromXp(profile.xp);
  const stats = useMemo(() => computeOverallStats(sessions), [sessions]);
  const skillMetrics = useMemo(() => computeSkillMetrics(sessions), [sessions]);
  const recs = useMemo(() => generateRecommendations(skillMetrics), [skillMetrics]);

  const todayKey = getTodayKey();
  const todaySessions = useMemo(
    () => sessions.filter((s) => getTodayKey(new Date(s.timestamp)) === todayKey),
    [sessions, todayKey],
  );

  const recentGames = useMemo(() => sessions.slice(0, 5), [sessions]);

  const recommendedGames = useMemo(() => {
    const unplayed = skillMetrics.filter((m) => m.gamesPlayed === 0).map((m) => m.gameId);
    const weak = skillMetrics
      .filter((m) => m.gamesPlayed > 0)
      .sort((a, b) => a.accuracy - b.accuracy)
      .map((m) => m.gameId);
    const ids = [...new Set([...weak.slice(0, 2), ...unplayed.slice(0, 2), ...GAME_CATALOG.map((g) => g.id)])];
    return ids.slice(0, 3).map((id) => GAME_BY_ID[id]);
  }, [skillMetrics]);

  const continueGameId: GameId = recentGames[0]?.gameId || recommendedGames[0]?.id || 'math-master';

  const strongSkills = skillMetrics.filter((m) => m.status === 'strong');
  const weakSkills = skillMetrics.filter((m) => m.status === 'needs-practice');

  const radarConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'radar',
      data: {
        labels: skillMetrics.map((m) => m.skill),
        datasets: [
          {
            label: 'Skill Accuracy (%)',
            data: skillMetrics.map((m) => m.accuracy),
            backgroundColor: 'rgba(108, 71, 255, 0.2)',
            borderColor: '#6C47FF',
            borderWidth: 2.5,
            pointBackgroundColor: skillMetrics.map((m) => SKILL_COLORS[m.skill]),
            pointRadius: 4,
          },
        ],
      },
      options: {
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 10 } },
            pointLabels: { color: '#172038', font: { size: 12, weight: 'bold' } },
          },
        },
        plugins: { legend: { display: false } },
      },
    }),
    [skillMetrics],
  );

  const handleSaveName = () => {
    if (draftName.trim()) {
      onRename(draftName.trim());
    }
    setEditing(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Profile header card */}
      <div className="arcade-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-[#172038] font-display text-2xl font-extrabold text-white"
              style={{ backgroundColor: profile.avatarColor }}
            >
              {profile.avatarInitials}
            </div>
            <div>
              {editing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={28}
                    aria-label="Edit nickname"
                    className="rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3 py-1.5 font-display text-lg font-bold text-[#172038]"
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="arcade-btn rounded-xl bg-emerald-500 p-2 text-white cursor-pointer"
                    aria-label="Save nickname"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display text-2xl font-extrabold text-[#172038] sm:text-3xl">
                    {profile.nickname}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(profile.nickname);
                      setEditing(true);
                    }}
                    className="rounded-lg p-1.5 text-[#52607D] hover:bg-slate-100 hover:text-[#172038] cursor-pointer"
                    aria-label="Edit nickname"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              )}
              <p className="mt-1 text-sm text-[#52607D]">
                {selectedTopic
                  ? `${selectedTopic.title} · ${selectedTopic.levelLabel} · Level ${levelInfo.level}`
                  : `${profile.gradeLabel} · Level ${levelInfo.level} · Guest profile (saved locally)`}
              </p>
              <div className="mt-3 max-w-xs">
                <div className="mb-1 flex justify-between text-xs font-semibold text-[#52607D] tabular-nums">
                  <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP</span>
                  <span>{levelInfo.progressPct}% to Lv.{levelInfo.level + 1}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#172038] bg-slate-100">
                  <div
                    className="h-full bg-[#6C47FF] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.03, levelInfo.progressPct / 100)})` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onPlayGame(continueGameId)}
              className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-[#FACC15] px-6 py-3 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Continue Learning</span>
            </button>
            {onOpenTopics && (
              <button
                type="button"
                onClick={onOpenTopics}
                className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#172038] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 text-[#6C47FF]" />
                <span>{selectedTopic ? 'Change Topic' : 'Choose Topic'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-[#172038] cursor-pointer whitespace-nowrap"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Full Progress</span>
            </button>
            <button
              type="button"
              onClick={onOpenCoach}
              className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-purple-50 px-5 py-3 text-sm font-bold text-[#6C47FF] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" />
              <span>AI Coach</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Total XP', value: profile.xp.toLocaleString(), icon: Sparkles, color: 'text-[#6C47FF]' },
          { label: 'Coins', value: profile.coins.toLocaleString(), icon: Coins, color: 'text-amber-600' },
          { label: 'Games Played', value: stats.gamesPlayed, icon: Play, color: 'text-blue-600' },
          { label: 'Accuracy', value: stats.gamesPlayed > 0 ? `${stats.accuracy}%` : '—', icon: Target, color: 'text-emerald-700' },
          { label: 'Daily Streak', value: `${profile.streakDays}d`, icon: Flame, color: 'text-orange-600' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="arcade-card rounded-2xl px-4 py-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#52607D]">
                <span>{kpi.label}</span>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
              <div className="mt-1.5 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="mt-7 grid gap-6 lg:grid-cols-12">
        {/* Daily Challenges + Skill Insights */}
        <div className="space-y-6 lg:col-span-7">
          <div className="arcade-card rounded-3xl p-6">
            <h2 className="font-display text-xl font-extrabold text-[#172038]">
              Daily Learning Challenges
            </h2>
            <p className="mt-1 text-xs text-[#52607D]">
              Complete goals today to earn automatic bonus XP and coins.
            </p>
            <div className="mt-4 space-y-4">
              {DAILY_CHALLENGES.map((ch) => {
                const prog = ch.progress(todaySessions);
                const done = prog >= ch.target;
                return (
                  <div key={ch.id} className="border-b border-slate-200 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-[#172038]">
                          {ch.title}{' '}
                          <span className="text-xs font-semibold text-emerald-700">
                            {done ? '· Completed' : ''}
                          </span>
                        </div>
                        <div className="text-xs text-[#52607D]">{ch.description}</div>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#6C47FF] whitespace-nowrap">
                        +{ch.rewardXp} XP · +{ch.rewardCoins}c
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#172038] bg-slate-100">
                      <div
                        className={`h-full transition-transform duration-300 origin-left ${
                          done ? 'bg-emerald-500' : 'bg-[#FACC15]'
                        }`}
                        style={{ transform: `scaleX(${Math.min(1, prog / ch.target)})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="arcade-card rounded-3xl p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[#172038]">
                Recommended Next Games
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="text-xs font-bold text-[#6C47FF] hover:underline cursor-pointer"
              >
                Browse all
              </button>
            </div>
            <div className="mt-4 divide-y divide-slate-200">
              {recommendedGames.map((g) => (
                <div key={g.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="font-display text-base font-extrabold text-[#172038]">
                      {g.title}
                    </div>
                    <div className="text-xs text-[#52607D]">
                      {g.skill} · {g.estimatedMinutes} min
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayGame(g.id)}
                    className="arcade-btn rounded-xl px-4 py-2 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: g.accentSolid }}
                  >
                    Play
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-200 pt-4">
              <div className="text-xs font-bold text-[#172038]">Personalized Focus Tips</div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#52607D]">
                {recs.slice(0, 3).map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Radar Chart + Strong/Weak Skills */}
        <div className="space-y-6 lg:col-span-5">
          <div className="arcade-card rounded-3xl p-6">
            <h2 className="font-display text-xl font-extrabold text-[#172038]">Skill Profile</h2>
            <p className="mt-1 text-xs text-[#52607D]">
              {sessions.length === 0
                ? 'Play games to populate your accuracy radar.'
                : 'Based on recorded accuracy across your browser sessions.'}
            </p>
            <div className="mt-4">
              <AnalyticsChart config={radarConfig} height={250} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-xs">
              <div>
                <div className="font-bold text-emerald-700">Strong Skills</div>
                <div className="mt-1 text-[#52607D]">
                  {strongSkills.length > 0 ? strongSkills.map((s) => s.skill).join(', ') : 'Play more to reveal'}
                </div>
              </div>
              <div>
                <div className="font-bold text-rose-700">Needs Practice</div>
                <div className="mt-1 text-[#52607D]">
                  {weakSkills.length > 0 ? weakSkills.map((s) => s.skill).join(', ') : 'None flagged yet'}
                </div>
              </div>
            </div>
          </div>

          <div className="arcade-card rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold text-[#172038]">Recently Played</h2>
              <button
                type="button"
                onClick={() => onNavigate('leaderboard')}
                className="text-xs font-bold text-[#6C47FF] hover:underline cursor-pointer"
              >
                Leaderboard
              </button>
            </div>
            {recentGames.length === 0 ? (
              <p className="mt-3 text-sm text-[#52607D]">
                No sessions yet. Jump into any game to see your history here.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-200 text-sm">
                {recentGames.map((s) => (
                  <div key={s.sessionId} className="flex items-center justify-between gap-2 py-2.5">
                    <div>
                      <div className="font-bold text-[#172038]">{GAME_BY_ID[s.gameId].title}</div>
                      <div className="text-xs text-[#52607D]">
                        {s.topicTitle ? `${s.topicTitle} · ` : ''}
                        <span className="capitalize">{s.difficulty}</span> · {s.accuracy}% accuracy
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#172038] tabular-nums">
                      {s.score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievements Shelf */}
      <div className="arcade-card mt-7 rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <h2 className="font-display text-xl font-extrabold text-[#172038]">
              Badges & Achievements
            </h2>
          </div>
          <span className="font-mono text-xs font-bold text-[#52607D] tabular-nums">
            {profile.unlockedBadges.length} / {BADGE_DEFS.length} Unlocked
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BADGE_DEFS.map((b) => {
            const unlocked = profile.unlockedBadges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-2xl border-2 p-4 ${
                  unlocked
                    ? 'border-[#172038] bg-amber-50'
                    : 'border-dashed border-slate-300 bg-slate-50 opacity-65'
                }`}
              >
                <div
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#172038] font-mono text-xs font-extrabold text-white"
                  style={{ backgroundColor: unlocked ? b.accent : '#94A3B8' }}
                >
                  {b.symbol}
                </div>
                <div className="mt-2.5 text-sm font-extrabold text-[#172038]">{b.title}</div>
                <div className="mt-1 text-xs text-[#52607D]">{b.description}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
