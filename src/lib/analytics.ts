import { GAME_CATALOG, SKILL_DOMAINS, levelFromXp } from './catalog';
import { DEMO_CLASSROOM_SEEDS } from './storage';
import {
  GameSession,
  PlayerProfile,
  PredictionFactor,
  PredictionResult,
  SkillDomain,
  SkillMetric,
  TeacherCohortStudent,
} from './types';

export function computeOverallStats(sessions: GameSession[]) {
  if (sessions.length === 0) {
    return {
      gamesPlayed: 0,
      totalScore: 0,
      avgScore: 0,
      bestScore: 0,
      totalCorrect: 0,
      totalIncorrect: 0,
      totalAnswered: 0,
      accuracy: 0,
      avgResponseSec: 0,
      totalDurationMin: 0,
      completionRate: 0,
      levelsCompleted: 0,
    };
  }
  const totalScore = sessions.reduce((acc, s) => acc + s.score, 0);
  const bestScore = Math.max(...sessions.map((s) => s.score));
  const totalCorrect = sessions.reduce((acc, s) => acc + s.correct, 0);
  const totalIncorrect = sessions.reduce((acc, s) => acc + s.incorrect, 0);
  const totalAnswered = totalCorrect + totalIncorrect;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const avgResponseMs =
    sessions.reduce((acc, s) => acc + (s.avgResponseMs || 0), 0) / sessions.length;
  const totalDurationSec = sessions.reduce((acc, s) => acc + s.durationSec, 0);
  const completedCount = sessions.filter((s) => s.outcome !== 'stopped').length;
  const levelsCompleted = sessions.reduce((acc, s) => acc + s.completedLevel, 0);

  return {
    gamesPlayed: sessions.length,
    totalScore,
    avgScore: Math.round(totalScore / sessions.length),
    bestScore,
    totalCorrect,
    totalIncorrect,
    totalAnswered,
    accuracy,
    avgResponseSec: Number((avgResponseMs / 1000).toFixed(1)),
    totalDurationMin: Math.max(1, Math.round(totalDurationSec / 60)),
    completionRate: Math.round((completedCount / sessions.length) * 100),
    levelsCompleted,
  };
}

export function computeSkillMetrics(sessions: GameSession[]): SkillMetric[] {
  return GAME_CATALOG.map((game) => {
    const skillSessions = sessions
      .filter((s) => s.gameId === game.id)
      .sort((a, b) => a.timestamp - b.timestamp);

    if (skillSessions.length === 0) {
      return {
        skill: game.skill,
        gameId: game.id,
        gamesPlayed: 0,
        correct: 0,
        total: 0,
        accuracy: 0,
        avgScore: 0,
        bestScore: 0,
        avgResponseSec: 0,
        trendDelta: 0,
        status: 'unplayed',
      };
    }

    const correct = skillSessions.reduce((a, s) => a + s.correct, 0);
    const total = skillSessions.reduce((a, s) => a + s.correct + s.incorrect, 0);
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const avgScore = Math.round(
      skillSessions.reduce((a, s) => a + s.score, 0) / skillSessions.length,
    );
    const bestScore = Math.max(...skillSessions.map((s) => s.score));
    const avgResponseSec = Number(
      (
        skillSessions.reduce((a, s) => a + s.avgResponseMs, 0) /
        skillSessions.length /
        1000
      ).toFixed(1),
    );

    let trendDelta = 0;
    if (skillSessions.length >= 2) {
      const mid = Math.floor(skillSessions.length / 2);
      const earlier = skillSessions.slice(0, mid);
      const recent = skillSessions.slice(mid);
      const eAcc = earlier.reduce((a, s) => a + s.accuracy, 0) / earlier.length;
      const rAcc = recent.reduce((a, s) => a + s.accuracy, 0) / recent.length;
      trendDelta = Math.round(rAcc - eAcc);
    }

    const status: SkillMetric['status'] =
      accuracy >= 82 ? 'strong' : accuracy >= 65 ? 'steady' : 'needs-practice';

    return {
      skill: game.skill,
      gameId: game.id,
      gamesPlayed: skillSessions.length,
      correct,
      total,
      accuracy,
      avgScore,
      bestScore,
      avgResponseSec,
      trendDelta,
      status,
    };
  });
}

