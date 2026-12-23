import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateWordTasksForTopic } from '../lib/topicContent';
import { useAiHint } from '../lib/useAiHint';
import GameShell, { ShellPhase } from '../components/GameShell';

type WordTask =
  | {
      id: string;
      mode: 'unscramble';
      difficulty: Difficulty;
      word: string;
      scrambled: string;
      hint: string;
      definition: string;
    }
  | {
      id: string;
      mode: 'missing';
      difficulty: Difficulty;
      word: string;
      masked: string;
      hint: string;
      definition: string;
    }
  | {
      id: string;
      mode: 'vocab';
      difficulty: Difficulty;
      word: string;
      prompt: string;
      options: string[];
      correctIdx: number;
      hint: string;
      definition: string;
    };

function scrambleWord(word: string): string {
  const letters = word.split('');
  let out = word;
  for (let attempt = 0; attempt < 8 && out === word; attempt++) {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    out = letters.join('');
  }
  return out;
}

const WORD_TASKS: WordTask[] = [
  // Easy
  { id: 'w1', mode: 'unscramble', difficulty: 'easy', word: 'PLANET', scrambled: 'LANPET', hint: 'Orbits a star in space.', definition: 'A large celestial body orbiting a star.' },
  { id: 'w2', mode: 'missing', difficulty: 'easy', word: 'ENERGY', masked: 'E N _ R _ Y', hint: 'The ability to do work.', definition: 'Power derived from physical or chemical resources.' },
  { id: 'w3', mode: 'vocab', difficulty: 'easy', word: 'CURIOUS', prompt: 'What does "curious" mean?', options: ['Eager to learn or know', 'Sleepy and tired', 'Afraid of heights', 'Extremely loud'], correctIdx: 0, hint: 'Think of someone asking many questions.', definition: 'Having a strong desire to investigate and learn.' },
  { id: 'w4', mode: 'unscramble', difficulty: 'easy', word: 'BRIDGE', scrambled: 'GREDIB', hint: 'Connects two sides across water.', definition: 'A structure built over an obstacle like a river.' },
  { id: 'w5', mode: 'missing', difficulty: 'easy', word: 'SYSTEM', masked: 'S _ S T _ M', hint: 'Parts working together as a whole.', definition: 'A set of connected things forming a complex whole.' },
  { id: 'w6', mode: 'vocab', difficulty: 'easy', word: 'OBSERVE', prompt: 'Choose the closest synonym for "observe".', options: ['Ignore', 'Notice carefully', 'Forget quickly', 'Scatter'], correctIdx: 1, hint: 'Scientists do this during experiments.', definition: 'To watch or examine something closely.' },
  // Medium
  { id: 'w7', mode: 'unscramble', difficulty: 'medium', word: 'PATTERN', scrambled: 'TRENPAT', hint: 'A repeated decorative or logical design.', definition: 'A repeated or regular arrangement of elements.' },
  { id: 'w8', mode: 'missing', difficulty: 'medium', word: 'GRAVITY', masked: 'G R _ V _ T _', hint: 'Keeps planets in orbit and feet on the ground.', definition: 'The attractive force between objects with mass.' },
  { id: 'w9', mode: 'vocab', difficulty: 'medium', word: 'RESILIENT', prompt: 'What best describes a "resilient" learner?', options: ['Quits after one mistake', 'Bounces back from setbacks', 'Avoids new topics', 'Memorizes without thinking'], correctIdx: 1, hint: 'Think of something flexible that springs back.', definition: 'Able to recover quickly from difficulties.' },
  { id: 'w10', mode: 'unscramble', difficulty: 'medium', word: 'SCIENCE', scrambled: 'CNESICE', hint: 'Study of the natural world by testing.', definition: 'Systematic study of the physical and natural world.' },
  { id: 'w11', mode: 'missing', difficulty: 'medium', word: 'JOURNAL', masked: 'J _ U R _ _ L', hint: 'A notebook for recording daily thoughts.', definition: 'A written record of observations or experiences.' },
  { id: 'w12', mode: 'vocab', difficulty: 'medium', word: 'CONCISE', prompt: 'If an explanation is "concise", it is:', options: ['Long and repetitive', 'Short and clear', 'Hard to read', 'Written in code'], correctIdx: 1, hint: 'Uses just enough words to be understood.', definition: 'Giving a lot of information clearly in few words.' },
  // Hard
  { id: 'w13', mode: 'unscramble', difficulty: 'hard', word: 'ALGORITHM', scrambled: 'MTHIROGLA', hint: 'Step-by-step recipe a computer follows.', definition: 'A precise sequence of steps to solve a problem.' },
  { id: 'w14', mode: 'missing', difficulty: 'hard', word: 'HYPOTHESIS', masked: 'H _ P _ T H _ S _ S', hint: 'A testable scientific prediction.', definition: 'A proposed explanation tested by experiment.' },
  { id: 'w15', mode: 'vocab', difficulty: 'hard', word: 'ANALOGY', prompt: 'What is an "analogy"?', options: ['A spelling error', 'A comparison showing similarity', 'A type of graph', 'A hidden password'], correctIdx: 1, hint: 'Example: "The brain is like a computer."', definition: 'A comparison between two things to clarify an idea.' },
  { id: 'w16', mode: 'unscramble', difficulty: 'hard', word: 'SYNTHESIS', scrambled: 'SISENYHT', hint: 'Combining parts into a new whole.', definition: 'The combination of ideas or parts into a unified whole.' },
  { id: 'w17', mode: 'missing', difficulty: 'hard', word: 'SYMMETRY', masked: 'S _ M M _ T _ Y', hint: 'Balanced proportions on opposite sides.', definition: 'Exact correspondence of shape across a dividing line.' },
  { id: 'w18', mode: 'vocab', difficulty: 'hard', word: 'AMBIGUOUS', prompt: 'An "ambiguous" clue is one that:', options: ['Has only one clear answer', 'Can be interpreted multiple ways', 'Uses only numbers', 'Is proven false'], correctIdx: 1, hint: 'Opposite of crystal-clear.', definition: 'Open to more than one interpretation.' },
];

