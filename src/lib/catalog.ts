import { BadgeDef, DailyChallengeDef, GameCatalogItem, GameId, GameSession, SkillDomain } from './types';

export const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'math-master',
    title: 'Math Master',
    category: 'Mathematics',
    skill: 'Mathematics',
    secondarySkills: ['Mental Arithmetic', 'Speed'],
    description:
      'Race the clock across addition, subtraction, multiplication, and division with multiple-choice or typed answers and streak multipliers.',
    shortDesc: 'Rapid arithmetic challenges with streak multipliers and typed or choice modes.',
    image: '/src/assets/images/game_math_master_1797983223358.jpg',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentSolid: '#2563EB',
    estimatedMinutes: 3,
    baseXp: 90,
    instructions: [
      'Solve 10 arithmetic questions per round across increasing level tiers.',
      'Switch anytime between Multiple Choice (keys 1–4) or Typed Answer (Enter to submit).',
      'Build consecutive correct streaks to multiply points and earn bonus coins.',
    ],
    controlsHint: 'Keys 1–4 to pick · Type + Enter in input mode · Esc to pause',
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    category: 'Memory',
    skill: 'Memory',
    secondarySkills: ['Concentration', 'Recall'],
    description:
      'Flip illustrated educational tiles and pair matching math symbols, science terms, and geometry emblems using the fewest moves possible.',
    shortDesc: 'Card-flipping pair match across 3 grid sizes with move-efficiency bonuses.',
    image: '/src/assets/images/game_memory_match_1797983224076.jpg',
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-700',
    accentSolid: '#6C47FF',
    estimatedMinutes: 3,
    baseXp: 85,
    instructions: [
      'Click or tap two hidden cards to reveal their educational pair.',
      'Match concept cards (e.g., H₂O ↔ Water, π ↔ 3.14, △ ↔ Triangle) to lock them open.',
      'Finish before time runs out with fewer moves to earn a higher efficiency bonus.',
    ],
    controlsHint: 'Click / Tap cards to flip · Esc to pause',
  },
  {
    id: 'logic-quest',
    title: 'Logic Quest',
    category: 'Logic',
    skill: 'Logic',
    secondarySkills: ['Patterns', 'Deduction'],
    description:
      'Crack number sequences, spot the odd one out, and solve deductive reasoning puzzles with instant step-by-step explanations.',
    shortDesc: 'Number sequences, odd-one-out, and deductive pattern puzzles.',
    image: '/src/assets/images/game_logic_quest_1797983224659.jpg',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentSolid: '#10B981',
    estimatedMinutes: 4,
    baseXp: 95,
    instructions: [
      'Study each number sequence, odd-one-out set, or logic clue carefully.',
      'Select the best answer before the countdown reaches zero.',
      'Read the explanation card after each question to strengthen pattern recognition.',
    ],
    controlsHint: 'Click or press 1–4 to answer · Enter for next puzzle',
  },
  {
    id: 'word-wizard',
    title: 'Word Wizard',
    category: 'Language',
    skill: 'Language',
    secondarySkills: ['Vocabulary', 'Spelling'],
    description:
      'Unscramble letters, fill missing vowels, and master vocabulary quizzes with optional score-trade hints and clear definitions.',
    shortDesc: 'Word unscrambling, missing-letter spelling, and vocabulary quizzes.',
    image: '/src/assets/images/game_word_wizard_1797983224331.jpg',
    accentBg: 'bg-pink-50',
    accentText: 'text-pink-700',
    accentSolid: '#EC4899',
    estimatedMinutes: 4,
    baseXp: 90,
    instructions: [
      'Tackle a lively mix of scrambled words, missing-letter challenges, and definitions.',
      'Tap letter tiles or type directly on your keyboard to spell each answer.',
      'Use a built-in hint or AI nudge if stuck (built-in hints carry a small point penalty).',
    ],
    controlsHint: 'Type word + Enter or click tiles · Keys 1–4 on quizzes',
  },
  {
    id: 'code-breaker',
    title: 'Code Breaker',
    category: 'Computing',
    skill: 'Computing',
    secondarySkills: ['Algorithms', 'Debugging'],
    description:
      'Predict safe pseudocode outputs, spot beginner logic bugs, and reorder algorithm steps to think like a computer scientist.',
    shortDesc: 'Trace code outputs, spot logic bugs, and sequence simple algorithms.',
    image: '/src/assets/images/game_code_breaker_1797983225967.jpg',
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-700',
    accentSolid: '#06B6D4',
    estimatedMinutes: 4,
    baseXp: 105,
    instructions: [
      'Read safe, beginner-friendly pseudocode snippets (no arbitrary code is executed).',
      'Choose the expected output, identify the faulty line, or order steps properly.',
      'Unlock higher accuracy streaks to advance through algorithmic tiers.',
    ],
    controlsHint: 'Click / press 1–4 · Use Move Up/Down for step sequencing',
  },
  {
    id: 'science-explorer',
    title: 'Science Explorer',
    category: 'Science',
    skill: 'Science',
    secondarySkills: ['Physics', 'Biology & Chemistry'],
    description:
      'Journey through physics, chemistry, biology, and astronomy rounds with score multipliers and crisp concept explanations.',
    shortDesc: 'Timed physics, chemistry, biology, and space quizzes with multipliers.',
    image: '/src/assets/images/game_science_explorer_1797983223084.jpg',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-700',
    accentSolid: '#F97316',
    estimatedMinutes: 3,
    baseXp: 90,
    instructions: [
      'Answer questions spanning forces, atoms, ecosystems, human biology, and planets.',
      'Fast accurate streaks raise your round multiplier up to 2.0×.',
      'Review the mini science takeaway after every answer.',
    ],
    controlsHint: 'Click or press 1–4 to answer · Enter to continue',
  },
];