// Transparent baseline statistical prediction model (NOT a trained clinical ML model)
export function predictNextPerformance(
  sessions: GameSession[],
  fallback?: { accuracy: number; recentScores: number[]; avgResponseSec: number; gamesPlayed: number },
): PredictionResult {
  const disclaimer =
    'Baseline statistical estimate computed from accuracy, score trend, consistency, and response speed. This is not a trained machine-learning model or scientifically validated forecast.';

  const count = sessions.length > 0 ? sessions.length : fallback?.gamesPlayed ?? 0;
  if (count < 2) {
    return {
      predictedScore: null,
      confidence: 'insufficient',
      confidenceLabel: 'Insufficient Data',
      dataPoints: count,
      summary:
        'Play at least 2 completed game sessions so the baseline estimator can compare your accuracy and improvement trend.',
      disclaimer,
      factors: [],
      riskFlag: 'insufficient',
    };
  }

  let accuracy: number;
  let scores: number[];
  let avgRespSec: number;

  if (sessions.length >= 2) {
    const chrono = [...sessions].sort((a, b) => a.timestamp - b.timestamp);
    scores = chrono.map((s) => s.score);
    const totalCorrect = chrono.reduce((a, s) => a + s.correct, 0);
    const totalAnswered = chrono.reduce((a, s) => a + s.correct + s.incorrect, 0);
    accuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;
    avgRespSec = chrono.reduce((a, s) => a + s.avgResponseMs, 0) / chrono.length / 1000;
  } else {
    accuracy = fallback!.accuracy;
    scores = fallback!.recentScores;
    avgRespSec = fallback!.avgResponseSec;
  }

  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const mid = Math.max(1, Math.floor(scores.length / 2));
  const earlyAvg = scores.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
  const recentAvg = scores.slice(mid).reduce((a, b) => a + b, 0) / (scores.length - mid);
  const trendRatio = earlyAvg > 0 ? (recentAvg - earlyAvg) / earlyAvg : 0;
  const trendPts = Math.round(recentAvg - earlyAvg);

  // Variance / consistency
  const variance =
    scores.reduce((acc, sc) => acc + Math.pow(sc - avgScore, 2), 0) / scores.length;
  const stdDev = Math.sqrt(variance);
  const consistencyPct = avgScore > 0 ? Math.max(0, Math.min(100, Math.round((1 - stdDev / (avgScore * 1.1)) * 100))) : 50;

  // Weighted baseline projection: 45% accuracy-scaled score, 25% trend momentum, 15% consistency, 15% speed
  const accuracyBaseline = Math.max(120, Math.round(avgScore * (0.75 + (accuracy / 100) * 0.42)));
  const trendAdjustment = Math.max(-90, Math.min(110, Math.round(avgScore * trendRatio * 0.45)));
  const speedBonus = avgRespSec <= 4.5 ? 28 : avgRespSec <= 6.5 ? 10 : -15;
  const consistencyAdj = consistencyPct >= 75 ? 18 : consistencyPct >= 55 ? 4 : -14;

  const predictedScore = Math.max(
    80,
    Math.round(accuracyBaseline + trendAdjustment + speedBonus + consistencyAdj),
  );

  const confidence: PredictionResult['confidence'] =
    count >= 10 ? 'solid' : count >= 5 ? 'moderate' : 'low';
  const confidenceLabel =
    confidence === 'solid'
      ? 'Moderate–High (10+ sessions)'
      : confidence === 'moderate'
        ? 'Moderate (5–9 sessions)'
        : 'Low (2–4 sessions)';

  const riskFlag: PredictionResult['riskFlag'] =
    accuracy < 62 || trendRatio < -0.1
      ? 'needs-support'
      : accuracy < 75
        ? 'watch'
        : 'on-track';

  const factors: PredictionFactor[] = [
    {
      label: 'Accuracy Baseline',
      impact: accuracy >= 78 ? 'positive' : accuracy >= 62 ? 'neutral' : 'negative',
      value: `${Math.round(accuracy)}%`,
      weightPct: 45,
      note: 'Share of answered questions solved correctly.',
    },
    {
      label: 'Score Trend',
      impact: trendPts > 15 ? 'positive' : trendPts < -15 ? 'negative' : 'neutral',
      value: `${trendPts >= 0 ? '+' : ''}${trendPts} pts`,
      weightPct: 25,
      note: 'Comparison between earlier and more recent rounds.',
    },
    {
      label: 'Consistency',
      impact: consistencyPct >= 72 ? 'positive' : consistencyPct >= 55 ? 'neutral' : 'negative',
      value: `${consistencyPct}%`,
      weightPct: 15,
      note: 'Lower score spread increases forecast stability.',
    },
    {
      label: 'Response Pace',
      impact: avgRespSec <= 5 ? 'positive' : avgRespSec <= 7.5 ? 'neutral' : 'negative',
      value: `${avgRespSec.toFixed(1)}s`,
      weightPct: 15,
      note: 'Average time spent answering each prompt.',
    },
  ];

  const summary =
    riskFlag === 'needs-support'
      ? `Projected next-round score around ${predictedScore} pts. Lower accuracy or slowing pace suggests targeted practice on Easy/Medium levels.`
      : riskFlag === 'watch'
        ? `Projected next-round score around ${predictedScore} pts. Steady progress—consistent practice could lift scores past ${predictedScore + 45} pts.`
        : `Projected next-round score around ${predictedScore} pts. Strong upward consistency—ready to try harder difficulty tiers.`;

  return {
    predictedScore,
    confidence,
    confidenceLabel,
    dataPoints: count,
    summary,
    disclaimer,
    factors,
    riskFlag,
  };
}