function buildWordRound(diff: Difficulty): WordTask[] {
  const exact = WORD_TASKS.filter((w) => w.difficulty === diff);
  const pool = [
    ...exact.sort(() => Math.random() - 0.5),
    ...WORD_TASKS.filter((w) => w.difficulty !== diff).sort(() => Math.random() - 0.5),
  ];
  return pool.slice(0, 6).map((item) =>
    item.mode === 'unscramble' ? { ...item, scrambled: scrambleWord(item.word) } : item,
  );
}

interface WordWizardProps {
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

export default function WordWizard({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: WordWizardProps) {
  const game = GAME_BY_ID['word-wizard'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [tasks, setTasks] = useState<WordTask[]>([]);
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [hintShown, setHintShown] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(110);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [reward, setReward] = useState<RewardSummary | null>(null);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const qStartRef = useRef(0);
  const respTimesRef = useRef<number[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const aiHint = useAiHint();

  const current = tasks[idx];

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
        gameId: 'word-wizard',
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
    sessionIdRef.current = generateSessionId('word-wizard');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    qStartRef.current = Date.now();
    respTimesRef.current = [];
    aiHint.reset();
    setTasks(selectedTopic ? generateWordTasksForTopic(selectedTopic, difficulty, 6) : buildWordRound(difficulty));
    setIdx(0);
    setTyped('');
    setHintShown(false);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setIncorrect(0);
    setHintsUsed(0);
    setFeedback(null);
    setReward(null);
    setTimeLeft(difficulty === 'easy' ? 120 : difficulty === 'medium' ? 110 : 100);
    setPhase('PLAYING');
  }, [aiHint, difficulty, selectedTopic]);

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

  useEffect(() => {
    if (phase === 'PLAYING' && current && current.mode !== 'vocab' && !feedback) {
      inputRef.current?.focus();
    }
  }, [phase, current, idx, feedback]);

  const recordOutcome = (ok: boolean, detail: string) => {
    const elapsed = Date.now() - qStartRef.current;
    respTimesRef.current.push(elapsed);
    const nextStreak = ok ? streak + 1 : 0;
    const penalty = hintShown ? 20 : 0;
    const base = difficulty === 'hard' ? 105 : difficulty === 'medium' ? 90 : 75;
    const pts = ok ? Math.max(25, base + nextStreak * 12 - penalty) : 0;

    setCorrect((c) => (ok ? c + 1 : c));
    setIncorrect((inc) => (ok ? inc : inc + 1));
    setStreak(nextStreak);
    setMaxStreak((m) => Math.max(m, nextStreak));
    setScore((s) => s + pts);
    setFeedback({
      ok,
      text: ok ? `Correct! +${pts} pts${hintShown ? ' (−20 hint penalty)' : ''} · ${detail}` : `${detail}`,
    });
    if (ok) {
      if (nextStreak >= 3) sfx.streak();
      else sfx.correct();
    } else {
      sfx.wrong();
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!current || current.mode === 'vocab' || feedback) return;
    const clean = typed.trim().toUpperCase();
    if (!clean) return;
    const ok = clean === current.word.toUpperCase();
    recordOutcome(ok, `${current.word}: ${current.definition}`);
  };

  const handleVocabPick = (optIdx: number) => {
    if (!current || current.mode !== 'vocab' || feedback) return;
    const ok = optIdx === current.correctIdx;
    recordOutcome(ok, `${current.word}: ${current.definition}`);
  };

  const handleNext = () => {
    sfx.click();
    if (idx + 1 >= tasks.length) {
      finishRound(correct >= 5 ? 'victory' : 'completed', score, correct, incorrect, maxStreak, hintsUsed);
    } else {
      setIdx((i) => i + 1);
      setTyped('');
      setHintShown(false);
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
          current.mode === 'vocab' ? current.prompt : `Word puzzle (${current.mode}): ${current.definition}`,
          `Length: ${current.word.length} letters${topicContext}`,
        );
      }}
    >
      {current && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between text-sm font-semibold text-[#52607D]">
            <span>
              Word {idx + 1} of {tasks.length} ·{' '}
              {current.mode === 'unscramble'
                ? 'Unscramble'
                : current.mode === 'missing'
                  ? 'Missing Letters'
                  : 'Vocabulary Quiz'}
            </span>
            {!hintShown && !feedback && (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setHintShown(true);
                  setHintsUsed((h) => h + 1);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-pink-700 hover:underline cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Show Hint (−20 pts)</span>
              </button>
            )}
          </div>

          <div className="mb-7 h-3 w-full overflow-hidden rounded-full border-2 border-[#172038] bg-slate-100">
            <div
              className="h-full bg-[#EC4899] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${(idx + (feedback ? 1 : 0)) / Math.max(1, tasks.length)})` }}
            />
          </div>

          <div className="rounded-3xl border-2 border-[#172038] bg-pink-50 p-6 text-center sm:p-8">
            {current.mode === 'unscramble' && (
              <>
                <div className="text-xs font-semibold text-pink-700">Unscramble the letters</div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {current.scrambled.split('').map((ch, i) => (
                    <button
                      key={`${ch}-${i}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => setTyped((t) => (t.length < current.word.length ? t + ch : t))}
                      className="arcade-btn flex h-12 w-11 items-center justify-center rounded-xl bg-white font-mono text-xl font-extrabold text-[#172038] cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </>
            )}

            {current.mode === 'missing' && (
              <>
                <div className="text-xs font-semibold text-pink-700">Type the complete word</div>
                <div className="mt-3 font-mono text-3xl font-extrabold tracking-widest text-[#172038] sm:text-4xl">
                  {current.masked}
                </div>
              </>
            )}

            {current.mode === 'vocab' && (
              <>
                <div className="text-xs font-semibold text-pink-700">Vocabulary check</div>
                <div className="mt-2 font-display text-2xl font-extrabold text-[#172038] sm:text-3xl">
                  {current.prompt}
                </div>
              </>
            )}

            {hintShown && (
              <p className="mt-4 text-xs font-semibold text-amber-800">
                Built-in Hint: {current.hint}
              </p>
            )}
          </div>

          {current.mode === 'vocab' ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {current.options.map((opt, i) => {
                const isCorrect = feedback && i === current.correctIdx;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleVocabPick(i)}
                    className={`arcade-btn flex min-h-[58px] items-center gap-3 rounded-2xl px-5 py-3 text-left text-sm font-bold cursor-pointer ${
                      isCorrect ? 'bg-emerald-500 text-white' : 'bg-white text-[#172038] hover:bg-amber-50'
                    }`}
                  >
                    <span className="font-mono text-xs opacity-65">{i + 1}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleTextSubmit} className="mx-auto mt-6 flex max-w-md gap-3">
              <input
                ref={inputRef}
                type="text"
                value={typed}
                disabled={Boolean(feedback)}
                onChange={(e) => setTyped(e.target.value.toUpperCase())}
                placeholder="Type the word…"
                aria-label="Type your word answer"
                className="flex-1 rounded-2xl border-2 border-[#172038] bg-white px-4 py-3.5 font-mono text-lg font-bold uppercase tracking-wider text-[#172038]"
              />
              <button
                type="submit"
                disabled={Boolean(feedback) || typed.trim() === ''}
                className="arcade-btn rounded-2xl bg-[#FACC15] px-6 py-3.5 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
              >
                Submit
              </button>
            </form>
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
                {idx + 1 >= tasks.length ? 'Finish' : 'Next Word'}
              </button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
