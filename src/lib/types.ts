export type GameId =
  | 'math-master'
  | 'memory-match'
  | 'logic-quest'
  | 'word-wizard'
  | 'code-breaker'
  | 'science-explorer';

export type SkillDomain =
  | 'Mathematics'
  | 'Memory'
  | 'Logic'
  | 'Language'
  | 'Computing'
  | 'Science';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type RoutePage =
  | 'home'
  | 'topics'
  | 'games'
  | 'student'
  | 'teacher'
  | 'progress'
  | 'leaderboard'
  | 'account'
  | 'play';

export type EducationCategory = 'school' | 'intermediate' | 'btech';

export type TopicDomain =
  | 'math'
  | 'english'
  | 'evs'
  | 'social'
  | 'computer'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'economics'
  | 'commerce'
  | 'civics'
  | 'ece'
  | 'eee'
  | 'mechanical'
  | 'civil'
  | 'engineering-general'
  | 'ai-ml'
  | 'data-science'
  | 'cybersecurity';

export interface AcademicPath {
  category: EducationCategory;
  boardOrUniversity: string;
  regulation?: string;
  schoolClass?: number; // 1-10
  interYear?: 1 | 2;
  interStream?: 'MPC' | 'BiPC' | 'MEC' | 'CEC';
  btechBranch?: string;
  btechSemester?: number; // 1-8
}

export interface CurriculumTopic {
  id: string;
  title: string;
  category: EducationCategory;
  levelLabel: string; // e.g. "Class 10", "Inter 2nd Year · MPC", "B.Tech CSE · Sem 3"
  subject: string;
  unit: string;
  domain: TopicDomain;
  gradeBand: 1 | 2 | 3 | 4 | 5 | 6 | 7; // age/complexity band: 1 (C1-2), 2 (C3-5), 3 (C6-8), 4 (C9-10), 5 (Inter1), 6 (Inter2), 7 (B.Tech)
  boards: string[];
  classNum?: number;
  interYear?: 1 | 2;
  interStream?: 'MPC' | 'BiPC' | 'MEC' | 'CEC';
  btechBranch?: string;
  btechSemester?: number;
  siblings: string[]; // other topic names in same subject for smart distractors/puzzles
  keywords: string[];
  supportedGames: GameId[];
  description: string;
}

export interface GameCatalogItem {
  id: GameId;
  title: string;
  category: string;
  skill: SkillDomain;
  secondarySkills: string[];
  description: string;
  shortDesc: string;
  image: string;
  accentBg: string;
  accentText: string;
  accentSolid: string;
  estimatedMinutes: number;
  baseXp: number;
  instructions: string[];
  controlsHint: string;
}

export interface GameSession {
  sessionId: string;
  profileId: string;
  gameId: GameId;
  skill: SkillDomain;
  difficulty: Difficulty;
  score: number;
  correct: number;
  incorrect: number;
  totalQuestions: number;
  accuracy: number;
  avgResponseMs: number;
  durationSec: number;
  maxStreak: number;
  completedLevel: number;
  outcome: 'completed' | 'victory' | 'timeout' | 'stopped';
  xpEarned: number;
  coinsEarned: number;
  timestamp: number;
  hintsUsed: number;
  topicId?: string;
  topicTitle?: string;
  subjectName?: string;
  levelLabel?: string;
}

export interface PlayerProfile {
  id: string;
  nickname: string;
  gradeLabel: string;
  avatarColor: string;
  avatarInitials: string;
  xp: number;
  coins: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  unlockedBadges: string[];
  claimedDailyChallenges: string[]; // `${date}:${challengeId}`
  createdAt: number;
  isDemo?: boolean;
  academicPath?: AcademicPath;
  selectedTopicId?: string | null;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  accent: string;
  symbol: string;
  check: (profile: PlayerProfile, sessions: GameSession[]) => boolean;
}

export interface DailyChallengeDef {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
  rewardCoins: number;
  target: number;
  progress: (todaySessions: GameSession[]) => number;
}

export interface SkillMetric {
  skill: SkillDomain;
  gameId: GameId;
  gamesPlayed: number;
  correct: number;
  total: number;
  accuracy: number;
  avgScore: number;
  bestScore: number;
  avgResponseSec: number;
  trendDelta: number; // recent vs earlier accuracy delta
  status: 'strong' | 'steady' | 'needs-practice' | 'unplayed';
}

export interface PredictionFactor {
  label: string;
  impact: 'positive' | 'neutral' | 'negative';
  value: string;
  weightPct: number;
  note: string;
}

export interface PredictionResult {
  predictedScore: number | null;
  confidence: 'insufficient' | 'low' | 'moderate' | 'solid';
  confidenceLabel: string;
  dataPoints: number;
  summary: string;
  disclaimer: string;
  factors: PredictionFactor[];
  riskFlag: 'on-track' | 'watch' | 'needs-support' | 'insufficient';
}

export interface TeacherCohortStudent {
  id: string;
  nickname: string;
  gradeLabel: string;
  avatarColor: string;
  avatarInitials: string;
  isDemoData: boolean;
  xp: number;
  level: number;
  gamesPlayed: number;
  avgScore: number;
  accuracy: number;
  avgResponseSec: number;
  streakDays: number;
  lastActive: string;
  skillAccuracy: Record<SkillDomain, number>;
  recentScores: number[];
  prediction: PredictionResult;
  supportNeeded: boolean;
  supportReason: string;
  recommendations: string[];
}

export interface GameResultPayload {
  sessionId: string;
  gameId: GameId;
  difficulty: Difficulty;
  score: number;
  correct: number;
  incorrect: number;
  totalQuestions: number;
  avgResponseMs: number;
  durationSec: number;
  maxStreak: number;
  completedLevel: number;
  outcome: 'completed' | 'victory' | 'timeout' | 'stopped';
  hintsUsed: number;
  topicId?: string;
  topicTitle?: string;
  subjectName?: string;
  levelLabel?: string;
}

export interface RewardSummary {
  session: GameSession;
  xpEarned: number;
  coinsEarned: number;
  isNewBest: boolean;
  previousBest: number;
  newlyUnlockedBadges: BadgeDef[];
  leveledUp: boolean;
  newLevel: number;
  duplicateIgnored: boolean;
}

export interface AppStorageState {
  version: number;
  activeProfileId: string;
  profiles: PlayerProfile[];
  sessions: GameSession[];
  processedSessionIds: string[];
  soundEnabled: boolean;
  selectedTopicId?: string | null;
  academicPath?: AcademicPath;
}
