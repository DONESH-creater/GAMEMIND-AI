import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { GAME_BY_ID } from '../lib/catalog';
import { sfx } from '../lib/sound';
import { generateSessionId } from '../lib/storage';
import { CurriculumTopic, Difficulty, GameResultPayload, RewardSummary } from '../lib/types';
import { generateMemoryPairsForTopic } from '../lib/topicContent';
import GameShell, { ShellPhase } from '../components/GameShell';

interface PairDef {
  pairKey: string;
  a: { label: string; sub: string; color: string };
  b: { label: string; sub: string; color: string };
}

const EDUCATIONAL_PAIRS: PairDef[] = [
  { pairKey: 'water', a: { label: 'H₂O', sub: 'Formula', color: '#06B6D4' }, b: { label: 'Water', sub: 'Compound', color: '#0284C7' } },
  { pairKey: 'pi', a: { label: 'π', sub: 'Symbol', color: '#6C47FF' }, b: { label: '3.14', sub: 'Constant', color: '#4F46E5' } },
  { pairKey: 'tri', a: { label: '△', sub: 'Shape', color: '#10B981' }, b: { label: '3 Sides', sub: 'Polygon', color: '#059669' } },
  { pairKey: 'cpu', a: { label: 'CPU', sub: 'Hardware', color: '#2563EB' }, b: { label: 'Processor', sub: 'Function', color: '#1D4ED8' } },
  { pairKey: 'co2', a: { label: 'CO₂', sub: 'Gas', color: '#F97316' }, b: { label: 'Carbon Dioxide', sub: 'Name', color: '#EA580C' } },
  { pairKey: 'hex', a: { label: '⬡', sub: 'Shape', color: '#EC4899' }, b: { label: '6 Sides', sub: 'Hexagon', color: '#DB2777' } },
  { pairKey: 'na', a: { label: 'Na', sub: 'Element', color: '#EAB308' }, b: { label: 'Sodium', sub: 'Metal', color: '#CA8A04' } },
  { pairKey: 'bit', a: { label: '8 Bits', sub: 'Data', color: '#06B6D4' }, b: { label: '1 Byte', sub: 'Unit', color: '#0E7490' } },
  { pairKey: 'sq', a: { label: '9²', sub: 'Power', color: '#6C47FF' }, b: { label: '81', sub: 'Square', color: '#5B21B6' } },
  { pairKey: 'o2', a: { label: 'O₂', sub: 'Gas', color: '#10B981' }, b: { label: 'Oxygen', sub: 'Element', color: '#047857' } },
  { pairKey: 'ram', a: { label: 'RAM', sub: 'Memory', color: '#EC4899' }, b: { label: 'Short-Term', sub: 'Storage', color: '#BE185D' } },
  { pairKey: 'rt', a: { label: '√64', sub: 'Root', color: '#F97316' }, b: { label: '8', sub: 'Value', color: '#C2410C' } },
];

interface CardItem {
  id: string;
  pairKey: string;
  label: string;
  sub: string;
  color: string;
  flipped: boolean;
  matched: boolean;
}

function buildDeck(diff: Difficulty, topic?: CurriculumTopic | null): CardItem[] {
  const pairCount = diff === 'easy' ? 6 : diff === 'medium' ? 8 : 10;
  const source = topic
    ? generateMemoryPairsForTopic(topic, pairCount)
    : [...EDUCATIONAL_PAIRS].sort(() => Math.random() - 0.5).slice(0, pairCount);
  const deck: CardItem[] = [];
  source.forEach((p, idx) => {
    deck.push({ id: `${p.pairKey}_a_${idx}`, pairKey: p.pairKey, ...p.a, flipped: false, matched: false });
    deck.push({ id: `${p.pairKey}_b_${idx}`, pairKey: p.pairKey, ...p.b, flipped: false, matched: false });
  });
  return deck.sort(() => Math.random() - 0.5);
}

interface MemoryMatchProps {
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

export default function MemoryMatch({
  bestScore,
  hardUnlocked,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
  onOpenLibrary,
  selectedTopic,
  onOpenTopics,
}: MemoryMatchProps) {
  const game = GAME_BY_ID['memory-match'];
  const [phase, setPhase] = useState<ShellPhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [openIds, setOpenIds] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [mismatches, setMismatches] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(110);
  const [feedback, setFeedback] = useState<string>('');
  const [reward, setReward] = useState<RewardSummary | null>(null);

  const sessionIdRef = useRef('');
  const submittedRef = useRef(false);
  const startTimeRef = useRef(0);
  const flipBackTimerRef = useRef<number | null>(null);

  const pairGoal = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 8 : 10;

  const clearFlipTimer = () => {
    if (flipBackTimerRef.current !== null) {
      window.clearTimeout(flipBackTimerRef.current);
      flipBackTimerRef.current = null;
    }
  };

  const finishRound = useCallback(
    (
      outcome: 'victory' | 'timeout',
      finalScore: number,
      finalMatches: number,
      finalMismatches: number,
      finalMaxStreak: number,
      remainingSec: number,
    ) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      clearFlipTimer();
      const totalAttempts = Math.max(1, finalMatches + finalMismatches);
      const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const efficiencyBonus =
        outcome === 'victory'
          ? Math.max(0, (pairGoal * 2 - totalAttempts) * 20) + Math.round(remainingSec * 1.5)
          : 0;
      const computedScore = finalScore + efficiencyBonus;

      const res = onComplete({
        sessionId: sessionIdRef.current,
        gameId: 'memory-match',
        difficulty,
        score: computedScore,
        correct: finalMatches,
        incorrect: finalMismatches,
        totalQuestions: totalAttempts,
        avgResponseMs: Math.round((durationSec * 1000) / totalAttempts),
        durationSec,
        maxStreak: finalMaxStreak,
        completedLevel: difficulty === 'hard' ? 3 : difficulty === 'medium' ? 2 : 1,
        outcome,
        hintsUsed: 0,
        topicId: selectedTopic?.id,
        topicTitle: selectedTopic?.title,
        subjectName: selectedTopic?.subject,
        levelLabel: selectedTopic?.levelLabel,
      });
      setScore(computedScore);
      setReward(res);
      setPhase('ROUND_SUMMARY');
      if (outcome === 'victory') sfx.victory();
      else sfx.timeout();
    },
    [difficulty, onComplete, pairGoal, selectedTopic],
  );

