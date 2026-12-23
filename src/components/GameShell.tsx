import { ReactNode } from 'react';
import {
  ArrowLeft,
  Award,
  Coins,
  Flame,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Lock,
  BookOpen,
} from 'lucide-react';
import { CurriculumTopic, Difficulty, GameCatalogItem, RewardSummary } from '../lib/types';
import { sfx } from '../lib/sound';
import GameArtwork from './GameArtwork';

export type ShellPhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY';

interface GameShellProps {
  game: GameCatalogItem;
  phase: ShellPhase;
  difficulty: Difficulty;
  onSelectDifficulty: (d: Difficulty) => void;
  hardUnlocked: boolean;
  bestScore: number;
  score: number;
  streak: number;
  level: number;
  timeLeft: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  onOpenLibrary: () => void;
  reward: RewardSummary | null;
  aiHintLoading?: boolean;
  aiHintText?: string | null;
  aiHintError?: string | null;
  onRequestAiHint?: () => void;
  canRequestAiHint?: boolean;
  selectedTopic?: CurriculumTopic | null;
  onOpenTopics?: () => void;
  children: ReactNode;
}

export default function GameShell({
  game,
  phase,
  difficulty,
  onSelectDifficulty,
  hardUnlocked,
  bestScore,
  score,
  streak,
  level,
  timeLeft,
  soundEnabled,
  onToggleSound,
  onStart,
  onPause,
  onResume,
  onRestart,
  onExit,
  onOpenLibrary,
  reward,
  aiHintLoading,
  aiHintText,
  aiHintError,
  onRequestAiHint,
  canRequestAiHint,
  selectedTopic,
  onOpenTopics,
  children,
}: GameShellProps) {
  const lowTime = phase === 'PLAYING' && timeLeft <= 10 && timeLeft > 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      {/* Top Game HUD bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onExit();
            }}
            className="arcade-btn inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-[#172038] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="font-display text-xl font-extrabold leading-tight text-[#172038] sm:text-2xl">
              {game.title}
            </h1>
            <p className="text-xs font-medium text-[#52607D]">
              {selectedTopic
                ? `${selectedTopic.title} · ${selectedTopic.subject} · Best ${bestScore.toLocaleString()} pts`
                : `${game.skill} · Best ${bestScore.toLocaleString()} pts`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {phase === 'PLAYING' && (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onPause();
              }}
              aria-label="Pause game"
              className="arcade-btn inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#172038] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pause className="h-4 w-4" />
              <span className="hidden sm:inline">Pause</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="arcade-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#172038] cursor-pointer shrink-0"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#94A3B8]" />}
          </button>
        </div>
      </div>

      {/* Live Playing Metrics Strip */}
      {(phase === 'PLAYING' || phase === 'PAUSED') && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="arcade-card rounded-2xl px-4 py-3">
            <div className="text-xs font-medium text-[#52607D]">Score</div>
            <div className="font-mono text-2xl font-bold text-[#172038] tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-4 py-3">
            <div className="text-xs font-medium text-[#52607D]">Time Left</div>
            <div
              className={`font-mono text-2xl font-bold tabular-nums ${
                lowTime ? 'text-rose-600' : 'text-[#172038]'
              }`}
            >
              {timeLeft}s
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-4 py-3">
            <div className="text-xs font-medium text-[#52607D]">Streak</div>
            <div className="flex items-center gap-1.5 font-mono text-2xl font-bold text-orange-600 tabular-nums">
              <Flame className="h-5 w-5" />
              {streak}×
            </div>
          </div>
          <div className="arcade-card rounded-2xl px-4 py-3">
            <div className="text-xs font-medium text-[#52607D]">Level · Mode</div>
            <div className="font-mono text-xl font-bold capitalize text-[#6C47FF] tabular-nums">
              Lv.{level} · {difficulty}
            </div>
          </div>
        </div>
      )}

      {/* Title Screen */}
      {phase === 'TITLE_MENU' && (
        <div className="arcade-card animate-pop-in overflow-hidden rounded-3xl">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="relative min-h-[240px] lg:col-span-5">
              <GameArtwork
                gameId={game.id}
                src={game.image}
                alt={`${game.title} illustration`}
                className="h-full w-full"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <p className="text-xs font-semibold text-[#52607D]">
                  {game.category} · {game.estimatedMinutes} min round · Base {game.baseXp} XP
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
                  {game.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52607D] sm:text-base">
                  {selectedTopic
                    ? `Focused practice on ${selectedTopic.title} (${selectedTopic.subject}, ${selectedTopic.levelLabel}).`
                    : game.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <BookOpen className="h-4 w-4 shrink-0 text-[#6C47FF]" />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-[#172038]">
                        {selectedTopic ? selectedTopic.title : 'General Mix'}
                      </div>
                      <div className="truncate text-[11px] font-medium text-[#52607D]">
                        {selectedTopic
                          ? `${selectedTopic.levelLabel} · ${selectedTopic.subject} · ${selectedTopic.unit}`
                          : 'Pick any School, Intermediate, or B.Tech topic'}
                      </div>
                    </div>
                  </div>
                  {onOpenTopics && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onOpenTopics();
                      }}
                      className="arcade-btn rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#172038] hover:bg-amber-50 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {selectedTopic ? 'Change Topic' : 'Pick Topic'}
                    </button>
                  )}
                </div>

                <div className="mt-5">
                  <div className="mb-2 text-xs font-semibold text-[#172038]">How to play</div>
                  <ul className="space-y-1.5 text-sm text-[#52607D]">
                    {game.instructions.map((line, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="font-mono text-xs font-bold text-[#6C47FF]">0{i + 1}.</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <div className="mb-2 text-xs font-semibold text-[#172038]">Select Difficulty</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => {
                      const locked = d === 'hard' && !hardUnlocked;
                      const active = difficulty === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            sfx.click();
                            onSelectDifficulty(d);
                          }}
                          className={`arcade-btn flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold capitalize cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#6C47FF] text-white'
                              : locked
                                ? 'bg-slate-100 text-slate-400'
                                : 'bg-white text-[#172038] hover:bg-slate-50'
                          }`}
                        >
                          {locked && <Lock className="h-3.5 w-3.5" />}
                          <span>{d}</span>
                        </button>
                      );
                    })}
                  </div>
                  {!hardUnlocked && (
                    <p className="mt-2 text-xs text-[#52607D]">
                      Complete 1 round of {game.title} (or 2 games total) to unlock Hard mode.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <span className="text-xs font-medium text-[#52607D]">{game.controlsHint}</span>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onStart();
                  }}
                  className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-[#FACC15] px-7 py-3 text-base font-extrabold text-[#172038] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>Start Game</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Play Surface */}
      {(phase === 'PLAYING' || phase === 'PAUSED') && (
        <div className="relative">
          <div className={`arcade-card rounded-3xl p-5 sm:p-8 ${phase === 'PAUSED' ? 'pointer-events-none select-none opacity-35' : ''}`}>
            {children}

            {/* Optional fast AI hint helper bar */}
            {canRequestAiHint && onRequestAiHint && (
              <div className="mt-6 flex flex-col gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-[#52607D]">
                  {aiHintLoading ? (
                    <span>Asking AI Tutor for a quick nudge…</span>
                  ) : aiHintText ? (
                    <span className="font-medium text-[#172038]">
                      <strong className="text-[#6C47FF]">Tutor nudge:</strong> {aiHintText}
                    </span>
                  ) : aiHintError ? (
                    <span className="text-rose-600">{aiHintError}</span>
                  ) : (
                    <span>Stuck? Request a quick AI nudge without spoiling the answer.</span>
                  )}
                </div>
                <button
                  type="button"
                  disabled={aiHintLoading}
                  onClick={() => {
                    sfx.click();
                    onRequestAiHint();
                  }}
                  className="arcade-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-50 px-3.5 py-2 text-xs font-bold text-[#6C47FF] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{aiHintLoading ? 'Thinking…' : 'AI Hint'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Pause Overlay */}
          {phase === 'PAUSED' && (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#172038]/45 px-4">
              <div className="arcade-card animate-pop-in w-full max-w-sm rounded-3xl p-7 text-center">
                <h2 className="font-display text-2xl font-extrabold text-[#172038]">Game Paused</h2>
                <p className="mt-2 text-sm text-[#52607D]">
                  Take a breath—your timer and score are safely held.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onResume();
                    }}
                    className="arcade-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-5 py-3 text-sm font-extrabold text-[#172038] cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Resume Game</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onRestart();
                    }}
                    className="arcade-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#172038] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart Round</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onExit();
                    }}
                    className="py-2 text-sm font-semibold text-[#52607D] hover:text-[#172038] cursor-pointer"
                  >
                    Quit to Game Menu
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Round Summary / Results Screen */}
      {phase === 'ROUND_SUMMARY' && reward && (
        <div className="arcade-card animate-pop-in rounded-3xl p-6 sm:p-9">
          <div className="text-center">
            <div className="mx-auto mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#172038] bg-[#FACC15] text-[#172038]">
              <Trophy className="h-8 w-8" />
            </div>
            <h2 className="font-display text-3xl font-extrabold text-[#172038]">
              {reward.session.outcome === 'victory'
                ? 'Victory!'
                : reward.session.outcome === 'timeout'
                  ? 'Time’s Up!'
                  : 'Round Complete!'}
            </h2>
            <p className="mt-1.5 text-sm text-[#52607D]">
              {reward.isNewBest
                ? `New personal best in ${game.title}!`
                : `Great practice session — saved to your local profile.`}
              {reward.session.topicTitle ? ` · Topic: ${reward.session.topicTitle}` : ''}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 text-center">
              <div className="text-xs font-medium text-[#52607D]">Final Score</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
                {reward.session.score.toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 text-center">
              <div className="text-xs font-medium text-[#52607D]">Accuracy</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-700 tabular-nums">
                {reward.session.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 text-center">
              <div className="text-xs font-medium text-[#52607D]">Correct</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
                {reward.session.correct}/{reward.session.totalQuestions}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-[#172038] bg-[#F4F7FF] p-4 text-center">
              <div className="text-xs font-medium text-[#52607D]">Avg Pace</div>
              <div className="mt-1 font-mono text-2xl font-extrabold text-[#172038] tabular-nums">
                {(reward.session.avgResponseMs / 1000).toFixed(1)}s
              </div>
            </div>
          </div>

          {/* Rewards earned strip */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-6 rounded-2xl border-2 border-[#172038] bg-purple-50 px-5 py-4 text-sm font-bold text-[#172038]">
            <div className="inline-flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#6C47FF]" />
              <span className="tabular-nums">+{reward.xpEarned} XP Earned</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Coins className="h-5 w-5 text-amber-500" />
              <span className="tabular-nums">+{reward.coinsEarned} Coins</span>
            </div>
            <div className="inline-flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              <span className="tabular-nums">Max Streak: {reward.session.maxStreak}×</span>
            </div>
            {reward.leveledUp && (
              <div className="text-[#6C47FF]">Leveled up to Level {reward.newLevel}!</div>
            )}
          </div>

          {reward.newlyUnlockedBadges.length > 0 && (
            <div className="mt-5 rounded-2xl border-2 border-[#172038] bg-amber-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#172038]">
                <Award className="h-4 w-4 text-amber-600" />
                <span>New Badge{reward.newlyUnlockedBadges.length > 1 ? 's' : ''} Unlocked</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {reward.newlyUnlockedBadges.map((badge) => (
                  <div key={badge.id} className="text-sm font-semibold text-[#172038]">
                    {badge.title} <span className="text-xs font-normal text-[#52607D]">— {badge.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onRestart();
              }}
              className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-[#FACC15] px-7 py-3 text-sm font-extrabold text-[#172038] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onOpenLibrary();
              }}
              className="arcade-btn inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#172038] cursor-pointer whitespace-nowrap"
            >
              <span>Explore Other Games</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
