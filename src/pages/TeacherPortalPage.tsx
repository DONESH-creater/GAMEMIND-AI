import { useMemo, useState } from 'react';
import { AlertTriangle, Download, Info, Search, Users } from 'lucide-react';
import type { ChartConfiguration } from 'chart.js';
import { SKILL_COLORS, SKILL_DOMAINS } from '../lib/catalog';
import { buildTeacherCohort, exportCohortToCsv } from '../lib/analytics';
import { GameSession, PlayerProfile } from '../lib/types';
import AnalyticsChart from '../components/AnalyticsChart';

interface TeacherPortalPageProps {
  profiles: PlayerProfile[];
  sessions: GameSession[];
}

export default function TeacherPortalPage({ profiles, sessions }: TeacherPortalPageProps) {
  const [includeDemo, setIncludeDemo] = useState(true);
  const [search, setSearch] = useState('');
  const [filterFlag, setFilterFlag] = useState<'all' | 'support' | 'on-track'>('all');
  const [selectedId, setSelectedId] = useState<string>('');

  const cohort = useMemo(
    () => buildTeacherCohort(profiles, sessions, includeDemo),
    [profiles, sessions, includeDemo],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cohort.filter((st) => {
      if (filterFlag === 'support' && !st.supportNeeded) return false;
      if (filterFlag === 'on-track' && st.supportNeeded) return false;
      if (q && !`${st.nickname} ${st.gradeLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cohort, search, filterFlag]);

  const selected = useMemo(() => {
    if (selectedId) {
      const hit = filtered.find((s) => s.id === selectedId) || cohort.find((s) => s.id === selectedId);
      if (hit) return hit;
    }
    return filtered[0] || cohort[0] || null;
  }, [selectedId, filtered, cohort]);

  const cohortSummary = useMemo(() => {
    if (cohort.length === 0) {
      return { totalLearners: 0, totalGames: 0, avgScore: 0, avgAccuracy: 0, supportCount: 0 };
    }
    const totalGames = cohort.reduce((a, s) => a + s.gamesPlayed, 0);
    const avgScore = Math.round(cohort.reduce((a, s) => a + s.avgScore, 0) / cohort.length);
    const avgAccuracy = Math.round(cohort.reduce((a, s) => a + s.accuracy, 0) / cohort.length);
    const supportCount = cohort.filter((s) => s.supportNeeded).length;
    return {
      totalLearners: cohort.length,
      totalGames,
      avgScore,
      avgAccuracy,
      supportCount,
    };
  }, [cohort]);

  const skillChartConfig = useMemo<ChartConfiguration>(() => {
    const avgBySkill = SKILL_DOMAINS.map((sk) => {
      if (cohort.length === 0) return 0;
      return Math.round(
        cohort.reduce((acc, st) => acc + (st.skillAccuracy[sk] ?? 0), 0) / cohort.length,
      );
    });
    return {
      type: 'bar',
      data: {
        labels: SKILL_DOMAINS,
        datasets: [
          {
            label: 'Cohort Avg Accuracy (%)',
            data: avgBySkill,
            backgroundColor: SKILL_DOMAINS.map((sk) => SKILL_COLORS[sk]),
            borderColor: '#172038',
            borderWidth: 2,
            borderRadius: 8,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
        },
      },
    };
  }, [cohort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            Teacher Analytics Portal
          </h1>
          <p className="mt-1.5 text-sm text-[#52607D]">
            Monitor learner accuracy, flag support needs, review transparent baseline score
            estimates, and export CSV reports.
          </p>
        </div>

        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={() => exportCohortToCsv(filtered)}
          className="arcade-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-5 py-3 text-sm font-extrabold text-white cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Honest data source notice */}
      <div className="mt-5 flex flex-col gap-3 rounded-2xl border-2 border-[#172038] bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#172038]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Data transparency:</strong> Classroom rows marked{' '}
            <strong>Demo Sample</strong> are realistic sample data for exploring teacher workflows.
            Predicted scores use a statistical baseline estimate, not a trained ML model.
          </span>
        </div>
        <div className="inline-flex rounded-xl border-2 border-[#172038] bg-white p-1 shrink-0">
          <button
            type="button"
            onClick={() => setIncludeDemo(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              includeDemo ? 'bg-[#172038] text-white' : 'text-[#52607D]'
            }`}
          >
            Demo + Local
          </button>
          <button
            type="button"
            onClick={() => setIncludeDemo(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
              !includeDemo ? 'bg-[#172038] text-white' : 'text-[#52607D]'
            }`}
          >
            Local Only
          </button>
        </div>
      </div>

      {/* Cohort KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Learners', value: cohortSummary.totalLearners },
          { label: 'Total Sessions', value: cohortSummary.totalGames },
          { label: 'Avg Score', value: cohortSummary.avgScore },
          { label: 'Avg Accuracy', value: `${cohortSummary.avgAccuracy}%` },
          { label: 'Needs Support', value: cohortSummary.supportCount, warn: cohortSummary.supportCount > 0 },
        ].map((k) => (
          <div key={k.label} className="arcade-card rounded-2xl px-4 py-4">
            <div className="text-xs font-medium text-[#52607D]">{k.label}</div>
            <div
              className={`mt-1 font-mono text-2xl font-extrabold tabular-nums ${
                k.warn ? 'text-rose-600' : 'text-[#172038]'
              }`}
            >
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Cohort Chart */}
      <div className="arcade-card mt-6 rounded-3xl p-6">
        <h2 className="font-display text-xl font-extrabold text-[#172038]">
          Skill-Wise Cohort Accuracy
        </h2>
        <p className="mt-1 text-xs text-[#52607D]">
          Average accuracy percentage across all currently included learners by game domain.
        </p>
        <div className="mt-4">
          <AnalyticsChart config={skillChartConfig} height={240} />
        </div>
      </div>

      {/* Student Roster + Selected Inspector */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="arcade-card rounded-3xl p-5 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-extrabold text-[#172038]">
              Student Performance Overview
            </h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52607D]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter name…"
                  aria-label="Filter students"
                  className="w-36 rounded-xl border-2 border-[#172038] bg-[#F4F7FF] py-1.5 pl-8 pr-2.5 text-xs font-medium text-[#172038] sm:w-44"
                />
              </div>
              <select
                value={filterFlag}
                onChange={(e) => setFilterFlag(e.target.value as typeof filterFlag)}
                aria-label="Filter by support status"
                className="rounded-xl border-2 border-[#172038] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#172038]"
              >
                <option value="all">All</option>
                <option value="support">Needs Support</option>
                <option value="on-track">On Track</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#52607D]">
              <Users className="mx-auto mb-2 h-8 w-8 opacity-40" />
              No recorded learners match this filter. Play a game or switch back to Demo + Local.
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#172038] text-xs text-[#52607D]">
                    <th className="py-2.5 pr-3 font-bold">Learner</th>
                    <th className="px-2 py-2.5 font-bold">Source</th>
                    <th className="px-2 py-2.5 text-right font-bold">Games</th>
                    <th className="px-2 py-2.5 text-right font-bold">Accuracy</th>
                    <th className="px-2 py-2.5 text-right font-bold">Est. Next</th>
                    <th className="py-2.5 pl-3 text-right font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.map((st) => {
                    const active = selected?.id === st.id;
                    return (
                      <tr
                        key={st.id}
                        onClick={() => setSelectedId(st.id)}
                        className={`cursor-pointer transition-colors ${
                          active ? 'bg-purple-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 pr-3 font-bold text-[#172038]">
                          {st.nickname}
                          <div className="text-[11px] font-normal text-[#52607D]">
                            {st.gradeLabel}
                          </div>
                        </td>
                        <td className="px-2 py-3 text-xs text-[#52607D]">
                          {st.isDemoData ? 'Demo Sample' : 'Local'}
                        </td>
                        <td className="px-2 py-3 text-right font-mono tabular-nums">
                          {st.gamesPlayed}
                        </td>
                        <td className="px-2 py-3 text-right font-mono font-bold tabular-nums">
                          {st.accuracy}%
                        </td>
                        <td className="px-2 py-3 text-right font-mono font-bold text-[#6C47FF] tabular-nums">
                          {st.prediction.predictedScore ?? '—'}
                        </td>
                        <td className="py-3 pl-3 text-right text-xs font-bold whitespace-nowrap">
                          {st.supportNeeded ? (
                            <span className="inline-flex items-center gap-1 text-rose-700">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Support
                            </span>
                          ) : (
                            <span className="text-emerald-700">On Track</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Student Detail */}
        <div className="arcade-card rounded-3xl p-6 lg:col-span-5">
          {selected ? (
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#172038] text-sm font-extrabold text-white"
                  style={{ backgroundColor: selected.avatarColor }}
                >
                  {selected.avatarInitials}
                </div>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#172038]">
                    {selected.nickname}
                  </h3>
                  <p className="text-xs text-[#52607D]">
                    {selected.gradeLabel} · {selected.isDemoData ? 'Demo Sample Data' : 'Real Local Profile'}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-slate-300 bg-[#F4F7FF] p-2.5">
                  <div className="text-[11px] text-[#52607D]">Accuracy</div>
                  <div className="font-mono text-lg font-extrabold tabular-nums">
                    {selected.accuracy}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-300 bg-[#F4F7FF] p-2.5">
                  <div className="text-[11px] text-[#52607D]">Avg Pace</div>
                  <div className="font-mono text-lg font-extrabold tabular-nums">
                    {selected.avgResponseSec}s
                  </div>
                </div>
                <div className="rounded-xl border border-slate-300 bg-[#F4F7FF] p-2.5">
                  <div className="text-[11px] text-[#52607D]">Est. Next</div>
                  <div className="font-mono text-lg font-extrabold text-[#6C47FF] tabular-nums">
                    {selected.prediction.predictedScore ?? '—'}
                  </div>
                </div>
              </div>

              {/* Support Note */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-[#172038]">
                <strong>Flag status:</strong> {selected.supportReason}
              </div>

              {/* Prediction breakdown */}
              <div className="mt-5">
                <div className="text-xs font-bold text-[#172038]">
                  Baseline Prediction Breakdown · {selected.prediction.confidenceLabel}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#52607D]">
                  {selected.prediction.summary}
                </p>
                {selected.prediction.factors.length > 0 && (
                  <div className="mt-3 space-y-2 text-xs">
                    {selected.prediction.factors.map((f) => (
                      <div key={f.label} className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                        <span className="text-[#52607D]">
                          {f.label} ({f.weightPct}%)
                        </span>
                        <span
                          className={`font-mono font-bold tabular-nums ${
                            f.impact === 'positive'
                              ? 'text-emerald-700'
                              : f.impact === 'negative'
                                ? 'text-rose-700'
                                : 'text-[#172038]'
                          }`}
                        >
                          {f.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-2.5 text-[11px] italic text-[#52607D]">
                  {selected.prediction.disclaimer}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <div className="text-xs font-bold text-[#172038]">Teacher Recommendations</div>
                <ul className="mt-2 space-y-1.5 text-xs text-[#52607D]">
                  {selected.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#52607D]">Select a learner row to inspect details.</p>
          )}
        </div>
      </div>
    </div>
  );
}