  const startRound = useCallback(() => {
    clearFlipTimer();
    sessionIdRef.current = generateSessionId('memory-match');
    submittedRef.current = false;
    startTimeRef.current = Date.now();
    setCards(buildDeck(difficulty, selectedTopic));
    setOpenIds([]);
    setLocked(false);
    setMoves(0);
    setMatches(0);
    setMismatches(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setTimeLeft(difficulty === 'easy' ? 105 : difficulty === 'medium' ? 120 : 135);
    setFeedback(
      selectedTopic
        ? `Match pairs for ${selectedTopic.title}.`
        : 'Flip two cards to discover matching educational pairs.',
    );
    setReward(null);
    setPhase('PLAYING');
  }, [difficulty, selectedTopic]);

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
      finishRound('timeout', score, matches, mismatches, maxStreak, 0);
    }
  }, [phase, timeLeft, score, matches, mismatches, maxStreak, finishRound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'PLAYING') setPhase('PAUSED');
      else if (e.key === 'Escape' && phase === 'PAUSED') setPhase('PLAYING');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  useEffect(() => () => clearFlipTimer(), []);

  const handleCardClick = (cardId: string) => {
    if (phase !== 'PLAYING' || locked || submittedRef.current) return;
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.flipped || target.matched || openIds.includes(cardId)) return;

    sfx.flip();
    const updated = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    const nextOpen = [...openIds, cardId];
    setCards(updated);
    setOpenIds(nextOpen);

    if (nextOpen.length === 2) {
      const [firstId, secondId] = nextOpen;
      const c1 = updated.find((c) => c.id === firstId)!;
      const c2 = updated.find((c) => c.id === secondId)!;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (c1.pairKey === c2.pairKey) {
        const nextMatches = matches + 1;
        const nextStreak = streak + 1;
        const nextMaxStreak = Math.max(maxStreak, nextStreak);
        const pts = 70 + nextStreak * 15;
        const nextScore = score + pts;
        setMatches(nextMatches);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);
        setScore(nextScore);
        setCards(updated.map((c) => (c.pairKey === c1.pairKey ? { ...c, matched: true, flipped: true } : c)));
        setOpenIds([]);
        setFeedback(`Matched! ${c1.label} ↔ ${c2.label} (+${pts} pts)`);
        sfx.match();

        if (nextMatches >= pairGoal) {
          flipBackTimerRef.current = window.setTimeout(() => {
            finishRound('victory', nextScore, nextMatches, mismatches, nextMaxStreak, timeLeft);
          }, 420);
        }
      } else {
        setLocked(true);
        setMismatches((m) => m + 1);
        setStreak(0);
        setFeedback(`Not a pair (${c1.label} and ${c2.label}). Try again!`);
        sfx.mismatch();
        flipBackTimerRef.current = window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c,
            ),
          );
          setOpenIds([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const gridCols =
    difficulty === 'easy'
      ? 'grid-cols-3 sm:grid-cols-4'
      : difficulty === 'medium'
        ? 'grid-cols-4'
        : 'grid-cols-4 sm:grid-cols-5';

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
      onResume={() => setPhase('PLAYING')}
      onRestart={startRound}
      onExit={() => {
        clearFlipTimer();
        onExit();
      }}
      onOpenLibrary={onOpenLibrary}
      selectedTopic={selectedTopic}
      onOpenTopics={onOpenTopics}
      reward={reward}
    >
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-[#52607D]">
          <span className="tabular-nums">
            Pairs: <strong className="text-[#172038]">{matches}/{pairGoal}</strong> · Moves:{' '}
            <strong className="text-[#172038]">{moves}</strong>
          </span>
          <span className="text-xs font-medium text-[#6C47FF]">{feedback}</span>
        </div>

        <div className={`grid gap-3 ${gridCols}`}>
          {cards.map((card) => {
            const showFront = card.flipped || card.matched;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardClick(card.id)}
                disabled={card.matched || locked}
                aria-label={showFront ? `${card.label}, ${card.sub}` : 'Hidden memory card'}
                className="memory-card-perspective h-24 w-full cursor-pointer sm:h-28"
              >
                <div className={`memory-card-inner relative h-full w-full ${showFront ? 'is-flipped' : ''}`}>
                  {/* Card Back */}
                  <div className="memory-card-face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#172038] bg-[#6C47FF] text-white shadow-[0_3px_0_0_#172038]">
                    <Sparkles className="h-6 w-6 opacity-90" />
                    <span className="mt-1 font-mono text-[10px] font-bold opacity-80">?</span>
                  </div>
                  {/* Card Front */}
                  <div
                    className={`memory-card-face memory-card-front absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#172038] px-2 text-center ${
                      card.matched ? 'bg-emerald-50' : 'bg-white'
                    }`}
                  >
                    <span
                      className="font-display text-lg font-extrabold leading-tight sm:text-xl"
                      style={{ color: card.color }}
                    >
                      {card.label}
                    </span>
                    <span className="mt-1 text-[11px] font-medium text-[#52607D]">{card.sub}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
