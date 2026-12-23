import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { computeOverallStats, computeSkillMetrics } from './lib/analytics';
import { getTopicById } from './lib/curriculum';
import { setSoundEnabled } from './lib/sound';
import {
  addGuestProfile,
  getBestScoreForGame,
  isDifficultyUnlocked,
  loadAppState,
  recordGameResult,
  resetProfileData,
  saveAppState,
  setSelectedTopicState,
  switchActiveProfile,
  updateProfileFields,
} from './lib/storage';
import {
  AcademicPath,
  AppStorageState,
  CurriculumTopic,
  GameId,
  GameResultPayload,
  RoutePage,
} from './lib/types';

import HomePage from './pages/HomePage';
import TopicsPage from './pages/TopicsPage';
import GamesPage from './pages/GamesPage';
import StudentPortalPage from './pages/StudentPortalPage';
import TeacherPortalPage from './pages/TeacherPortalPage';
import ProgressPage from './pages/ProgressPage';
import LeaderboardPage from './pages/LeaderboardPage';
import AccountPage from './pages/AccountPage';
import StudyCoachDrawer from './components/StudyCoachDrawer';

import MathMaster from './games/MathMaster';
import MemoryMatch from './games/MemoryMatch';
import LogicQuest from './games/LogicQuest';
import WordWizard from './games/WordWizard';
import CodeBreaker from './games/CodeBreaker';
import ScienceExplorer from './games/ScienceExplorer';

const NAV_LINKS: { page: RoutePage; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'topics', label: 'Topics' },
  { page: 'games', label: 'Games' },
  { page: 'student', label: 'Student' },
  { page: 'teacher', label: 'Teacher' },
];

