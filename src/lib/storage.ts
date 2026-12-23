import { AVATAR_COLORS, BADGE_DEFS, DAILY_CHALLENGES, GAME_BY_ID, levelFromXp } from './catalog';
import {
  AppStorageState,
  Difficulty,
  GameId,
  GameResultPayload,
  GameSession,
  PlayerProfile,
  RewardSummary,
} from './types';

const STORAGE_KEY = 'gamemind_ai_state_v1';

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayKey(d);
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function createGuestProfile(
  nickname = 'Guest Player',
  gradeLabel = 'Grade 8',
  avatarColor = AVATAR_COLORS[0],
): PlayerProfile {
  const cleanName = nickname.trim().slice(0, 28) || 'Guest Player';
  return {
    id: `guest_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    nickname: cleanName,
    gradeLabel: gradeLabel.trim().slice(0, 24) || 'Learner',
    avatarColor,
    avatarInitials: makeInitials(cleanName),
    xp: 0,
    coins: 0,
    streakDays: 0,
    lastActiveDate: '',
    unlockedBadges: [],
    claimedDailyChallenges: [],
    createdAt: Date.now(),
  };
}

function buildDefaultState(): AppStorageState {
  const starter = createGuestProfile('Player One', 'Learner', '#6C47FF');
  return {
    version: 1,
    activeProfileId: starter.id,
    profiles: [starter],
    sessions: [],
    processedSessionIds: [],
    soundEnabled: true,
  };
}

export function loadAppState(): AppStorageState {
  if (typeof window === 'undefined') return buildDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = buildDefaultState();
      saveAppState(init);
      return init;
    }
    const parsed = JSON.parse(raw) as Partial<AppStorageState>;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      const init = buildDefaultState();
      saveAppState(init);
      return init;
    }
    const activeExists = parsed.profiles.some((p) => p.id === parsed.activeProfileId);
    return {
      version: 1,
      activeProfileId: activeExists ? (parsed.activeProfileId as string) : parsed.profiles[0].id,
      profiles: parsed.profiles,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      processedSessionIds: Array.isArray(parsed.processedSessionIds)
        ? parsed.processedSessionIds
        : [],
      soundEnabled: parsed.soundEnabled !== false,
      selectedTopicId: parsed.selectedTopicId ?? null,
      academicPath: parsed.academicPath,
    };
  } catch {
    return buildDefaultState();
  }
}

export function saveAppState(state: AppStorageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function updateProfileFields(
  state: AppStorageState,
  profileId: string,
  updates: Partial<Pick<PlayerProfile, 'nickname' | 'gradeLabel' | 'avatarColor'>>,
): AppStorageState {
  const nextProfiles = state.profiles.map((p) => {
    if (p.id !== profileId) return p;
    const nickname =
      updates.nickname !== undefined
        ? updates.nickname.trim().slice(0, 28) || p.nickname
        : p.nickname;
    return {
      ...p,
      nickname,
      gradeLabel:
        updates.gradeLabel !== undefined
          ? updates.gradeLabel.trim().slice(0, 24) || p.gradeLabel
          : p.gradeLabel,
      avatarColor: updates.avatarColor ?? p.avatarColor,
      avatarInitials: makeInitials(nickname),
    };
  });
  const next = { ...state, profiles: nextProfiles };
  saveAppState(next);
  return next;
}

export function addGuestProfile(
  state: AppStorageState,
  nickname: string,
  gradeLabel: string,
  avatarColor: string,
): AppStorageState {
  const profile = createGuestProfile(nickname, gradeLabel, avatarColor);
  const next: AppStorageState = {
    ...state,
    activeProfileId: profile.id,
    profiles: [...state.profiles, profile],
  };
  saveAppState(next);
  return next;
}

export function switchActiveProfile(state: AppStorageState, profileId: string): AppStorageState {
  if (!state.profiles.some((p) => p.id === profileId)) return state;
  const next = { ...state, activeProfileId: profileId };
  saveAppState(next);
  return next;
}

export function setSelectedTopicState(
  state: AppStorageState,
  topicId: string | null,
  academicPath?: AppStorageState['academicPath'],
): AppStorageState {
  const nextProfiles = state.profiles.map((p) =>
    p.id === state.activeProfileId
      ? {
          ...p,
          selectedTopicId: topicId,
          academicPath: academicPath ?? p.academicPath,
        }
      : p,
  );
  const next: AppStorageState = {
    ...state,
    selectedTopicId: topicId,
    academicPath: academicPath ?? state.academicPath,
    profiles: nextProfiles,
  };
  saveAppState(next);
  return next;
}

export function getBestScoreForGame(
  sessions: GameSession[],
  profileId: string,
  gameId: GameId,
): number {
  let best = 0;
  for (const s of sessions) {
    if (s.profileId === profileId && s.gameId === gameId && s.score > best) {
      best = s.score;
    }
  }
  return best;
}

export function isDifficultyUnlocked(
  sessions: GameSession[],
  profileId: string,
  gameId: GameId,
  difficulty: Difficulty,
): boolean {
  if (difficulty === 'easy' || difficulty === 'medium') return true;
  // Hard unlocks after 1 completed session of this game (or players with >= 2 total sessions)
  const gameCount = sessions.filter(
    (s) => s.profileId === profileId && s.gameId === gameId && s.outcome !== 'stopped',
  ).length;
  const totalCount = sessions.filter((s) => s.profileId === profileId).length;
  return gameCount >= 1 || totalCount >= 2;
}

export function recordGameResult(
  state: AppStorageState,
  payload: GameResultPayload,
): { nextState: AppStorageState; reward: RewardSummary } {
  const activeProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0];

  // Idempotency guard to prevent duplicate submissions
  if (state.processedSessionIds.includes(payload.sessionId)) {
    const existing = state.sessions.find((s) => s.sessionId === payload.sessionId);
    const fallbackSession: GameSession = existing || {
      sessionId: payload.sessionId,
      profileId: activeProfile.id,
      gameId: payload.gameId,
      skill: GAME_BY_ID[payload.gameId].skill,
      difficulty: payload.difficulty,
      score: payload.score,
      correct: payload.correct,
      incorrect: payload.incorrect,
      totalQuestions: payload.totalQuestions,
      accuracy:
        payload.totalQuestions > 0
          ? Math.round((payload.correct / payload.totalQuestions) * 100)
          : 0,
      avgResponseMs: payload.avgResponseMs,
      durationSec: payload.durationSec,
      maxStreak: payload.maxStreak,
      completedLevel: payload.completedLevel,
      outcome: payload.outcome,
      xpEarned: 0,
      coinsEarned: 0,
      timestamp: Date.now(),
      hintsUsed: payload.hintsUsed,
    };
    return {
      nextState: state,
      reward: {
        session: fallbackSession,
        xpEarned: 0,
        coinsEarned: 0,
        isNewBest: false,
        previousBest: getBestScoreForGame(state.sessions, activeProfile.id, payload.gameId),
        newlyUnlockedBadges: [],
        leveledUp: false,
        newLevel: levelFromXp(activeProfile.xp).level,
        duplicateIgnored: true,
      },
    };
  }

  const gameMeta = GAME_BY_ID[payload.gameId];
  const accuracy =
    payload.totalQuestions > 0
      ? Math.round((payload.correct / payload.totalQuestions) * 100)
      : 0;

  const diffMultiplier =
    payload.difficulty === 'hard' ? 1.45 : payload.difficulty === 'medium' ? 1.15 : 1;
  const accuracyFactor = 0.5 + (accuracy / 100) * 0.85;
  const streakBonus = Math.min(35, payload.maxStreak * 5);
  const victoryBonus = payload.outcome === 'victory' ? 30 : 0;

  const xpEarned = Math.max(
    15,
    Math.round(gameMeta.baseXp * diffMultiplier * accuracyFactor + streakBonus + victoryBonus),
  );
  const coinsEarned = Math.max(
    8,
    Math.round((payload.score / 22) + payload.maxStreak * 3 + (accuracy >= 85 ? 15 : 0)),
  );

  const previousBest = getBestScoreForGame(state.sessions, activeProfile.id, payload.gameId);
  const isNewBest = payload.score > previousBest && payload.score > 0;

  const session: GameSession = {
    sessionId: payload.sessionId,
    profileId: activeProfile.id,
    gameId: payload.gameId,
    skill: gameMeta.skill,
    difficulty: payload.difficulty,
    score: Math.max(0, Math.round(payload.score)),
    correct: Math.max(0, payload.correct),
    incorrect: Math.max(0, payload.incorrect),
    totalQuestions: Math.max(0, payload.totalQuestions),
    accuracy,
    avgResponseMs: Math.max(0, Math.round(payload.avgResponseMs)),
    durationSec: Math.max(1, Math.round(payload.durationSec)),
    maxStreak: Math.max(0, payload.maxStreak),
    completedLevel: Math.max(1, payload.completedLevel),
    outcome: payload.outcome,
    xpEarned,
    coinsEarned,
    timestamp: Date.now(),
    hintsUsed: Math.max(0, payload.hintsUsed),
    topicId: payload.topicId,
    topicTitle: payload.topicTitle,
    subjectName: payload.subjectName,
    levelLabel: payload.levelLabel,
  };

  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  let nextStreak = activeProfile.streakDays;
  if (activeProfile.lastActiveDate === today) {
    nextStreak = Math.max(1, nextStreak);
  } else if (activeProfile.lastActiveDate === yesterday) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }

  const nextSessions = [session, ...state.sessions];
  const profileSessions = nextSessions.filter((s) => s.profileId === activeProfile.id);
  const todaySessions = profileSessions.filter((s) => getTodayKey(new Date(s.timestamp)) === today);

  // Check daily challenges rewards
  let bonusXp = 0;
  let bonusCoins = 0;
  const nextClaimed = [...activeProfile.claimedDailyChallenges];
  for (const ch of DAILY_CHALLENGES) {
    const key = `${today}:${ch.id}`;
    if (!nextClaimed.includes(key) && ch.progress(todaySessions) >= ch.target) {
      nextClaimed.push(key);
      bonusXp += ch.rewardXp;
      bonusCoins += ch.rewardCoins;
    }
  }

  const prevLevel = levelFromXp(activeProfile.xp).level;
  const updatedProfile: PlayerProfile = {
    ...activeProfile,
    xp: activeProfile.xp + xpEarned + bonusXp,
    coins: activeProfile.coins + coinsEarned + bonusCoins,
    streakDays: nextStreak,
    lastActiveDate: today,
    claimedDailyChallenges: nextClaimed,
  };

  // Unlock badges from real events
  const newlyUnlockedBadges = BADGE_DEFS.filter(
    (b) => !updatedProfile.unlockedBadges.includes(b.id) && b.check(updatedProfile, profileSessions),
  );
  if (newlyUnlockedBadges.length > 0) {
    updatedProfile.unlockedBadges = [
      ...updatedProfile.unlockedBadges,
      ...newlyUnlockedBadges.map((b) => b.id),
    ];
  }

  const newLevel = levelFromXp(updatedProfile.xp).level;

  const nextState: AppStorageState = {
    ...state,
    profiles: state.profiles.map((p) => (p.id === activeProfile.id ? updatedProfile : p)),
    sessions: nextSessions,
    processedSessionIds: [...state.processedSessionIds.slice(-300), payload.sessionId],
  };

  saveAppState(nextState);

  return {
    nextState,
    reward: {
      session,
      xpEarned: xpEarned + bonusXp,
      coinsEarned: coinsEarned + bonusCoins,
      isNewBest,
      previousBest,
      newlyUnlockedBadges,
      leveledUp: newLevel > prevLevel,
      newLevel,
      duplicateIgnored: false,
    },
  };
}

export function resetProfileData(state: AppStorageState, profileId: string): AppStorageState {
  const nextProfiles = state.profiles.map((p) =>
    p.id === profileId
      ? {
          ...p,
          xp: 0,
          coins: 0,
          streakDays: 0,
          lastActiveDate: '',
          unlockedBadges: [],
          claimedDailyChallenges: [],
        }
      : p,
  );
  const nextSessions = state.sessions.filter((s) => s.profileId !== profileId);
  const next: AppStorageState = {
    ...state,
    profiles: nextProfiles,
    sessions: nextSessions,
  };
  saveAppState(next);
  return next;
}

export function generateSessionId(gameId: GameId): string {
  return `${gameId}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Clearly labeled demonstration classroom dataset for Teacher Portal & Leaderboard comparison
export interface DemoLearnerSeed {
  id: string;
  nickname: string;
  gradeLabel: string;
  avatarColor: string;
  avatarInitials: string;
  xp: number;
  streakDays: number;
  lastActive: string;
  gamesPlayed: number;
  skillAccuracy: Record<string, number>;
  recentScores: number[];
  avgResponseSec: number;
}

export const DEMO_CLASSROOM_SEEDS: DemoLearnerSeed[] = [
  {
    id: 'demo_maya',
    nickname: 'Maya Lin',
    gradeLabel: 'Grade 8A',
    avatarColor: '#6C47FF',
    avatarInitials: 'ML',
    xp: 2140,
    streakDays: 9,
    lastActive: 'Today',
    gamesPlayed: 18,
    skillAccuracy: {
      Mathematics: 91,
      Memory: 88,
      Logic: 93,
      Language: 82,
      Computing: 89,
      Science: 86,
    },
    recentScores: [420, 460, 490, 515, 540, 580],
    avgResponseSec: 4.1,
  },
  {
    id: 'demo_arjun',
    nickname: 'Arjun Patel',
    gradeLabel: 'Grade 8A',
    avatarColor: '#2563EB',
    avatarInitials: 'AP',
    xp: 1690,
    streakDays: 6,
    lastActive: 'Today',
    gamesPlayed: 14,
    skillAccuracy: {
      Mathematics: 84,
      Memory: 74,
      Logic: 88,
      Language: 67,
      Computing: 92,
      Science: 79,
    },
    recentScores: [360, 385, 390, 430, 455, 470],
    avgResponseSec: 4.8,
  },
  {
    id: 'demo_sofia',
    nickname: 'Sofia Reyes',
    gradeLabel: 'Grade 8B',
    avatarColor: '#EC4899',
    avatarInitials: 'SR',
    xp: 1520,
    streakDays: 5,
    lastActive: 'Yesterday',
    gamesPlayed: 13,
    skillAccuracy: {
      Mathematics: 68,
      Memory: 90,
      Logic: 76,
      Language: 94,
      Computing: 70,
      Science: 85,
    },
    recentScores: [340, 355, 380, 410, 425, 440],
    avgResponseSec: 5.2,
  },
  {
    id: 'demo_lucas',
    nickname: 'Lucas Brooks',
    gradeLabel: 'Grade 8B',
    avatarColor: '#F97316',
    avatarInitials: 'LB',
    xp: 780,
    streakDays: 2,
    lastActive: '2 days ago',
    gamesPlayed: 8,
    skillAccuracy: {
      Mathematics: 52,
      Memory: 61,
      Logic: 55,
      Language: 68,
      Computing: 49,
      Science: 62,
    },
    recentScores: [280, 260, 275, 250, 265, 270],
    avgResponseSec: 8.6,
  },
  {
    id: 'demo_hana',
    nickname: 'Hana Sato',
    gradeLabel: 'Grade 8A',
    avatarColor: '#10B981',
    avatarInitials: 'HS',
    xp: 1860,
    streakDays: 7,
    lastActive: 'Today',
    gamesPlayed: 16,
    skillAccuracy: {
      Mathematics: 87,
      Memory: 84,
      Logic: 82,
      Language: 79,
      Computing: 85,
      Science: 95,
    },
    recentScores: [400, 425, 460, 480, 505, 520],
    avgResponseSec: 4.5,
  },
  {
    id: 'demo_noah',
    nickname: 'Noah Carter',
    gradeLabel: 'Grade 8C',
    avatarColor: '#06B6D4',
    avatarInitials: 'NC',
    xp: 960,
    streakDays: 1,
    lastActive: '3 days ago',
    gamesPlayed: 9,
    skillAccuracy: {
      Mathematics: 58,
      Memory: 69,
      Logic: 54,
      Language: 73,
      Computing: 57,
      Science: 64,
    },
    recentScores: [290, 305, 285, 310, 295, 300],
    avgResponseSec: 7.9,
  },
];
