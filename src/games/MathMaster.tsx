import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Keyboard, ListChecks, XCircle } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateMathQuestionsForTopic } from '../lib/topicContent';
import { useAiHint } from '../lib/useAiHint';
import GameShell, { ShellPhase } from '../components/GameShell';

interface MathQuestion {
  expression: string;
  answer: number;
  choices: number[];
  explanation: string;
  opName: string;
}

const TOTAL_QUESTIONS = 10;

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion(diff: Difficulty, idx: number): MathQuestion {
  const tier = diff === 'easy' ? 1 : diff === 'medium' ? 2 : 3;
  const ops = tier === 1 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
  const op = ops[randInt(0, ops.length - 1)];

  let a = 0;
  let b = 0;
  let answer = 0;
  let explanation = '';
  let opName = 'Addition';

  if (op === '+') {
    const scale = tier * 12 + idx * 3;
    a = randInt(3 + tier * 2, 12 + scale);
    b = randInt(2 + tier * 2, 10 + scale);
    answer = a + b;
    opName = 'Addition';
    explanation = `${a} + ${b} = ${answer}.`;
  } else if (op === '-') {
    const scale = tier * 10 + idx * 2;
    b = randInt(2 + tier, 10 + scale);
    answer = randInt(3, 18 + scale);
    a = answer + b;
    opName = 'Subtraction';
    explanation = `${a} − ${b} = ${answer} (check: ${answer} + ${b} = ${a}).`;
  } else if (op === '×') {
    const maxFactor = tier === 1 ? 8 : tier === 2 ? 12 : 15;
    a = randInt(2, maxFactor);
    b = randInt(2, tier === 3 ? 12 : maxFactor);
    answer = a * b;
    opName = 'Multiplication';
    explanation = `${a} × ${b} = ${answer}.`;
  } else {
    const maxDiv = tier === 2 ? 10 : 12;
    b = randInt(2, maxDiv);
    answer = randInt(2, maxDiv + Math.floor(idx / 2));
    a = b * answer;
    opName = 'Division';
    explanation = `${a} ÷ ${b} = ${answer} because ${b} × ${answer} = ${a}.`;
  }

  const choiceSet = new Set<number>([answer]);
  while (choiceSet.size < 4) {
    const spread = Math.max(2, Math.round(Math.abs(answer) * 0.2) + tier * 2);
    const candidate = answer + randInt(-spread, spread);
    if (candidate >= 0 && candidate !== answer) {
      choiceSet.add(candidate);
    }
  }
  const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);

  return {
    expression: `${a} ${op} ${b}`,
    answer,
    choices,
    explanation,
    opName,
  };
}

