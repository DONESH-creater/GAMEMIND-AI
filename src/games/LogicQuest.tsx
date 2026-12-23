import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateLogicPuzzlesForTopic } from '../lib/topicContent';
import { useAiHint } from '../lib/useAiHint';
import GameShell, { ShellPhase } from '../components/GameShell';

interface LogicPuzzle {
  id: string;
  kind: 'Sequence' | 'Odd One Out' | 'Deduction';
  difficulty: Difficulty;
  prompt: string;
  clue?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const LOGIC_BANK: LogicPuzzle[] = [
  // Easy
  {
    id: 'l1',
    kind: 'Sequence',
    difficulty: 'easy',
    prompt: '2, 4, 6, 8, ?',
    options: ['9', '10', '11', '12'],
    correctIdx: 1,
    explanation: 'Each number increases by +2, so 8 + 2 = 10.',
  },
  {
    id: 'l2',
    kind: 'Odd One Out',
    difficulty: 'easy',
    prompt: 'Which item does not belong?',
    options: ['Triangle', 'Square', 'Circle', 'Red'],
    correctIdx: 3,
    explanation: 'Triangle, Square, and Circle are shapes; Red is a color.',
  },
  {
    id: 'l3',
    kind: 'Sequence',
    difficulty: 'easy',
    prompt: '5, 10, 15, 20, ?',
    options: ['22', '24', '25', '30'],
    correctIdx: 2,
    explanation: 'The pattern adds 5 each step: 20 + 5 = 25.',
  },
  {
    id: 'l4',
    kind: 'Deduction',
    difficulty: 'easy',
    prompt: 'Maya is taller than Sam. Sam is taller than Leo. Who is shortest?',
    options: ['Maya', 'Sam', 'Leo', 'They are equal'],
    correctIdx: 2,
    explanation: 'Ordering tallest to shortest gives Maya > Sam > Leo.',
  },
  {
    id: 'l5',
    kind: 'Odd One Out',
    difficulty: 'easy',
    prompt: 'Which number is the odd one out?',
    options: ['4', '8', '11', '16'],
    correctIdx: 2,
    explanation: '4, 8, and 16 are even numbers; 11 is odd.',
  },
  {
    id: 'l6',
    kind: 'Sequence',
    difficulty: 'easy',
    prompt: '100, 90, 80, 70, ?',
    options: ['65', '60', '55', '50'],
    correctIdx: 1,
    explanation: 'Each term subtracts 10 from the previous term.',
  },
  {
    id: 'l7',
    kind: 'Deduction',
    difficulty: 'easy',
    prompt: 'If all blips are glops, and every glop is blue, what color is a blip?',
    options: ['Red', 'Yellow', 'Blue', 'Unknown'],
    correctIdx: 2,
    explanation: 'By chaining the rules (blip → glop → blue), every blip is blue.',
  },
  {
    id: 'l8',
    kind: 'Sequence',
    difficulty: 'easy',
    prompt: 'A, C, E, G, ?',
    options: ['H', 'I', 'J', 'K'],
    correctIdx: 1,
    explanation: 'The pattern skips one letter each time: G → (skip H) → I.',
  },
  // Medium
  {
    id: 'l9',
    kind: 'Sequence',
    difficulty: 'medium',
    prompt: '3, 6, 12, 24, ?',
    options: ['36', '42', '48', '50'],
    correctIdx: 2,
    explanation: 'Each number doubles (×2), so 24 × 2 = 48.',
  },
  {
    id: 'l10',
    kind: 'Sequence',
    difficulty: 'medium',
    prompt: '1, 4, 9, 16, ?',
    options: ['20', '24', '25', '32'],
    correctIdx: 2,
    explanation: 'These are perfect squares: 1², 2², 3², 4², 5² = 25.',
  },
  {
    id: 'l11',
    kind: 'Odd One Out',
    difficulty: 'medium',
    prompt: 'Which number does not belong with the others?',
    options: ['9', '15', '21', '22'],
    correctIdx: 3,
    explanation: '9, 15, and 21 are multiples of 3; 22 is not.',
  },
  {
    id: 'l12',
    kind: 'Deduction',
    difficulty: 'medium',
    prompt: 'Today is Wednesday. What day of the week will it be in 10 days?',
    options: ['Friday', 'Saturday', 'Sunday', 'Monday'],
    correctIdx: 1,
    explanation: '10 days = 1 full week (Wednesday) + 3 days → Saturday.',
  },
  {
    id: 'l13',
    kind: 'Sequence',
    difficulty: 'medium',
    prompt: '2, 5, 10, 17, ?',
    clue: 'Check the gap between neighboring numbers.',
    options: ['24', '26', '27', '28'],
    correctIdx: 1,
    explanation: 'The gaps grow by +2 each step: +3, +5, +7, +9 → 17 + 9 = 26.',
  },
  {
    id: 'l14',
    kind: 'Deduction',
    difficulty: 'medium',
    prompt: 'A clock shows 3:15. What is the angle between the hour and minute hands?',
    options: ['0°', '7.5°', '15°', '22.5°'],
    correctIdx: 1,
    explanation: 'The minute hand is on 3 (90°), while the hour hand moved a quarter past 3: 30° × 0.25 = 7.5°.',
  },
  {
    id: 'l15',
    kind: 'Odd One Out',
    difficulty: 'medium',
    prompt: 'Spot the odd word out:',
    options: ['Mercury', 'Venus', 'Mars', 'Sirius'],
    correctIdx: 3,
    explanation: 'Mercury, Venus, and Mars are planets; Sirius is a star.',
  },
  // Hard
  {
    id: 'l16',
    kind: 'Sequence',
    difficulty: 'hard',
    prompt: '1, 1, 2, 3, 5, 8, ?',
    options: ['11', '12', '13', '15'],
    correctIdx: 2,
    explanation: 'In the Fibonacci sequence, each term is the sum of the two before it: 5 + 8 = 13.',
  },
  {
    id: 'l17',
    kind: 'Sequence',
    difficulty: 'hard',
    prompt: '2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '46'],
    correctIdx: 1,
    explanation: 'Each term equals n × (n + 1): 6 × 7 = 42.',
  },
  {
    id: 'l18',
    kind: 'Deduction',
    difficulty: 'hard',
    prompt: '3 machines make 3 widgets in 3 minutes. How long do 10 machines take to make 10 widgets?',
    options: ['1 minute', '3 minutes', '10 minutes', '30 minutes'],
    correctIdx: 1,
    explanation: 'Each machine produces 1 widget every 3 minutes, so 10 working together still take 3 minutes.',
  },
  {
    id: 'l19',
    kind: 'Odd One Out',
    difficulty: 'hard',
    prompt: 'Which number is NOT prime?',
    options: ['17', '23', '29', '51'],
    correctIdx: 3,
    explanation: '51 = 3 × 17, so it is composite while 17, 23, and 29 are prime.',
  },
  {
    id: 'l20',
    kind: 'Deduction',
    difficulty: 'hard',
    prompt: 'In a race, you overtake the runner in 2nd place. What place are you in now?',
    options: ['1st place', '2nd place', '3rd place', '4th place'],
    correctIdx: 1,
    explanation: 'Passing the person in 2nd place puts you in their 2nd place slot—behind 1st.',
  },
  {
    id: 'l21',
    kind: 'Sequence',
    difficulty: 'hard',
    prompt: '4, 9, 19, 39, ?',
    clue: 'Multiply then add a small constant.',
    options: ['69', '78', '79', '81'],
    correctIdx: 2,
    explanation: 'Rule: ×2 + 1 each time → 39 × 2 + 1 = 79.',
  },
];

function pickRound(diff: Difficulty): LogicPuzzle[] {
  const exact = LOGIC_BANK.filter((q) => q.difficulty === diff);
  const support = LOGIC_BANK.filter((q) =>
    diff === 'easy'
      ? q.difficulty === 'medium'
      : diff === 'medium'
        ? q.difficulty !== 'medium'
        : q.difficulty === 'medium',
  );
  const combined = [
    ...exact.sort(() => Math.random() - 0.5),
    ...support.sort(() => Math.random() - 0.5),
  ];
  return combined.slice(0, 7);
}

interface LogicQuestProps {
  bestScore: number;
  hardUnlocked: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: (payload: GameResultPayload) => RewardSummary;
  onExit: () => void;
  onOpenLibrary: () => void;
  selectedTopic?: CurriculumTopic | null;
  onOpenTopics?: () => void;
}

export default function LogicQuest({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: LogicQuestProps) {
  const game = GAME_BY_ID['logic-quest'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [puzzles, setPuzzles] = useState<LogicPuzzle[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(110);
  const [picked, setPicked] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [reward, setReward] = useState<RewardSummary | null>(null);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const qStartRef = useRef(0);
  const respTimesRef = useRef<number[]>([]);
  const aiHint = useAiHint();

  const current = puzzles[idx];

  const finishRound = useCallback(
    (
      outcome: 'victory' | 'completed' | 'timeout',
      finalScore: number,
      c: number,
      inc: number,
      ms: number,
      hu: number,
    ) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const avgMs =
        respTimesRef.current.length > 0
          ? respTimesRef.current.reduce((a, b) => a + b, 0) / respTimesRef.current.length
          : 0;
      const res = onComplete({
        sessionId: sessionIdRef.current,
        gameId: 'logic-quest',
        difficulty,
        score: finalScore,
        correct: c,
        incorrect: inc,
        totalQuestions: Math.max(1, puzzles.length),
        avgResponseMs: avgMs,
        durationSec: Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)),
        maxStreak: ms,
        completedLevel: difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1,
        outcome,
        hintsUsed: hu,
        topicId: selectedTopic?.id,
        topicTitle: selectedTopic?.title,
        subjectName: selectedTopic?.subject,
        levelLabel: selectedTopic?.levelLabel,
      });
      setReward(res);
      setPhase('ROUND_SUMMARY');
      if (outcome === 'timeout') sfx.timeout();
      else sfx.victory();
    },
    [difficulty, onComplete, puzzles.length, selectedTopic],
  );

  const startRound = useCallback(() => {
    sessionIdRef.current = generateSessionId('logic-quest');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    qStartRef.current = Date.now();
    respTimesRef.current = [];
    aiHint.reset();
    setPuzzles(selectedTopic ? generateLogicPuzzlesForTopic(selectedTopic, difficulty, 7) : pickRound(difficulty));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setIncorrect(0);
    setPicked(null);
    setHintsUsed(0);
    setTimeLeft(difficulty === 'easy' ? 120 : difficulty === 'medium' ? 105 : 90);
    setReward(null);
    setPhase('PLAYING');
  }, [aiHint, difficulty, selectedTopic]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((p) => (p <= 1 ? 0 : p - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0 && !submittedRef.current) {
      finishRound('timeout', score, correct, incorrect, maxStreak, hintsUsed);
    }
  }, [phase, timeLeft, score, correct, incorrect, maxStreak, hintsUsed, finishRound]);

  const selectOption = useCallback(
    (optIdx: number) => {
      if (phase !== 'PLAYING' || !current || picked !== null || submittedRef.current) return;
      const elapsed = Date.now() - qStartRef.current;
      respTimesRef.current.push(elapsed);
      setPicked(optIdx);

      const ok = optIdx === current.correctIdx;
      const nextStreak = ok ? streak + 1 : 0;
      const pts = ok ? (difficulty === 'hard' ? 100 : difficulty === 'medium' ? 85 : 70) + nextStreak * 12 : 0;
      setCorrect((c) => (ok ? c + 1 : c));
      setIncorrect((inc) => (ok ? inc : inc + 1));
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setScore((s) => s + pts);

      if (ok) {
        if (nextStreak >= 3) sfx.streak();
        else sfx.correct();
      } else {
        sfx.wrong();
      }
    },
    [phase, current, picked, streak, difficulty],
  );

  const handleNext = useCallback(() => {
    if (picked === null) return;
    sfx.click();
    if (idx + 1 >= puzzles.length) {
      finishRound(correct >= 5 ? 'victory' : 'completed', score, correct, incorrect, maxStreak, hintsUsed);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      aiHint.reset();
      qStartRef.current = Date.now();
    }
  }, [picked, idx, puzzles.length, finishRound, correct, score, incorrect, maxStreak, hintsUsed, aiHint]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'PLAYING') setPhase('PAUSED');
      else if (e.key === 'Escape' && phase === 'PAUSED') setPhase('PLAYING');
      else if (phase === 'PLAYING' && picked === null && current) {
        const i = ['1', '2', '3', '4'].indexOf(e.key);
        if (i !== -1) selectOption(i);
      } else if (phase === 'PLAYING' && picked !== null && e.key === 'Enter') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, picked, current, selectOption, handleNext]);

  return (
    <GameShell
      game={game}
      phase={phase}
      difficulty={difficulty}
      onSelectDifficulty={setDifficulty}
      hardUnlocked={hardUnlocked}
      bestScore={bestScore}
      score={score}
      streak={streak}
      level={difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1}
      timeLeft={timeLeft}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onStart={startRound}
      onPause={() => setPhase('PAUSED')}
      onResume={() => {
        qStartRef.current = Date.now();
        setPhase('PLAYING');
      }}
      onRestart={startRound}
      onExit={onExit}
      onOpenLibrary={onOpenLibrary}
      selectedTopic={selectedTopic}
      onOpenTopics={onOpenTopics}
      reward={reward}
      canRequestAiHint={phase === 'PLAYING' && Boolean(current) && picked === null}
      aiHintLoading={aiHint.loading}
      aiHintText={aiHint.hintText}
      aiHintError={aiHint.error}
      onRequestAiHint={() => {
        if (!current) return;
        setHintsUsed((h) => h + 1);
        const topicContext = selectedTopic ? ` · Topic: ${selectedTopic.title}` : '';
        aiHint.requestHint(game.title, current.prompt, `Puzzle type: ${current.kind}${topicContext}`);
      }}
    >
      {current && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between text-sm font-semibold text-[#52607D]">
            <span>
              Puzzle {idx + 1} of {puzzles.length} · {current.kind}
            </span>
            <span className="capitalize">{current.difficulty} tier</span>
          </div>

          <div className="mb-7 h-3 w-full overflow-hidden rounded-full border-2 border-[#172038] bg-slate-100">
            <div
              className="h-full bg-[#10B981] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${(idx + (picked !== null ? 1 : 0)) / Math.max(1, puzzles.length)})` }}
            />
          </div>

          <div className="rounded-3xl border-2 border-[#172038] bg-emerald-50 p-6 text-center sm:p-8">
            <p className="font-display text-2xl font-extrabold leading-snug text-[#172038] sm:text-3xl">
              {current.prompt}
            </p>
            {current.clue && (
              <p className="mt-2 text-xs font-medium text-emerald-800">Clue: {current.clue}</p>
            )}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {current.options.map((opt, i) => {
              const isCorrect = picked !== null && i === current.correctIdx;
              const isWrong = picked === i && i !== current.correctIdx;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => selectOption(i)}
                  className={`arcade-btn flex min-h-[58px] items-center justify-start gap-3 rounded-2xl px-5 py-3.5 text-left text-base font-bold cursor-pointer ${
                    isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isWrong
                        ? 'bg-rose-500 text-white'
                        : 'bg-white text-[#172038] hover:bg-amber-50'
                  }`}
                >
                  <span className="font-mono text-xs opacity-65">{i + 1}.</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 text-sm text-[#172038]">
                {picked === current.correctIdx ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                )}
                <span>{current.explanation}</span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="arcade-btn rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap shrink-0"
              >
                {idx + 1 >= puzzles.length ? 'Finish' : 'Next Puzzle'}
              </button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
