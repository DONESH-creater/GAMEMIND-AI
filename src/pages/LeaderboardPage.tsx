import { useMemo, useState } from 'react';
import { Info, Search, Trophy } from 'lucide-react';
import { levelFromXp } from '../lib/catalog';
import { computeOverallStats } from '../lib/analytics';
import { DEMO_CLASSROOM_SEEDS } from '../lib/storage';
import { GameSession, PlayerProfile } from '../lib/types';

interface LeaderboardPageProps {
  profiles: PlayerProfile[];
  activeProfileId: string;
  sessions: GameSession[];
}

interface RankRow {
  id: string;
  name: string;
  initials: string;
  color: string;
  gradeLabel: string;
  xp: number;
  level: number;
  bestScore: number;
  accuracy: number;
  weeklyXp: number;
  isCurrent: boolean;
  isDemo: boolean;
}

export default function LeaderboardPage({
  profiles,
  activeProfileId,
  sessions,
}: LeaderboardPageProps) {
  const [tab, setTab] = useState<'xp' | 'best' | 'accuracy' | 'weekly'>('xp');
  const [includeDemo, setIncludeDemo] = useState(true);
  const [search, setSearch] = useState('');

  const rows = useMemo<RankRow[]>(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const localRows: RankRow[] = profiles.map((p) => {
      const pSessions = sessions.filter((s) => s.profileId === p.id);
      const stats = computeOverallStats(pSessions);
      const weeklyXp = pSessions
        .filter((s) => s.timestamp >= weekAgo)
        .reduce((a, s) => a + s.xpEarned, 0);
      return {
        id: p.id,
        name: p.nickname,
        initials: p.avatarInitials,
        color: p.avatarColor,
        gradeLabel: p.gradeLabel,
        xp: p.xp,
        level: levelFromXp(p.xp).level,
        bestScore: stats.bestScore,
        accuracy: stats.accuracy,
        weeklyXp,
        isCurrent: p.id === activeProfileId,
        isDemo: false,
      };
    });

    const demoRows: RankRow[] = includeDemo
      ? DEMO_CLASSROOM_SEEDS.map((d) => {
          const vals = Object.values(d.skillAccuracy);
          return {
            id: d.id,
            name: d.nickname,
            initials: d.avatarInitials,
            color: d.avatarColor,
            gradeLabel: d.gradeLabel,
            xp: d.xp,
            level: levelFromXp(d.xp).level,
            bestScore: Math.max(...d.recentScores),
            accuracy: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
            weeklyXp: Math.round(d.xp * 0.28),
            isCurrent: false,
            isDemo: true,
          };
        })
      : [];

    const q = search.trim().toLowerCase();
    const combined = [...localRows, ...demoRows].filter(
      (r) => !q || `${r.name} ${r.gradeLabel}`.toLowerCase().includes(q),
    );

    return combined.sort((a, b) => {
      if (tab === 'best') return b.bestScore - a.bestScore;
      if (tab === 'accuracy') return b.accuracy - a.accuracy;
      if (tab === 'weekly') return b.weeklyXp - a.weeklyXp;
      return b.xp - a.xp;
    });
  }, [profiles, activeProfileId, sessions, includeDemo, search, tab]);

  const metricLabel =
    tab === 'best' ? 'Best Score' : tab === 'accuracy' ? 'Accuracy' : tab === 'weekly' ? 'Weekly XP' : 'Total XP';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            Leaderboard
          </h1>
          <p className="mt-1.5 text-sm text-[#52607D]">
            Compare local browser profiles across total XP, high scores, accuracy, and weekly
            activity.
          </p>
        </div>

        <div className="inline-flex rounded-xl border-2 border-[#172038] bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setIncludeDemo(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              includeDemo ? 'bg-[#172038] text-white' : 'text-[#52607D]'
            }`}
          >
            With Sample Rivals
          </button>
          <button
            type="button"
            onClick={() => setIncludeDemo(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              !includeDemo ? 'bg-[#172038] text-white' : 'text-[#52607D]'
            }`}
          >
            This Browser Only
          </button>
        </div>
      </div>

      {/* Local-only disclosure */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-[#172038] bg-cyan-50 p-4 text-xs leading-relaxed text-[#172038]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-800" />
        <span>
          <strong>Browser-local rankings:</strong> Scores shown here are stored strictly inside
          this browser (LocalStorage) and are not shared online across users or devices. Sample
          rivals are labeled clearly as demo entries.
        </span>
      </div>

      {/* Tabs + search */}
      <div className="arcade-card mt-6 rounded-3xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'xp', label: 'Total XP' },
                { id: 'best', label: 'Highest Score' },
                { id: 'accuracy', label: 'Accuracy' },
                { id: 'weekly', label: 'Weekly Challenge' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-xl border-2 border-[#172038] px-3.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                  tab === t.id ? 'bg-[#6C47FF] text-white' : 'bg-white text-[#172038] hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52607D]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player…"
              aria-label="Search leaderboard"
              className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] py-2 pl-8 pr-3 text-xs font-medium text-[#172038] sm:w-48"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[#172038] text-xs text-[#52607D]">
                <th className="py-2.5 pr-3 font-bold">Rank</th>
                <th className="px-2 py-2.5 font-bold">Player</th>
                <th className="px-2 py-2.5 font-bold">Origin</th>
                <th className="px-2 py-2.5 text-right font-bold">Level</th>
                <th className="py-2.5 pl-3 text-right font-bold">{metricLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((r, i) => {
                const value =
                  tab === 'best'
                    ? `${r.bestScore.toLocaleString()} pts`
                    : tab === 'accuracy'
                      ? `${r.accuracy}%`
                      : tab === 'weekly'
                        ? `${r.weeklyXp.toLocaleString()} XP`
                        : `${r.xp.toLocaleString()} XP`;
                return (
                  <tr
                    key={r.id}
                    className={r.isCurrent ? 'bg-amber-50' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 pr-3 font-mono text-sm font-extrabold tabular-nums">
                      {i === 0 ? (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Trophy className="h-4 w-4" /> #1
                        </span>
                      ) : (
                        `#${i + 1}`
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#172038] text-xs font-extrabold text-white"
                          style={{ backgroundColor: r.color }}
                        >
                          {r.initials}
                        </span>
                        <div>
                          <div className="font-bold text-[#172038]">
                            {r.name}{' '}
                            {r.isCurrent && (
                              <span className="text-xs font-semibold text-[#6C47FF]">(You)</span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#52607D]">{r.gradeLabel}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-xs text-[#52607D]">
                      {r.isDemo ? 'Demo Sample' : 'Local Profile'}
                    </td>
                    <td className="px-2 py-3 text-right font-mono text-sm font-bold tabular-nums">
                      Lv.{r.level}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-sm font-extrabold text-[#6C47FF] tabular-nums whitespace-nowrap">
                      {value}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