interface MathMasterProps {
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

export default function MathMaster({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: MathMasterProps) {
  const game = GAME_BY_ID['math-master'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [answerMode, setAnswerMode] = useState<'choice' | 'typed'>('choice');
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [typedValue, setTypedValue] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; picked?: number } | null>(null);
  const [reward, setReward] = useState<RewardSummary | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const questionStartRef = useRef(0);
  const responseTimesRef = useRef<number[]>([]);
  const advanceTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const aiHint = useAiHint();

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const finishRound = useCallback(
    (
      outcome: 'completed' | 'victory' | 'timeout',
      finalScore: number,
      finalCorrect: number,
      finalIncorrect: number,
      finalMaxStreak: number,
      finalHints: number,
    ) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      clearAdvanceTimer();
      const totalQ = Math.max(finalCorrect + finalIncorrect, outcome === 'timeout' ? TOTAL_QUESTIONS : finalCorrect + finalIncorrect);
      const avgMs =
        responseTimesRef.current.length > 0
          ? responseTimesRef.current.reduce((a, b) => a + b, 0) / responseTimesRef.current.length
          : 0;
      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const res = onComplete({
        sessionId: sessionIdRef.current,
        gameId: 'math-master',
        difficulty,
        score: finalScore,
        correct: finalCorrect,
        incorrect: finalIncorrect,
        totalQuestions: Math.max(1, totalQ),
        avgResponseMs: avgMs,
        durationSec,
        maxStreak: finalMaxStreak,
        completedLevel: Math.min(3, Math.floor(finalCorrect / 3) + 1),
        outcome,
        hintsUsed: finalHints,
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
    [difficulty, onComplete, selectedTopic],
  );

  const startRound = useCallback(() => {
    clearAdvanceTimer();
    const list = selectedTopic
      ? generateMathQuestionsForTopic(selectedTopic, difficulty, TOTAL_QUESTIONS)
      : Array.from({ length: TOTAL_QUESTIONS }, (_, i) => generateQuestion(difficulty, i));
    const initialTime = difficulty === 'easy' ? 105 : difficulty === 'medium' ? 85 : 70;
    sessionIdRef.current = generateSessionId('math-master');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    questionStartRef.current = Date.now();
    responseTimesRef.current = [];
    aiHint.reset();
    setQuestions(list);
    setQIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setIncorrect(0);
    setHintsUsed(0);
    setTimeLeft(initialTime);
    setTypedValue('');
    setFeedback(null);
    setReward(null);
    setPhase('PLAYING');
  }, [aiHint, difficulty, selectedTopic]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0 && !submittedRef.current) {
      finishRound('timeout', score, correct, incorrect, maxStreak, hintsUsed);
    }
  }, [phase, timeLeft, score, correct, incorrect, maxStreak, hintsUsed, finishRound]);

  useEffect(() => () => clearAdvanceTimer(), []);

  useEffect(() => {
    if (phase === 'PLAYING' && answerMode === 'typed' && !feedback) {
      inputRef.current?.focus();
    }
  }, [phase, answerMode, qIndex, feedback]);

  const currentQ = questions[qIndex];

  const submitAnswer = useCallback(
    (value: number) => {
      if (phase !== 'PLAYING' || !currentQ || feedback || submittedRef.current) return;
      const elapsed = Date.now() - questionStartRef.current;
      responseTimesRef.current.push(elapsed);

      const isOk = value === currentQ.answer;
      const nextCorrect = isOk ? correct + 1 : correct;
      const nextIncorrect = isOk ? incorrect : incorrect + 1;
      const nextStreak = isOk ? streak + 1 : 0;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);
      const speedBonus = isOk && elapsed < 4000 ? 15 : isOk && elapsed < 7000 ? 8 : 0;
      const diffBase = difficulty === 'hard' ? 75 : difficulty === 'medium' ? 60 : 50;
      const points = isOk ? diffBase + nextStreak * 10 + speedBonus : 0;
      const nextScore = score + points;

      setCorrect(nextCorrect);
      setIncorrect(nextIncorrect);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setScore(nextScore);

      if (isOk) {
        if (nextStreak >= 3) sfx.streak();
        else sfx.correct();
        setFeedback({
          ok: true,
          text: `Correct! +${points} pts · ${currentQ.explanation}`,
          picked: value,
        });
      } else {
        sfx.wrong();
        setShakeKey((k) => k + 1);
        setFeedback({
          ok: false,
          text: `Not quite — ${currentQ.explanation}`,
          picked: value,
        });
      }

      clearAdvanceTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (qIndex + 1 >= TOTAL_QUESTIONS) {
          finishRound(
            nextCorrect >= 8 ? 'victory' : 'completed',
            nextScore,
            nextCorrect,
            nextIncorrect,
            nextMaxStreak,
            hintsUsed,
          );
        } else {
          setQIndex((i) => i + 1);
          setFeedback(null);
          setTypedValue('');
          aiHint.reset();
          questionStartRef.current = Date.now();
        }
      }, isOk ? 900 : 1400);
    },
    [phase, currentQ, feedback, correct, incorrect, streak, maxStreak, score, difficulty, qIndex, hintsUsed, aiHint, finishRound],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'PLAYING') {
        setPhase('PAUSED');
      } else if (e.key === 'Escape' && phase === 'PAUSED') {
        setPhase('PLAYING');
      } else if (phase === 'PLAYING' && !feedback && answerMode === 'choice' && currentQ) {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentQ.choices[idx] !== undefined) {
          submitAnswer(currentQ.choices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, feedback, answerMode, currentQ, submitAnswer]);

  const handleTypedSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(typedValue.trim());
    if (typedValue.trim() === '' || Number.isNaN(num)) return;
    submitAnswer(num);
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
      level={Math.min(3, Math.floor(qIndex / 3) + 1)}
      timeLeft={timeLeft}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onStart={startRound}
      onPause={() => setPhase('PAUSED')}
      onResume={() => {
        questionStartRef.current = Date.now();
        setPhase('PLAYING');
      }}
      onRestart={startRound}
      onExit={() => {
        clearAdvanceTimer();
        onExit();
      }}
      onOpenLibrary={onOpenLibrary}
      selectedTopic={selectedTopic}
      onOpenTopics={onOpenTopics}
      reward={reward}
      canRequestAiHint={phase === 'PLAYING' && Boolean(currentQ) && !feedback}
      aiHintLoading={aiHint.loading}
      aiHintText={aiHint.hintText}
      aiHintError={aiHint.error}
      onRequestAiHint={() => {
        if (!currentQ) return;
        setHintsUsed((h) => h + 1);
        const topicContext = selectedTopic ? ` · Topic: ${selectedTopic.title}` : '';
        aiHint.requestHint(game.title, `What is ${currentQ.expression}?`, `Operation: ${currentQ.opName}${topicContext}`);
      }}
    >
      {currentQ && (
        <div>
          {/* Progress & answer mode switch */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-[#52607D] tabular-nums">
              Question {qIndex + 1} of {TOTAL_QUESTIONS} · {currentQ.opName}
            </div>
            <div className="inline-flex rounded-xl border-2 border-[#172038] bg-[#F4F7FF] p-1">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setAnswerMode('choice');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                  answerMode === 'choice' ? 'bg-[#172038] text-white' : 'text-[#52607D]'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>Choices</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setAnswerMode('typed');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                  answerMode === 'typed' ? 'bg-[#172038] text-white' : 'text-[#52607D]'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" />
                <span>Type</span>
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-8 h-3 w-full overflow-hidden rounded-full border-2 border-[#172038] bg-slate-100">
            <div
              className="h-full bg-[#2563EB] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${(qIndex + (feedback ? 1 : 0)) / TOTAL_QUESTIONS})` }}
            />
          </div>

          {/* Prompt */}
          <div
            key={`${qIndex}-${shakeKey}`}
            className={`mx-auto max-w-xl rounded-3xl border-2 border-[#172038] bg-blue-50 px-6 py-9 text-center ${
              feedback && !feedback.ok ? 'animate-shake' : ''
            }`}
          >
            <div className="text-xs font-semibold text-blue-700">Solve the expression</div>
            <div className="mt-2 font-mono text-5xl font-extrabold tracking-tight text-[#172038] sm:text-6xl tabular-nums">
              {currentQ.expression} = ?
            </div>
          </div>

          {/* Answer Input */}
          {answerMode === 'choice' ? (
            <div className="mx-auto mt-7 grid max-w-xl grid-cols-2 gap-3.5">
              {currentQ.choices.map((val, i) => {
                const isCorrectChoice = feedback && val === currentQ.answer;
                const isWrongPick = feedback && !feedback.ok && feedback.picked === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => submitAnswer(val)}
                    className={`arcade-btn flex min-h-[68px] items-center justify-center gap-3 rounded-2xl px-4 py-4 font-mono text-2xl font-extrabold tabular-nums cursor-pointer ${
                      isCorrectChoice
                        ? 'bg-emerald-500 text-white'
                        : isWrongPick
                          ? 'bg-rose-500 text-white'
                          : 'bg-white text-[#172038] hover:bg-amber-50'
                    }`}
                  >
                    <span className="text-xs font-bold opacity-60">{i + 1}.</span>
                    <span>{val}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleTypedSubmit} className="mx-auto mt-7 flex max-w-md gap-3">
              <input
                ref={inputRef}
                type="number"
                inputMode="numeric"
                value={typedValue}
                onChange={(e) => setTypedValue(e.target.value)}
                disabled={Boolean(feedback)}
                placeholder="Type answer…"
                aria-label="Type your numeric answer"
                className="flex-1 rounded-2xl border-2 border-[#172038] bg-white px-5 py-3.5 font-mono text-2xl font-bold text-[#172038] tabular-nums"
              />
              <button
                type="submit"
                disabled={Boolean(feedback) || typedValue.trim() === ''}
                className="arcade-btn rounded-2xl bg-[#FACC15] px-6 py-3.5 text-base font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
              >
                Check
              </button>
            </form>
          )}

          {/* Feedback banner */}
          {feedback && (
            <div
              role="status"
              className={`mx-auto mt-6 flex max-w-xl items-center gap-3 rounded-2xl border-2 border-[#172038] px-5 py-3.5 text-sm font-semibold ${
                feedback.ok
                  ? 'bg-emerald-50 text-emerald-900'
                  : 'bg-rose-50 text-rose-900'
              }`}
            >
              {feedback.ok ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