export const GAME_BY_ID: Record<GameId, GameCatalogItem> = Object.fromEntries(
  GAME_CATALOG.map((g) => [g.id, g]),
) as Record<GameId, GameCatalogItem>;

export const SKILL_DOMAINS: SkillDomain[] = [
  'Mathematics',
  'Memory',
  'Logic',
  'Language',
  'Computing',
  'Science',
];

export const SKILL_COLORS: Record<SkillDomain, string> = {
  Mathematics: '#2563EB',
  Memory: '#6C47FF',
  Logic: '#10B981',
  Language: '#EC4899',
  Computing: '#06B6D4',
  Science: '#F97316',
};

export const AVATAR_COLORS = [
  '#6C47FF',
  '#2563EB',
  '#06B6D4',
  '#10B981',
  '#F97316',
  '#EC4899',
  '#EAB308',
];

export function levelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  // Progressive curve: Level 1 -> 0-200, Level 2 -> 200-500, Level 3 -> 500-900, ...
  let level = 1;
  let threshold = 200;
  let remaining = Math.max(0, Math.floor(xp));
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = 150 + level * 100;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    progressPct: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}

export const BADGE_DEFS: BadgeDef[] = [
  {
    id: 'first-play',
    title: 'First Launch',
    description: 'Complete your first educational game session.',
    accent: '#2563EB',
    symbol: '01',
    check: (_p, s) => s.length >= 1,
  },
  {
    id: 'sharp-shooter',
    title: 'Sharp Accuracy',
    description: 'Score 90% or higher accuracy in any round.',
    accent: '#10B981',
    symbol: '90',
    check: (_p, s) => s.some((x) => x.totalQuestions >= 4 && x.accuracy >= 90),
  },
  {
    id: 'perfect-round',
    title: 'Perfect Round',
    description: 'Finish a round with 100% accuracy.',
    accent: '#FACC15',
    symbol: '100',
    check: (_p, s) => s.some((x) => x.totalQuestions >= 4 && x.accuracy === 100),
  },
  {
    id: 'streak-spark',
    title: 'Combo Spark',
    description: 'Hit a 5-answer streak inside a game.',
    accent: '#F97316',
    symbol: '5×',
    check: (_p, s) => s.some((x) => x.maxStreak >= 5),
  },
  {
    id: 'explorer-3',
    title: 'Triple Explorer',
    description: 'Try at least 3 different games.',
    accent: '#6C47FF',
    symbol: '3G',
    check: (_p, s) => new Set(s.map((x) => x.gameId)).size >= 3,
  },
  {
    id: 'polymath-6',
    title: 'All-Rounder',
    description: 'Complete a session in all 6 GameMind games.',
    accent: '#EC4899',
    symbol: '6G',
    check: (_p, s) => new Set(s.map((x) => x.gameId)).size >= 6,
  },
  {
    id: 'hard-mode',
    title: 'Challenge Taker',
    description: 'Complete any game on Hard difficulty.',
    accent: '#06B6D4',
    symbol: 'HD',
    check: (_p, s) => s.some((x) => x.difficulty === 'hard' && x.outcome !== 'stopped'),
  },
  {
    id: 'xp-500',
    title: 'Rising Scholar',
    description: 'Accumulate 500 total XP.',
    accent: '#6C47FF',
    symbol: 'XP',
    check: (p) => p.xp >= 500,
  },
  {
    id: 'marathon-10',
    title: 'Dedicated Learner',
    description: 'Finish 10 total game sessions.',
    accent: '#10B981',
    symbol: '10',
    check: (_p, s) => s.length >= 10,
  },
  {
    id: 'coin-collector',
    title: 'Gold Hoarder',
    description: 'Collect 250 or more learning coins.',
    accent: '#EAB308',
    symbol: 'CN',
    check: (p) => p.coins >= 250,
  },
];

export const DAILY_CHALLENGES: DailyChallengeDef[] = [
  {
    id: 'play-2-games',
    title: 'Warm-Up Double',
    description: 'Complete 2 games today.',
    rewardXp: 75,
    rewardCoins: 35,
    target: 2,
    progress: (today) => Math.min(2, today.length),
  },
  {
    id: 'accuracy-80',
    title: 'Precision Focus',
    description: 'Finish a round with at least 80% accuracy.',
    rewardXp: 90,
    rewardCoins: 45,
    target: 1,
    progress: (today) =>
      today.some((s) => s.totalQuestions >= 4 && s.accuracy >= 80) ? 1 : 0,
  },
  {
    id: 'explore-2-skills',
    title: 'Skill Mixer',
    description: 'Practice 2 different skill domains today.',
    rewardXp: 80,
    rewardCoins: 40,
    target: 2,
    progress: (today) => Math.min(2, new Set(today.map((s) => s.skill)).size),
  },
];
