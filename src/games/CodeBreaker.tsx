import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, XCircle } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateCodeTasksForTopic } from '../lib/topicContent';
import { useAiHint } from '../lib/useAiHint';
import GameShell, { ShellPhase } from '../components/GameShell';

type CodeTask =
  | {
      id: string;
      mode: 'output' | 'bug';
      difficulty: Difficulty;
      title: string;
      snippet: string;
      options: string[];
      correctIdx: number;
      explanation: string;
    }
  | {
      id: string;
      mode: 'sequence';
      difficulty: Difficulty;
      title: string;
      stepsInOrder: string[];
      explanation: string;
    };

const CODE_BANK: CodeTask[] = [
  // Easy
  {
    id: 'c1',
    mode: 'output',
    difficulty: 'easy',
    title: 'What will this pseudocode print?',
    snippet: `x = 4\ny = x + 3\nprint(y * 2)`,
    options: ['7', '11', '14', '16'],
    correctIdx: 2,
    explanation: 'x is 4, so y becomes 7. Printing y * 2 gives 14.',
  },
  {
    id: 'c2',
    mode: 'sequence',
    difficulty: 'easy',
    title: 'Arrange the steps to make a cup of tea:',
    stepsInOrder: [
      '1. Fill kettle with water',
      '2. Boil the water',
      '3. Pour hot water over tea bag',
      '4. Steep and remove bag',
    ],
    explanation: 'Algorithms must run in logical order so each prerequisite finishes first.',
  },
  {
    id: 'c3',
    mode: 'bug',
    difficulty: 'easy',
    title: 'Which line causes the loop to never stop?',
    snippet: `1: count = 1\n2: while count <= 5:\n3:   print(count)\n4:   count = count - 1`,
    options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'],
    correctIdx: 3,
    explanation: 'Line 4 subtracts 1 instead of adding 1, so count stays ≤ 5 forever (infinite loop).',
  },
  {
    id: 'c4',
    mode: 'output',
    difficulty: 'easy',
    title: 'What value is stored in total?',
    snippet: `total = 0\nfor i in [2, 3, 5]:\n  total = total + i\nprint(total)`,
    options: ['5', '7', '10', '30'],
    correctIdx: 2,
    explanation: 'The loop adds 2 + 3 + 5 = 10 to total.',
  },
  // Medium
  {
    id: 'c5',
    mode: 'output',
    difficulty: 'medium',
    title: 'Trace the conditional branch:',
    snippet: `score = 72\nif score >= 85:\n  grade = "A"\nelse if score >= 70:\n  grade = "B"\nelse:\n  grade = "C"\nprint(grade)`,
    options: ['A', 'B', 'C', 'Error'],
    correctIdx: 1,
    explanation: '72 is less than 85, so the first branch skips. It is ≥ 70, so grade becomes "B".',
  },
  {
    id: 'c6',
    mode: 'sequence',
    difficulty: 'medium',
    title: 'Order these steps to find the largest number in a list:',
    stepsInOrder: [
      'Set maxVal to the first item',
      'Loop through remaining items',
      'If current > maxVal, update maxVal',
      'Return maxVal after loop ends',
    ],
    explanation: 'Initializing maxVal first prevents issues with negative numbers before scanning.',
  },
  {
    id: 'c7',
    mode: 'bug',
    difficulty: 'medium',
    title: 'Why does swap(a, b) fail to swap the values?',
    snippet: `1: a = 5\n2: b = 9\n3: a = b\n4: b = a`,
    options: [
      'Missing temp variable before Line 3',
      'b must be set to 0 first',
      'Line 1 cannot hold odd numbers',
      'Line 4 needs print()',
    ],
    correctIdx: 0,
    explanation: 'Overwriting a in Line 3 loses 5 forever. Save temp = a before assigning a = b.',
  },
  {
    id: 'c8',
    mode: 'output',
    difficulty: 'medium',
    title: 'What does this loop print?',
    snippet: `n = 1\nrepeat 3 times:\n  n = n * 2\nprint(n)`,
    options: ['4', '6', '8', '9'],
    correctIdx: 2,
    explanation: 'Doubling 1 three times produces 2 → 4 → 8.',
  },
  // Hard
  {
    id: 'c9',
    mode: 'output',
    difficulty: 'hard',
    title: 'What does mystery(4) return?',
    snippet: `function mystery(n):\n  if n <= 1:\n    return 1\n  return n + mystery(n - 1)`,
    options: ['4', '7', '10', '24'],
    correctIdx: 2,
    explanation: 'Recursion sums 4 + 3 + 2 + 1 = 10.',
  },
  {
    id: 'c10',
    mode: 'bug',
    difficulty: 'hard',
    title: 'Binary search requires what precondition to work correctly?',
    snippet: `low = 0, high = len(arr) - 1\nwhile low <= high:\n  mid = floor((low + high) / 2)`,
    options: [
      'arr must be sorted',
      'arr must have even length',
      'arr must contain no zeros',
      'arr must be reversed',
    ],
    correctIdx: 0,
    explanation: 'Binary search discards half the array each step, which only works when arr is sorted.',
  },
  {
    id: 'c11',
    mode: 'sequence',
    difficulty: 'hard',
    title: 'Sequence a safe password validation flow:',
    stepsInOrder: [
      'Receive user input string',
      'Check minimum length requirement',
      'Hash the password with salt',
      'Compare hash against stored value',
    ],
    explanation: 'Always validate length first, then hash and compare securely instead of storing plain text.',
  },
  {
    id: 'c12',
    mode: 'output',
    difficulty: 'hard',
    title: 'Count how many times "ping" prints:',
    snippet: `for i from 1 to 3:\n  for j from 1 to i:\n    print("ping")`,
    options: ['3', '5', '6', '9'],
    correctIdx: 2,
    explanation: 'Inner loop runs 1 + 2 + 3 = 6 times total.',
  },
];

