import { useMemo, useState } from 'react';
import { Info, Loader2, Sparkles } from 'lucide-react';
import type { ChartConfiguration } from 'chart.js';
import { GAME_BY_ID } from '../lib/catalog';
import {
  buildDailyActivity,
  computeOverallStats,
  computeSkillMetrics,
  filterSessionsByRange,
  generateRecommendations,
  predictNextPerformance,
} from '../lib/analytics';
import { GameSession, PlayerProfile } from '../lib/types';
import AnalyticsChart from '../components/AnalyticsChart';

interface ProgressPageProps {
  profile: PlayerProfile;
  sessions: GameSession[];
}

interface AiAnalysis {
  headline: string;
  strengths: string;
  focusArea: string;
  actionSteps: string[];
}

export default function ProgressPage({ profile, sessions }: ProgressPageProps) {
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPlan, setAiPlan] = useState<AiAnalysis | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const filtered = useMemo(() => filterSessionsByRange(sessions, range), [sessions, range]);
  const overall = useMemo(() => computeOverallStats(filtered), [filtered]);
  const skillMetrics = useMemo(() => computeSkillMetrics(filtered), [filtered]);
  const prediction = useMemo(() => predictNextPerformance(filtered), [filtered]);
  const recs = useMemo(() => generateRecommendations(skillMetrics), [skillMetrics]);
  const activity = useMemo(() => buildDailyActivity(filtered, range === '30d' ? 14 : 7), [filtered, range]);

  const trendConfig = useMemo<ChartConfiguration>(() => {
    const chrono = [...filtered].sort((a, b) => a.timestamp - b.timestamp).slice(-12);
    return {
      type: 'line',
      data: {
        labels: chrono.map((_, i) => `#${i + 1}`),
        datasets: [
          {
            label: 'Accuracy (%)',
            data: chrono.map((s) => s.accuracy),
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#10B981',
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: { y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } } },
      },
    };
  }, [filtered]);

  const activityConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'bar',
      data: {
        labels: activity.labels,
        datasets: [
          {
            label: 'Games Played',
            data: activity.counts,
            backgroundColor: '#6C47FF',
            borderColor: '#172038',
            borderWidth: 2,
            borderRadius: 6,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
      },
    }),
    [activity],
  );

  const generateAiPlan = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/coach/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analytics: {
            player: profile.nickname,
            xp: profile.xp,
            range,
            overall,
            skills: skillMetrics.map((m) => ({
              skill: m.skill,
              games: m.gamesPlayed,
              accuracy: m.accuracy,
              avgResponseSec: m.avgResponseSec,
              trendDelta: m.trendDelta,
            })),
            baselineEstimate: prediction.predictedScore,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || 'Could not generate AI coaching plan.');
      } else {
        setAiPlan(data.analysis);
      }
    } catch {
      setAiError('Unable to reach the coaching service.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            Student Progress & Analytics
          </h1>
          <p className="mt-1.5 text-sm text-[#52607D]">
            Track accuracy, response pace, daily consistency, and personalized growth targets for{' '}
            <strong>{profile.nickname}</strong>.
          </p>
        </div>

        <div className="inline-flex rounded-xl border-2 border-[#172038] bg-white p-1 self-start">
          {(
            [
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                range === tab.id ? 'bg-[#172038] text-white' : 'text-[#52607D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {[
          { label: 'Sessions Played', value: overall.gamesPlayed },
          { label: 'Overall Accuracy', value: overall.gamesPlayed > 0 ? `${overall.accuracy}%` : '—' },
          { label: 'Avg Response Pace', value: overall.gamesPlayed > 0 ? `${overall.avgResponseSec}s` : '—' },
          { label: 'Levels Completed', value: overall.levelsCompleted },
        ].map((k) => (
          <div key={k.label} className="arcade-card rounded-2xl px-4 py-4">
            <div className="text-xs font-medium text-[#52607D]">{k.label}</div>
            <div className="mt-1 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="arcade-card rounded-3xl p-6">
          <h2 className="font-display text-xl font-extrabold text-[#172038]">
            Accuracy Trend Across Attempts
          </h2>
          <p className="mt-1 text-xs text-[#52607D]">
            Accuracy (%) for your most recent rounds in this range.
          </p>
          <div className="mt-4">
            {filtered.length === 0 ? (
              <div className="flex h-[220px] items-center justify-center text-sm text-[#52607D]">
                Play a game to see your accuracy trend line.
              </div>
            ) : (
              <AnalyticsChart config={trendConfig} height={220} />
            )}
          </div>
        </div>

        <div className="arcade-card rounded-3xl p-6">
          <h2 className="font-display text-xl font-extrabold text-[#172038]">Daily Activity</h2>
          <p className="mt-1 text-xs text-[#52607D]">Number of completed game rounds per day.</p>
          <div className="mt-4">
            <AnalyticsChart config={activityConfig} height={220} />
          </div>
        </div>
      </div>

      {/* Baseline Prediction + AI Study Plan */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="arcade-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#172038]">
                Performance Projection
              </h2>
              <p className="text-xs text-[#52607D]">
                Confidence: <strong>{prediction.confidenceLabel}</strong>
              </p>
            </div>
            <div className="font-mono text-2xl font-extrabold text-[#6C47FF] tabular-nums">
              {prediction.predictedScore !== null ? `${prediction.predictedScore} pts` : '—'}
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#52607D]">{prediction.summary}</p>

          {prediction.factors.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs">
              {prediction.factors.map((f) => (
                <div key={f.label} className="flex items-center justify-between">
                  <span className="text-[#52607D]">
                    {f.label} · {f.weightPct}% weight
                  </span>
                  <span className="font-mono font-bold text-[#172038] tabular-nums">{f.value}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{prediction.disclaimer}</span>
          </div>
        </div>

        <div className="arcade-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#172038]">
                Recommendations & AI Plan
              </h2>
              <p className="text-xs text-[#52607D]">
                Rule-based tips plus optional AI-generated coaching narrative.
              </p>
            </div>
            <button
              type="button"
              disabled={aiLoading || filtered.length === 0}
              onClick={generateAiPlan}
              className="arcade-btn inline-flex items-center gap-1.5 rounded-xl bg-[#6C47FF] px-3.5 py-2 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
            >
              {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{aiLoading ? 'Analyzing…' : 'AI Study Plan'}</span>
            </button>
          </div>

          {aiError && <p className="mt-3 text-xs font-semibold text-rose-600">{aiError}</p>}

          {aiPlan ? (
            <div className="mt-4 space-y-2.5 rounded-2xl border-2 border-[#172038] bg-purple-50 p-4 text-sm text-[#172038]">
              <div className="font-display text-base font-extrabold">{aiPlan.headline}</div>
              <p className="text-xs"><strong>Strengths:</strong> {aiPlan.strengths}</p>
              <p className="text-xs"><strong>Focus next:</strong> {aiPlan.focusArea}</p>
              <ul className="space-y-1 text-xs">
                {aiPlan.actionSteps.map((step, i) => (
                  <li key={i}>• {step}</li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="mt-4 space-y-2 text-sm text-[#52607D]">
              {recs.map((r, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-xs font-bold text-[#6C47FF]">0{i + 1}.</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Game-by-game score history table */}
      <div className="arcade-card mt-6 rounded-3xl p-6">
        <h2 className="font-display text-xl font-extrabold text-[#172038]">
          Game-by-Game Score History
        </h2>
        {filtered.length === 0 ? (
          <p className="mt-3 text-sm text-[#52607D]">
            No gameplay sessions recorded in this timeframe yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#172038] text-xs text-[#52607D]">
                  <th className="py-2.5 pr-3 font-bold">Game</th>
                  <th className="px-2 py-2.5 font-bold">Difficulty</th>
                  <th className="px-2 py-2.5 text-right font-bold">Score</th>
                  <th className="px-2 py-2.5 text-right font-bold">Accuracy</th>
                  <th className="px-2 py-2.5 text-right font-bold">Avg Pace</th>
                  <th className="px-2 py-2.5 text-right font-bold">XP</th>
                  <th className="py-2.5 pl-3 text-right font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.slice(0, 20).map((s) => (
                  <tr key={s.sessionId}>
                    <td className="py-3 pr-3 font-bold text-[#172038]">
                      <div>{GAME_BY_ID[s.gameId].title}</div>
                      {s.topicTitle && (
                        <div className="text-xs font-medium text-[#52607D]">
                          {s.topicTitle}
                          {s.levelLabel ? ` · ${s.levelLabel}` : ''}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-3 capitalize text-[#52607D]">{s.difficulty}</td>
                    <td className="px-2 py-3 text-right font-mono font-bold tabular-nums">{s.score}</td>
                    <td className="px-2 py-3 text-right font-mono font-bold text-emerald-700 tabular-nums">
                      {s.accuracy}%
                    </td>
                    <td className="px-2 py-3 text-right font-mono text-[#52607D] tabular-nums">
                      {(s.avgResponseMs / 1000).toFixed(1)}s
                    </td>
                    <td className="px-2 py-3 text-right font-mono text-[#6C47FF] tabular-nums">
                      +{s.xpEarned}
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-[#52607D] whitespace-nowrap">
                      {new Date(s.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