export function generateRecommendations(skillMetrics: SkillMetric[]): string[] {
  const recs: string[] = [];
  const played = skillMetrics.filter((m) => m.gamesPlayed > 0);
  const unplayed = skillMetrics.filter((m) => m.gamesPlayed === 0);

  const weak = played
    .filter((m) => m.accuracy < 68)
    .sort((a, b) => a.accuracy - b.accuracy);
  const strong = played
    .filter((m) => m.accuracy >= 85)
    .sort((a, b) => b.accuracy - a.accuracy);

  if (weak.length > 0) {
    recs.push(
      `Practice ${weak[0].skill} on Easy or Medium first — current accuracy is ${weak[0].accuracy}%. Review explanations after each answer.`,
    );
  }
  if (weak.length > 1) {
    recs.push(
      `Schedule a quick 3-minute warm-up in ${weak[1].skill} (${weak[1].accuracy}% accuracy) to lift cross-skill balance.`,
    );
  }
  if (strong.length > 0) {
    recs.push(
      `Challenge yourself on Hard difficulty in ${strong[0].skill} — your ${strong[0].accuracy}% accuracy shows readiness for steeper multipliers.`,
    );
  }
  if (unplayed.length > 0) {
    recs.push(
      `Try ${unplayed[0].skill} next so your learning profile covers more domains (${unplayed.length} game${unplayed.length > 1 ? 's' : ''} still unplayed).`,
    );
  }
  if (recs.length === 0) {
    recs.push('Maintain your momentum with one mixed-skill session each day to keep your streak active.');
  }
  return recs.slice(0, 4);
}