function buildCodeRound(diff: Difficulty): CodeTask[] {
  const exact = CODE_BANK.filter((c) => c.difficulty === diff);
  const rest = CODE_BANK.filter((c) => c.difficulty !== diff).sort(() => Math.random() - 0.5);
  return [...exact.sort(() => Math.random() - 0.5), ...rest].slice(0, 6);
}

interface CodeBreakerProps {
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

export default function CodeBreaker({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: CodeBreakerProps) {
  const game = GAME_BY_ID['code-breaker'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [tasks, setTasks] = useState<CodeTask[]>([]);
  const [idx, setIdx] = useState(0);
  const [seqOrder, setSeqOrder] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [reward, setReward] = useState<RewardSummary | null>(null);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const qStartRef = useRef(0);
  const respTimesRef = useRef<number[]>([]);
  const aiHint = useAiHint();

  const current = tasks[idx];

  const prepareSequence = useCallback((task: CodeTask | undefined) => {
    if (!task || task.mode !== 'sequence') {
      setSeqOrder([]);
      return;
    }
    let shuffled = [...task.stepsInOrder];
    for (let k = 0; k < 6; k++) {
      shuffled.sort(() => Math.random() - 0.5);
      if (shuffled.some((s, i) => s !== task.stepsInOrder[i])) break;
    }
    setSeqOrder(shuffled);
  }, []);

  const finishRound = useCallback(
    (
      outcome: 'victory' | 'completed' | 'timeout',
      fs: number,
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
        gameId: 'code-breaker',
        difficulty,
        score: fs,
        correct: c,
        incorrect: inc,
        totalQuestions: Math.max(1, tasks.length),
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
    [difficulty, onComplete, selectedTopic, tasks.length],
  );

  const startRound = useCallback(() => {
    const list = selectedTopic
      ? generateCodeTasksForTopic(selectedTopic, difficulty, 6)
      : buildCodeRound(difficulty);
    sessionIdRef.current = generateSessionId('code-breaker');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    qStartRef.current = Date.now();
    respTimesRef.current = [];
    aiHint.reset();
    setTasks(list);
    setIdx(0);
    prepareSequence(list[0]);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setIncorrect(0);
    setHintsUsed(0);
    setFeedback(null);
    setReward(null);
    setTimeLeft(difficulty === 'easy' ? 135 : difficulty === 'medium' ? 120 : 105);
    setPhase('PLAYING');
  }, [aiHint, difficulty, prepareSequence, selectedTopic]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => setTimeLeft((p) => (p <= 1 ? 0 : p - 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0 && !submittedRef.current) {
      finishRound('timeout', score, correct, incorrect, maxStreak, hintsUsed);
    }
  }, [phase, timeLeft, score, correct, incorrect, maxStreak, hintsUsed, finishRound]);

  const recordOutcome = (ok: boolean, detail: string) => {
    respTimesRef.current.push(Date.now() - qStartRef.current);
    const nextStreak = ok ? streak + 1 : 0;
    const pts = ok ? (difficulty === 'hard' ? 120 : difficulty === 'medium' ? 100 : 85) + nextStreak * 15 : 0;
    setCorrect((c) => (ok ? c + 1 : c));
    setIncorrect((inc) => (ok ? inc : inc + 1));
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setScore((s) => s + pts);
    setFeedback({ ok, text: ok ? `Correct! +${pts} pts · ${detail}` : detail });
    if (ok) {
      if (nextStreak >= 3) sfx.streak();
      else sfx.correct();
    } else {
      sfx.wrong();
    }
  };

  const handleChoice = (optIdx: number) => {
    if (!current || current.mode === 'sequence' || feedback) return;
    recordOutcome(optIdx === current.correctIdx, current.explanation);
  };

  const moveStep = (fromIdx: number, delta: number) => {
    if (feedback) return;
    const toIdx = fromIdx + delta;
    if (toIdx < 0 || toIdx >= seqOrder.length) return;
    sfx.click();
    const copy = [...seqOrder];
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    setSeqOrder(copy);
  };

  const checkSequence = () => {
    if (!current || current.mode !== 'sequence' || feedback) return;
    const ok = seqOrder.every((s, i) => s === current.stepsInOrder[i]);
    recordOutcome(ok, current.explanation);
  };

  const handleNext = () => {
    sfx.click();
    if (idx + 1 >= tasks.length) {
      finishRound(correct >= 5 ? 'victory' : 'completed', score, correct, incorrect, maxStreak, hintsUsed);
    } else {
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      prepareSequence(tasks[nextIdx]);
      setFeedback(null);
      aiHint.reset();
      qStartRef.current = Date.now();
    }
  };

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
      canRequestAiHint={phase === 'PLAYING' && Boolean(current) && !feedback}
      aiHintLoading={aiHint.loading}
      aiHintText={aiHint.hintText}
      aiHintError={aiHint.error}
      onRequestAiHint={() => {
        if (!current) return;
        setHintsUsed((h) => h + 1);
        const topicContext = selectedTopic ? ` · Topic: ${selectedTopic.title}` : '';
        aiHint.requestHint(
          game.title,
          current.mode === 'sequence'
            ? `${current.title} Steps: ${seqOrder.join(' | ')}`
            : `${current.title}\n${current.snippet}`,
          `Mode: ${current.mode}${topicContext}`,
        );
      }}
    >
      {current && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between text-sm font-semibold text-[#52607D]">
            <span>
              Challenge {idx + 1} of {tasks.length} ·{' '}
              {current.mode === 'output'
                ? 'Trace Output'
                : current.mode === 'bug'
                  ? 'Find the Bug'
                  : 'Algorithm Order'}
            </span>
            <span className="capitalize">{current.difficulty}</span>
          </div>

          <div className="mb-7 h-3 w-full overflow-hidden rounded-full border-2 border-[#172038] bg-slate-100">
            <div
              className="h-full bg-[#06B6D4] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${(idx + (feedback ? 1 : 0)) / Math.max(1, tasks.length)})` }}
            />
          </div>

          <h3 className="font-display text-2xl font-extrabold text-[#172038]">{current.title}</h3>

          {current.mode !== 'sequence' ? (
            <>
              <pre className="mt-4 overflow-x-auto rounded-2xl border-2 border-[#172038] bg-[#172038] p-5 font-mono text-sm leading-relaxed text-cyan-100 sm:text-base">
                <code>{current.snippet}</code>
              </pre>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {current.options.map((opt, i) => {
                  const isCorrect = feedback && i === current.correctIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleChoice(i)}
                      className={`arcade-btn flex min-h-[56px] items-center gap-3 rounded-2xl px-5 py-3 text-left text-sm font-bold cursor-pointer ${
                        isCorrect ? 'bg-emerald-500 text-white' : 'bg-white text-[#172038] hover:bg-cyan-50'
                      }`}
                    >
                      <span className="font-mono text-xs opacity-65">{i + 1}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mt-4 space-y-2.5">
              {seqOrder.map((step, i) => (
                <div
                  key={step}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#172038] bg-cyan-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3 text-sm font-semibold text-[#172038]">
                    <span className="font-mono text-xs font-bold text-cyan-800">{i + 1}.</span>
                    <span>{step.replace(/^\d+\.\s*/, '')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(feedback) || i === 0}
                      onClick={() => moveStep(i, -1)}
                      aria-label="Move step up"
                      className="arcade-btn flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#172038] cursor-pointer"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(feedback) || i === seqOrder.length - 1}
                      onClick={() => moveStep(i, 1)}
                      aria-label="Move step down"
                      className="arcade-btn flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#172038] cursor-pointer"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              {!feedback && (
                <button
                  type="button"
                  onClick={checkSequence}
                  className="arcade-btn mt-3 w-full rounded-2xl bg-[#FACC15] px-5 py-3 text-sm font-extrabold text-[#172038] cursor-pointer"
                >
                  Check Sequence
                </button>
              )}
            </div>
          )}

          {feedback && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 text-sm text-[#172038]">
                {feedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                )}
                <span>{feedback.text}</span>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="arcade-btn rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap shrink-0"
              >
                {idx + 1 >= tasks.length ? 'Finish' : 'Next Challenge'}
              </button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
