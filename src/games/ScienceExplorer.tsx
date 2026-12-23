import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateScienceQuestionsForTopic } from '../lib/topicContent';
import { useAiHint } from '../lib/useAiHint';
import GameShell, { ShellPhase } from '../components/GameShell';

interface ScienceQuestion {
  id: string;
  branch: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const SCIENCE_BANK: ScienceQuestion[] = [
  // Easy
  { id: 's1', branch: 'Chemistry', difficulty: 'easy', prompt: 'What is the chemical symbol for Water?', options: ['O₂', 'CO₂', 'H₂O', 'NaCl'], correctIdx: 2, explanation: 'Each water molecule has two hydrogen atoms and one oxygen atom (H₂O).' },
  { id: 's2', branch: 'Astronomy', difficulty: 'easy', prompt: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correctIdx: 1, explanation: 'Iron oxide (rust) dust on Mars gives it a reddish surface.' },
  { id: 's3', branch: 'Biology', difficulty: 'easy', prompt: 'What gas do plants absorb during photosynthesis?', options: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Helium'], correctIdx: 2, explanation: 'Plants take in CO₂ and sunlight to create sugars and release oxygen.' },
  { id: 's4', branch: 'Physics', difficulty: 'easy', prompt: 'What force pulls dropped objects toward Earth?', options: ['Friction', 'Magnetism', 'Gravity', 'Inertia'], correctIdx: 2, explanation: 'Gravity attracts objects with mass toward one another.' },
  { id: 's5', branch: 'Biology', difficulty: 'easy', prompt: 'Which organ pumps blood throughout the human body?', options: ['Lungs', 'Heart', 'Liver', 'Kidneys'], correctIdx: 1, explanation: 'The heart is a muscular pump circulating oxygen-rich blood.' },
  { id: 's6', branch: 'Chemistry', difficulty: 'easy', prompt: 'At standard pressure, water freezes at:', options: ['−10°C', '0°C', '15°C', '100°C'], correctIdx: 1, explanation: '0°C (32°F) is the freezing point of pure water.' },
  // Medium
  { id: 's7', branch: 'Biology', difficulty: 'medium', prompt: 'Which part of a cell is often called its powerhouse?', options: ['Nucleus', 'Ribosome', 'Mitochondrion', 'Cell wall'], correctIdx: 2, explanation: 'Mitochondria convert nutrients into usable cellular energy (ATP).' },
  { id: 's8', branch: 'Physics', difficulty: 'medium', prompt: 'Which law explains why passengers lurch forward when a bus brakes?', options: ['Newton’s 1st Law (Inertia)', 'Ohm’s Law', 'Hooke’s Law', 'Boyle’s Law'], correctIdx: 0, explanation: 'An object in motion stays in motion unless acted on by a net external force.' },
  { id: 's9', branch: 'Chemistry', difficulty: 'medium', prompt: 'What is the approximate pH of pure neutral water?', options: ['3', '5', '7', '11'], correctIdx: 2, explanation: 'The pH scale runs 0–14, with 7 being neutral.' },
  { id: 's10', branch: 'Astronomy', difficulty: 'medium', prompt: 'What causes Earth’s seasons?', options: ['Distance from the Sun changing wildly', 'Tilt of Earth’s axis', 'Speed of the Moon', 'Solar eclipses'], correctIdx: 1, explanation: 'Earth’s 23.5° axial tilt changes how directly sunlight hits each hemisphere.' },
  { id: 's11', branch: 'Physics', difficulty: 'medium', prompt: 'Sound travels fastest through which medium?', options: ['Outer space', 'Air', 'Water', 'Steel'], correctIdx: 3, explanation: 'Particles are packed tightly in solids like steel, passing vibrations faster.' },
  { id: 's12', branch: 'Chemistry', difficulty: 'medium', prompt: 'Which subatomic particle carries a negative electric charge?', options: ['Proton', 'Neutron', 'Electron', 'Photon'], correctIdx: 2, explanation: 'Electrons orbit the nucleus and carry a −1 elementary charge.' },
  // Hard
  { id: 's13', branch: 'Physics', difficulty: 'hard', prompt: 'According to Ohm’s Law, voltage (V) equals:', options: ['I / R', 'I × R', 'R / I', 'I² + R'], correctIdx: 1, explanation: 'V = I × R (Voltage = Current × Resistance).' },
  { id: 's14', branch: 'Chemistry', difficulty: 'hard', prompt: 'Which element has the atomic number 6?', options: ['Oxygen', 'Carbon', 'Nitrogen', 'Boron'], correctIdx: 1, explanation: 'Carbon has 6 protons in its nucleus and forms the basis of organic chemistry.' },
  { id: 's15', branch: 'Biology', difficulty: 'hard', prompt: 'Which molecule carries genetic instructions in living organisms?', options: ['DNA', 'Glucose', 'Hemoglobin', 'Chlorophyll'], correctIdx: 0, explanation: 'Deoxyribonucleic acid (DNA) encodes the instructions for building proteins.' },
  { id: 's16', branch: 'Astronomy', difficulty: 'hard', prompt: 'What is a light-year a measure of?', options: ['Time', 'Distance', 'Brightness', 'Mass'], correctIdx: 1, explanation: 'A light-year is the distance light travels in one Earth year (~9.46 trillion km).' },
  { id: 's17', branch: 'Physics', difficulty: 'hard', prompt: 'If you double the velocity of a moving object, its kinetic energy becomes:', options: ['Half as large', 'Twice as large', 'Four times as large', 'Unchanged'], correctIdx: 2, explanation: 'Kinetic energy is ½mv², so doubling v multiplies energy by 2² = 4.' },
  { id: 's18', branch: 'Chemistry', difficulty: 'hard', prompt: 'What type of bond is formed when atoms share electrons?', options: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Gravity bond'], correctIdx: 1, explanation: 'Covalent bonds share electron pairs between atoms, like in H₂O.' },
];

function buildScienceRound(diff: Difficulty): ScienceQuestion[] {
  const exact = SCIENCE_BANK.filter((s) => s.difficulty === diff);
  const rest = SCIENCE_BANK.filter((s) => s.difficulty !== diff).sort(() => Math.random() - 0.5);
  return [...exact.sort(() => Math.random() - 0.5), ...rest].slice(0, 8);
}

interface ScienceExplorerProps {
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

export default function ScienceExplorer({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: ScienceExplorerProps) {
  const game = GAME_BY_ID['science-explorer'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [questions, setQuestions] = useState<ScienceQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(95);
  const [reward, setReward] = useState<RewardSummary | null>(null);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const qStartRef = useRef(0);
  const respTimesRef = useRef<number[]>([]);
  const aiHint = useAiHint();

  const current = questions[idx];
  const multiplier = Math.min(2, 1 + Math.floor(streak / 2) * 0.25);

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
        gameId: 'science-explorer',
        difficulty,
        score: fs,
        correct: c,
        incorrect: inc,
        totalQuestions: Math.max(1, questions.length),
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
    [difficulty, onComplete, questions.length, selectedTopic],
  );

  const startRound = useCallback(() => {
    sessionIdRef.current = generateSessionId('science-explorer');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    qStartRef.current = Date.now();
    respTimesRef.current = [];
    aiHint.reset();
    setQuestions(
      selectedTopic
        ? generateScienceQuestionsForTopic(selectedTopic, difficulty, 8)
        : buildScienceRound(difficulty),
    );
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setIncorrect(0);
    setHintsUsed(0);
    setTimeLeft(difficulty === 'easy' ? 105 : difficulty === 'medium' ? 95 : 80);
    setReward(null);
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

  const selectOption = useCallback(
    (optIdx: number) => {
      if (phase !== 'PLAYING' || !current || picked !== null || submittedRef.current) return;
      respTimesRef.current.push(Date.now() - qStartRef.current);
      setPicked(optIdx);
      const ok = optIdx === current.correctIdx;
      const nextStreak = ok ? streak + 1 : 0;
      const mult = Math.min(2, 1 + Math.floor(nextStreak / 2) * 0.25);
      const base = difficulty === 'hard' ? 80 : difficulty === 'medium' ? 68 : 55;
      const pts = ok ? Math.round(base * mult) : 0;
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
    if (idx + 1 >= questions.length) {
      finishRound(correct >= 6 ? 'victory' : 'completed', score, correct, incorrect, maxStreak, hintsUsed);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      aiHint.reset();
      qStartRef.current = Date.now();
    }
  }, [picked, idx, questions.length, finishRound, correct, score, incorrect, maxStreak, hintsUsed, aiHint]);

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
        aiHint.requestHint(game.title, current.prompt, `Branch: ${current.branch}${topicContext}`);
      }}
    >
      {current && (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between text-sm font-semibold text-[#52607D]">
            <span>
              Question {idx + 1} of {questions.length} · {current.branch}
            </span>
            <span className="font-mono font-bold text-orange-600 tabular-nums">
              Multiplier {multiplier.toFixed(2)}×
            </span>
          </div>

          <div className="mb-7 h-3 w-full overflow-hidden rounded-full border-2 border-[#172038] bg-slate-100">
            <div
              className="h-full bg-[#F97316] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${(idx + (picked !== null ? 1 : 0)) / Math.max(1, questions.length)})` }}
            />
          </div>

          <div className="rounded-3xl border-2 border-[#172038] bg-amber-50 p-6 text-center sm:p-8">
            <p className="font-display text-2xl font-extrabold leading-snug text-[#172038] sm:text-3xl">
              {current.prompt}
            </p>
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
                  className={`arcade-btn flex min-h-[58px] items-center gap-3 rounded-2xl px-5 py-3.5 text-left text-sm font-bold cursor-pointer ${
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
                {idx + 1 >= questions.length ? 'Finish' : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