export function buildTeacherCohort(
  profiles: PlayerProfile[],
  sessions: GameSession[],
  includeDemo: boolean,
): TeacherCohortStudent[] {
  const localRecords: TeacherCohortStudent[] = profiles
    .filter((p) => sessions.some((s) => s.profileId === p.id))
    .map((p) => {
      const pSessions = sessions.filter((s) => s.profileId === p.id);
      const overall = computeOverallStats(pSessions);
      const skillMetrics = computeSkillMetrics(pSessions);
      const skillAccuracy = {} as Record<SkillDomain, number>;
      for (const sm of skillMetrics) {
        skillAccuracy[sm.skill] = sm.gamesPlayed > 0 ? sm.accuracy : 0;
      }
      const recentScores = [...pSessions]
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-6)
        .map((s) => s.score);
      const prediction = predictNextPerformance(pSessions);
      const weakest = skillMetrics
        .filter((m) => m.gamesPlayed > 0)
        .sort((a, b) => a.accuracy - b.accuracy)[0];
      const supportNeeded = overall.accuracy < 65 || prediction.riskFlag === 'needs-support';
      const supportReason = supportNeeded
        ? weakest
          ? `${weakest.skill} accuracy is ${weakest.accuracy}% (below 65% threshold).`
          : 'Overall accuracy is below 65%.'
        : 'Progressing steadily';

      return {
        id: p.id,
        nickname: p.nickname,
        gradeLabel: p.gradeLabel,
        avatarColor: p.avatarColor,
        avatarInitials: p.avatarInitials,
        isDemoData: false,
        xp: p.xp,
        level: levelFromXp(p.xp).level,
        gamesPlayed: overall.gamesPlayed,
        avgScore: overall.avgScore,
        accuracy: overall.accuracy,
        avgResponseSec: overall.avgResponseSec,
        streakDays: p.streakDays,
        lastActive: p.lastActiveDate || 'Today',
        skillAccuracy,
        recentScores,
        prediction,
        supportNeeded,
        supportReason,
        recommendations: generateRecommendations(skillMetrics),
      };
    });

  if (!includeDemo) return localRecords;

  const demoRecords: TeacherCohortStudent[] = DEMO_CLASSROOM_SEEDS.map((d) => {
    const skillVals = Object.values(d.skillAccuracy);
    const accuracy = Math.round(skillVals.reduce((a, b) => a + b, 0) / skillVals.length);
    const avgScore = Math.round(
      d.recentScores.reduce((a, b) => a + b, 0) / d.recentScores.length,
    );
    const prediction = predictNextPerformance([], {
      accuracy,
      recentScores: d.recentScores,
      avgResponseSec: d.avgResponseSec,
      gamesPlayed: d.gamesPlayed,
    });
    const weakestEntry = (Object.entries(d.skillAccuracy) as [SkillDomain, number][]).sort(
      (a, b) => a[1] - b[1],
    )[0];
    const supportNeeded = accuracy < 65 || prediction.riskFlag === 'needs-support';
    const supportReason = supportNeeded
      ? `${weakestEntry[0]} accuracy is ${weakestEntry[1]}% with ${d.avgResponseSec}s avg response.`
      : 'Meeting cohort benchmark';
    const strongestEntry = (Object.entries(d.skillAccuracy) as [SkillDomain, number][]).sort(
      (a, b) => b[1] - a[1],
    )[0];

    return {
      id: d.id,
      nickname: d.nickname,
      gradeLabel: d.gradeLabel,
      avatarColor: d.avatarColor,
      avatarInitials: d.avatarInitials,
      isDemoData: true,
      xp: d.xp,
      level: levelFromXp(d.xp).level,
      gamesPlayed: d.gamesPlayed,
      avgScore,
      accuracy,
      avgResponseSec: d.avgResponseSec,
      streakDays: d.streakDays,
      lastActive: d.lastActive,
      skillAccuracy: d.skillAccuracy as Record<SkillDomain, number>,
      recentScores: d.recentScores,
      prediction,
      supportNeeded,
      supportReason,
      recommendations: [
        `Target guided ${weakestEntry[0]} rounds (${weakestEntry[1]}% accuracy).`,
        `Use ${strongestEntry[0]} (${strongestEntry[1]}%) as a confidence-builder on Hard mode.`,
        supportNeeded
          ? 'Schedule short check-in focused on answer pacing and worked explanations.'
          : 'Assign mixed-skill weekly challenge to broaden retention.',
      ],
    };
  });

  return [...localRecords, ...demoRecords];
}

export function filterSessionsByRange(
  sessions: GameSession[],
  range: '7d' | '30d' | 'all',
): GameSession[] {
  if (range === 'all') return sessions;
  const days = range === '7d' ? 7 : 30;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return sessions.filter((s) => s.timestamp >= cutoff);
}

export function buildDailyActivity(sessions: GameSession[], days = 7) {
  const labels: string[] = [];
  const counts: number[] = [];
  const avgAccuracy: number[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const nextD = new Date(d);
    nextD.setDate(nextD.getDate() + 1);

    const daySessions = sessions.filter(
      (s) => s.timestamp >= d.getTime() && s.timestamp < nextD.getTime(),
    );
    labels.push(d.toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' }));
    counts.push(daySessions.length);
    avgAccuracy.push(
      daySessions.length > 0
        ? Math.round(daySessions.reduce((a, s) => a + s.accuracy, 0) / daySessions.length)
        : 0,
    );
  }
  return { labels, counts, avgAccuracy };
}

export function exportCohortToCsv(students: TeacherCohortStudent[]): void {
  const headers = [
    'Student',
    'Data Source',
    'Grade/Class',
    'Level',
    'XP',
    'Games Played',
    'Avg Score',
    'Accuracy (%)',
    'Avg Response (s)',
    'Streak (days)',
    'Predicted Next Score (Baseline Estimate)',
    'Confidence',
    'Support Flag',
    ...SKILL_DOMAINS.map((s) => `${s} (%)`),
  ];

  const escapeCsv = (val: string | number) => {
    const s = String(val);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };

  const rows = students.map((st) => [
    st.nickname,
    st.isDemoData ? 'Demo Sample' : 'Local Browser',
    st.gradeLabel,
    st.level,
    st.xp,
    st.gamesPlayed,
    st.avgScore,
    st.accuracy,
    st.avgResponseSec,
    st.streakDays,
    st.prediction.predictedScore ?? 'N/A',
    st.prediction.confidenceLabel,
    st.supportNeeded ? 'Needs Support' : 'On Track',
    ...SKILL_DOMAINS.map((sk) => st.skillAccuracy[sk] ?? 0),
  ]);

  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gamemind-teacher-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