export default function App() {
  const [store, setStore] = useState<AppStorageState>(() => loadAppState());
  const storeRef = useRef<AppStorageState>(store);
  const [route, setRoute] = useState<RoutePage>('home');
  const [activeGameId, setActiveGameId] = useState<GameId>('math-master');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);

  useEffect(() => {
    storeRef.current = store;
  }, [store]);

  useEffect(() => {
    setSoundEnabled(store.soundEnabled);
  }, [store.soundEnabled]);

  const activeProfile = useMemo(
    () => store.profiles.find((p) => p.id === store.activeProfileId) || store.profiles[0],
    [store.profiles, store.activeProfileId],
  );

  const profileSessions = useMemo(
    () => store.sessions.filter((s) => s.profileId === activeProfile.id),
    [store.sessions, activeProfile.id],
  );

  const overallStats = useMemo(() => computeOverallStats(profileSessions), [profileSessions]);
  const skillMetrics = useMemo(() => computeSkillMetrics(profileSessions), [profileSessions]);

  const coachSummary = useMemo(() => {
    const played = skillMetrics.filter((m) => m.gamesPlayed > 0);
    const weak = [...played].sort((a, b) => a.accuracy - b.accuracy)[0]?.skill || 'Not enough data';
    const strong = [...played].sort((a, b) => b.accuracy - a.accuracy)[0]?.skill || 'Not enough data';
    return {
      gamesPlayed: overallStats.gamesPlayed,
      accuracy: overallStats.accuracy,
      weakSkill: weak,
      strongSkill: strong,
    };
  }, [overallStats, skillMetrics]);

  const selectedTopic = useMemo(
    () => getTopicById(store.selectedTopicId ?? activeProfile.selectedTopicId ?? null),
    [store.selectedTopicId, activeProfile.selectedTopicId],
  );

  const handleSelectTopic = useCallback((topic: CurriculumTopic | null, path?: AcademicPath) => {
    setStore((prev) => {
      const next = setSelectedTopicState(prev, topic ? topic.id : null, path);
      storeRef.current = next;
      return next;
    });
  }, []);

  const handlePlayTopicGame = useCallback(
    (topic: CurriculumTopic, gameId: GameId, path: AcademicPath) => {
      setStore((prev) => {
        const next = setSelectedTopicState(prev, topic.id, path);
        storeRef.current = next;
        return next;
      });
      setActiveGameId(gameId);
      setRoute('play');
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const navigate = useCallback((page: RoutePage) => {
    setRoute(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const playGame = useCallback((gameId: GameId) => {
    setActiveGameId(gameId);
    setRoute('play');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleSound = useCallback(() => {
    setStore((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveAppState(next);
      return next;
    });
  }, []);

  const handleGameComplete = useCallback((payload: GameResultPayload) => {
    const { nextState, reward } = recordGameResult(storeRef.current, payload);
    storeRef.current = nextState;
    setStore(nextState);
    return reward;
  }, []);

  // Common props shared by every game
  const bestForActiveGame = getBestScoreForGame(store.sessions, activeProfile.id, activeGameId);
  const hardUnlocked = isDifficultyUnlocked(
    store.sessions,
    activeProfile.id,
    activeGameId,
    'hard',
  );

  return (
    <div className="arcade-canvas flex min-h-screen flex-col">
      {/* Clean 3-zone Top Navigation Contract */}
      <header className="sticky top-0 z-30 border-b-2 border-[#172038] bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-xl font-extrabold tracking-tight text-[#172038] whitespace-nowrap shrink-0 cursor-pointer"
          >
            GameMind AI
          </button>

          {/* Zone 2: 5 clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_LINKS.map((link) => {
              const active = route === link.page;
              return (
                <button
                  key={link.page}
                  type="button"
                  onClick={() => navigate(link.page)}
                  className={`border-b-2 py-0.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#6C47FF] text-[#6C47FF]'
                      : 'border-transparent text-[#52607D] hover:text-[#172038]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (plus mobile menu button below md) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('games')}
              className="arcade-btn hidden rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-extrabold text-[#172038] whitespace-nowrap shrink-0 cursor-pointer md:inline-flex"
            >
              Play Games
            </button>
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="arcade-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#172038] md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t-2 border-[#172038] bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.page}
                  type="button"
                  onClick={() => navigate(link.page)}
                  className={`rounded-xl px-3 py-2.5 text-left text-sm font-bold cursor-pointer ${
                    route === link.page
                      ? 'bg-purple-50 text-[#6C47FF]'
                      : 'text-[#172038] hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('leaderboard')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#172038] hover:bg-slate-50 cursor-pointer"
              >
                Leaderboard
              </button>
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#172038] hover:bg-slate-50 cursor-pointer"
              >
                Progress
              </button>
              <button
                type="button"
                onClick={() => navigate('account')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#172038] hover:bg-slate-50 cursor-pointer"
              >
                Guest Profiles
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            profile={activeProfile}
            sessions={profileSessions}
            selectedTopic={selectedTopic}
            onPlayGame={playGame}
            onNavigate={navigate}
            onOpenCoach={() => setCoachOpen(true)}
          />
        )}

        {route === 'topics' && (
          <TopicsPage
            selectedTopic={selectedTopic}
            academicPath={store.academicPath ?? activeProfile.academicPath}
            sessions={profileSessions}
            onSelectTopic={(topic, path) => handleSelectTopic(topic, path)}
            onPlayTopicGame={handlePlayTopicGame}
          />
        )}

        {route === 'games' && (
          <GamesPage
            profile={activeProfile}
            sessions={store.sessions}
            selectedTopic={selectedTopic}
            onPlayGame={playGame}
            onOpenTopics={() => navigate('topics')}
            onClearTopic={() => handleSelectTopic(null)}
          />
        )}

        {route === 'student' && (
          <StudentPortalPage
            profile={activeProfile}
            sessions={profileSessions}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
            onRename={(nickname) =>
              setStore((prev) => updateProfileFields(prev, activeProfile.id, { nickname }))
            }
            onPlayGame={playGame}
            onNavigate={navigate}
            onOpenCoach={() => setCoachOpen(true)}
          />
        )}

        {route === 'teacher' && (
          <TeacherPortalPage profiles={store.profiles} sessions={store.sessions} />
        )}

        {route === 'progress' && (
          <ProgressPage profile={activeProfile} sessions={profileSessions} />
        )}

        {route === 'leaderboard' && (
          <LeaderboardPage
            profiles={store.profiles}
            activeProfileId={activeProfile.id}
            sessions={store.sessions}
          />
        )}

        {route === 'account' && (
          <AccountPage
            profiles={store.profiles}
            activeProfile={activeProfile}
            onSwitchProfile={(id) => setStore((prev) => switchActiveProfile(prev, id))}
            onCreateGuest={(nickname, gradeLabel, color) =>
              setStore((prev) => addGuestProfile(prev, nickname, gradeLabel, color))
            }
            onUpdateProfile={(updates) =>
              setStore((prev) => updateProfileFields(prev, activeProfile.id, updates))
            }
            onResetProgress={(profileId) =>
              setStore((prev) => resetProfileData(prev, profileId))
            }
          />
        )}

        {route === 'play' && activeGameId === 'math-master' && (
          <MathMaster
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}

        {route === 'play' && activeGameId === 'memory-match' && (
          <MemoryMatch
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}

        {route === 'play' && activeGameId === 'logic-quest' && (
          <LogicQuest
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}

        {route === 'play' && activeGameId === 'word-wizard' && (
          <WordWizard
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}

        {route === 'play' && activeGameId === 'code-breaker' && (
          <CodeBreaker
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}

        {route === 'play' && activeGameId === 'science-explorer' && (
          <ScienceExplorer
            bestScore={bestForActiveGame}
            hardUnlocked={hardUnlocked}
            soundEnabled={store.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={handleGameComplete}
            onExit={() => navigate('games')}
            onOpenLibrary={() => navigate('games')}
            selectedTopic={selectedTopic}
            onOpenTopics={() => navigate('topics')}
          />
        )}
      </main>

      {/* Clean Footer */}
      {route !== 'play' && (
        <footer className="mt-12 border-t-2 border-[#172038] bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <div className="font-display text-lg font-extrabold text-[#172038]">
                GameMind AI
              </div>
              <p className="mt-1 text-xs text-[#52607D]">
                Multi-Game Learning Analytics and Performance Prediction · Play. Learn. Analyse. Improve.
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-[#52607D]">
              <button type="button" onClick={() => navigate('topics')} className="hover:text-[#172038] cursor-pointer">
                Topics
              </button>
              <button type="button" onClick={() => navigate('games')} className="hover:text-[#172038] cursor-pointer">
                Games
              </button>
              <button type="button" onClick={() => navigate('student')} className="hover:text-[#172038] cursor-pointer">
                Student Portal
              </button>
              <button type="button" onClick={() => navigate('progress')} className="hover:text-[#172038] cursor-pointer">
                Progress
              </button>
              <button type="button" onClick={() => navigate('teacher')} className="hover:text-[#172038] cursor-pointer">
                Teacher Portal
              </button>
              <button type="button" onClick={() => navigate('leaderboard')} className="hover:text-[#172038] cursor-pointer">
                Leaderboard
              </button>
              <button type="button" onClick={() => navigate('account')} className="hover:text-[#172038] cursor-pointer">
                Guest Profiles
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Floating Coach Nova toggle (hidden during active gameplay for clean HUD) */}
      {route !== 'play' && (
        <button
          type="button"
          onClick={() => setCoachOpen(true)}
          aria-label="Open Coach Nova AI Study Coach"
          className="arcade-btn fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-2xl bg-[#6C47FF] px-4 py-3 text-sm font-extrabold text-white cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Coach Nova</span>
        </button>
      )}

      <StudyCoachDrawer
        open={coachOpen}
        onClose={() => setCoachOpen(false)}
        profile={activeProfile}
        summary={coachSummary}
      />
    </div>
  );
}
