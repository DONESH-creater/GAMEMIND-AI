import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Info, Play, Search, X } from 'lucide-react';
import {
  BTECH_BRANCHES,
  BTECH_BRANCH_LABELS,
  BTECH_REGULATIONS,
  BTECH_UNIVERSITIES,
  DOMAIN_GAME_SUMMARIES,
  INTER_BOARDS,
  INTER_STREAMS,
  SCHOOL_BOARDS,
  filterTopics,
  getBtechSubjects,
  getCurriculumStats,
  getInterSubjects,
  getSchoolSubjects,
} from '../lib/curriculum';
import { GAME_CATALOG } from '../lib/catalog';
import {
  AcademicPath,
  CurriculumTopic,
  EducationCategory,
  GameId,
  GameSession,
} from '../lib/types';

interface TopicsPageProps {
  selectedTopic: CurriculumTopic | null;
  academicPath?: AcademicPath;
  sessions: GameSession[];
  onSelectTopic: (topic: CurriculumTopic | null, path: AcademicPath) => void;
  onPlayTopicGame: (topic: CurriculumTopic, gameId: GameId, path: AcademicPath) => void;
}

const MAX_VISIBLE = 60;

export default function TopicsPage({
  selectedTopic,
  academicPath,
  sessions,
  onSelectTopic,
  onPlayTopicGame,
}: TopicsPageProps) {
  const stats = useMemo(() => getCurriculumStats(), []);
  const launcherRef = useRef<HTMLDivElement | null>(null);

  const [category, setCategory] = useState<EducationCategory | 'all'>(
    academicPath?.category ?? selectedTopic?.category ?? 'school',
  );
  const [schoolBoard, setSchoolBoard] = useState<string>(
    academicPath?.category === 'school' ? academicPath.boardOrUniversity : SCHOOL_BOARDS[0],
  );
  const [classNum, setClassNum] = useState<number>(
    academicPath?.schoolClass ?? selectedTopic?.classNum ?? 10,
  );
  const [interBoard, setInterBoard] = useState<string>(
    academicPath?.category === 'intermediate' ? academicPath.boardOrUniversity : INTER_BOARDS[0],
  );
  const [interYear, setInterYear] = useState<1 | 2>(
    academicPath?.interYear ?? selectedTopic?.interYear ?? 1,
  );
  const [interStream, setInterStream] = useState<'MPC' | 'BiPC' | 'MEC' | 'CEC'>(
    academicPath?.interStream ?? selectedTopic?.interStream ?? 'MPC',
  );
  const [btechUni, setBtechUni] = useState<string>(
    academicPath?.category === 'btech' ? academicPath.boardOrUniversity : BTECH_UNIVERSITIES[0],
  );
  const [btechReg, setBtechReg] = useState<string>(academicPath?.regulation ?? BTECH_REGULATIONS[0]);
  const [btechBranch, setBtechBranch] = useState<string>(
    academicPath?.btechBranch ?? selectedTopic?.btechBranch ?? 'CSE',
  );
  const [btechSemester, setBtechSemester] = useState<number>(
    academicPath?.btechSemester ?? selectedTopic?.btechSemester ?? 3,
  );
  const [subject, setSubject] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);

  const currentPath = useMemo<AcademicPath>(() => {
    if (category === 'intermediate') {
      return {
        category: 'intermediate',
        boardOrUniversity: interBoard,
        interYear,
        interStream,
      };
    }
    if (category === 'btech') {
      return {
        category: 'btech',
        boardOrUniversity: btechUni,
        regulation: btechReg,
        btechBranch,
        btechSemester,
      };
    }
    return {
      category: 'school',
      boardOrUniversity: schoolBoard,
      schoolClass: classNum,
    };
  }, [category, schoolBoard, classNum, interBoard, interYear, interStream, btechUni, btechReg, btechBranch, btechSemester]);

  const subjectOptions = useMemo(() => {
    if (category === 'school') return getSchoolSubjects(classNum);
    if (category === 'intermediate') return getInterSubjects(interStream, interYear);
    if (category === 'btech') return getBtechSubjects(btechBranch, btechSemester);
    return [];
  }, [category, classNum, interStream, interYear, btechBranch, btechSemester]);

  useEffect(() => {
    if (subject !== 'all' && !subjectOptions.includes(subject)) {
      setSubject('all');
    }
  }, [subject, subjectOptions]);

  const filteredTopics = useMemo(
    () =>
      filterTopics({
        category,
        classNum,
        interYear,
        interStream,
        btechBranch,
        btechSemester,
        subject,
        search,
      }),
    [category, classNum, interYear, interStream, btechBranch, btechSemester, subject, search],
  );

  const visibleTopics = showAll ? filteredTopics : filteredTopics.slice(0, MAX_VISIBLE);

  const topicStatsMap = useMemo(() => {
    const map = new Map<string, { plays: number; gamesTried: Set<GameId>; bestAcc: number }>();
    for (const s of sessions) {
      if (!s.topicId) continue;
      const cur = map.get(s.topicId) || { plays: 0, gamesTried: new Set<GameId>(), bestAcc: 0 };
      cur.plays += 1;
      cur.gamesTried.add(s.gameId);
      if (s.accuracy > cur.bestAcc) cur.bestAcc = s.accuracy;
      map.set(s.topicId, cur);
    }
    return map;
  }, [sessions]);

  const activeTopicForPanel =
    selectedTopic ||
    filteredTopics[0] ||
    null;

  const handleChooseTopic = (topic: CurriculumTopic) => {
    const pathForTopic: AcademicPath =
      topic.category === 'intermediate'
        ? {
            category: 'intermediate',
            boardOrUniversity: interBoard,
            interYear: topic.interYear ?? interYear,
            interStream: topic.interStream ?? interStream,
          }
        : topic.category === 'btech'
          ? {
              category: 'btech',
              boardOrUniversity: btechUni,
              regulation: btechReg,
              btechBranch: topic.btechBranch ?? btechBranch,
              btechSemester: topic.btechSemester ?? btechSemester,
            }
          : {
              category: 'school',
              boardOrUniversity: schoolBoard,
              schoolClass: topic.classNum ?? classNum,
            };
    onSelectTopic(topic, pathForTopic);
    launcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
            Topic Explorer
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#52607D] sm:text-base">
            Select your academic level, subject, and exact topic. Every single topic includes all
            six playable games tailored to its concepts.
          </p>
        </div>
        <div className="text-xs font-semibold text-[#52607D] tabular-nums whitespace-nowrap">
          {stats.totalTopics.toLocaleString()} topics · {stats.totalSubjects} subjects · {stats.gamesPerTopic} games each
        </div>
      </div>

      {/* Category + Filters Card */}
      <div className="arcade-card mt-6 rounded-3xl p-5 sm:p-6">
        {/* Level Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Education category"
            className="inline-flex flex-wrap gap-1 rounded-xl border-2 border-[#172038] bg-[#F4F7FF] p-1"
          >
            {(
              [
                { id: 'school', label: 'School (1–10)' },
                { id: 'intermediate', label: 'Intermediate' },
                { id: 'btech', label: 'B.Tech (Sem 1–8)' },
                { id: 'all', label: 'All Levels' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={category === tab.id}
                onClick={() => {
                  setCategory(tab.id);
                  setSubject('all');
                  setShowAll(false);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  category === tab.id
                    ? 'bg-[#6C47FF] text-white'
                    : 'text-[#172038] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52607D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search any topic (e.g. Algebra, BST)…"
              aria-label="Search topics"
              className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] py-2.5 pl-10 pr-8 text-sm font-medium text-[#172038]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear topic search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52607D] hover:text-[#172038] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Path Pickers */}
        {category !== 'all' && !search.trim() && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {category === 'school' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Board</span>
                  <select
                    value={schoolBoard}
                    onChange={(e) => setSchoolBoard(e.target.value)}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {SCHOOL_BOARDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Class</span>
                  <select
                    value={classNum}
                    onChange={(e) => {
                      setClassNum(Number(e.target.value));
                      setSubject('all');
                    }}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        Class {n}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}

            {category === 'intermediate' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Board</span>
                  <select
                    value={interBoard}
                    onChange={(e) => setInterBoard(e.target.value)}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {INTER_BOARDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Year</span>
                  <select
                    value={interYear}
                    onChange={(e) => {
                      setInterYear(Number(e.target.value) as 1 | 2);
                      setSubject('all');
                    }}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Stream</span>
                  <select
                    value={interStream}
                    onChange={(e) => {
                      setInterStream(e.target.value as 'MPC' | 'BiPC' | 'MEC' | 'CEC');
                      setSubject('all');
                    }}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {INTER_STREAMS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}

            {category === 'btech' && (
              <>
                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>University</span>
                  <select
                    value={btechUni}
                    onChange={(e) => setBtechUni(e.target.value)}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {BTECH_UNIVERSITIES.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Branch</span>
                  <select
                    value={btechBranch}
                    onChange={(e) => {
                      setBtechBranch(e.target.value);
                      setSubject('all');
                    }}
                    className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
                  >
                    {BTECH_BRANCHES.map((br) => (
                      <option key={br} value={br}>
                        {BTECH_BRANCH_LABELS[br]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
                  <span>Semester · Reg</span>
                  <div className="flex gap-2">
                    <select
                      aria-label="Semester"
                      value={btechSemester}
                      onChange={(e) => {
                        setBtechSemester(Number(e.target.value));
                        setSubject('all');
                      }}
                      className="flex-1 rounded-xl border-2 border-[#172038] bg-white px-2.5 py-2.5 text-sm font-semibold text-[#172038]"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Sem {s} (Yr {Math.ceil(s / 2)})
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Regulation"
                      value={btechReg}
                      onChange={(e) => setBtechReg(e.target.value)}
                      className="w-24 rounded-xl border-2 border-[#172038] bg-white px-2 py-2.5 text-sm font-semibold text-[#172038]"
                    >
                      {BTECH_REGULATIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>
              </>
            )}

            {/* Subject filter */}
            <label className="flex flex-col gap-1 text-xs font-bold text-[#172038]">
              <span>Subject</span>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setShowAll(false);
                }}
                className="rounded-xl border-2 border-[#172038] bg-white px-3 py-2.5 text-sm font-semibold text-[#172038]"
              >
                <option value="all">All Subjects ({subjectOptions.length})</option>
                {subjectOptions.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-[#52607D]">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#6C47FF]" />
            Sample configurable curriculum structure; chapter ordering may vary by official board or university.
          </span>
          <span className="font-mono font-bold text-[#172038] tabular-nums">
            Showing {filteredTopics.length.toLocaleString()} topic{filteredTopics.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Selected Topic 6-Game Launcher Panel */}
      {activeTopicForPanel && (
        <section
          ref={launcherRef}
          aria-label="Games for selected topic"
          className="arcade-card mt-7 rounded-3xl bg-[#172038] p-6 text-white sm:p-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FACC15]">
                <BookOpen className="h-4 w-4" />
                <span>Selected Topic</span>
                <span aria-hidden="true">·</span>
                <span>{activeTopicForPanel.levelLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{activeTopicForPanel.subject}</span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold sm:text-3xl">
                {activeTopicForPanel.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                Unit: {activeTopicForPanel.unit} · All 6 games ready with topic-specific questions,
                pairs, puzzles, terms, and logic challenges.
              </p>
            </div>
            {selectedTopic && (
              <button
                type="button"
                onClick={() => onSelectTopic(null, currentPath)}
                className="rounded-xl border border-slate-500 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                Reset to General Mix
              </button>
            )}
          </div>

          <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {GAME_CATALOG.map((game) => (
              <div
                key={game.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-white/20 bg-white/10 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold text-white">
                      {game.title}
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-300 tabular-nums">
                      {game.estimatedMinutes} min
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {DOMAIN_GAME_SUMMARIES[game.id](activeTopicForPanel.title)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayTopicGame(activeTopicForPanel, game.id, currentPath)}
                  className="arcade-btn mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: game.accentSolid }}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Play {game.title}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topics Grid */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-[#172038] sm:text-2xl">
            {search.trim()
              ? `Search Results for "${search.trim()}"`
              : category === 'school'
                ? `Class ${classNum} Topics`
                : category === 'intermediate'
                  ? `Intermediate ${interYear === 1 ? '1st' : '2nd'} Year · ${interStream}`
                  : category === 'btech'
                    ? `B.Tech ${btechBranch} · Semester ${btechSemester}`
                    : 'All Curriculum Topics'}
          </h2>
          {subject !== 'all' && (
            <button
              type="button"
              onClick={() => setSubject('all')}
              className="text-xs font-bold text-[#6C47FF] hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all subjects
            </button>
          )}
        </div>

        {filteredTopics.length === 0 ? (
          <div className="arcade-card rounded-3xl p-12 text-center">
            <h3 className="font-display text-xl font-extrabold text-[#172038]">
              No matching topics found
            </h3>
            <p className="mt-2 text-sm text-[#52607D]">
              Try a broader keyword or switch to All Levels to search the complete catalog.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSubject('all');
                setCategory('all');
              }}
              className="arcade-btn mt-4 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#172038] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleTopics.map((topic) => {
                const isSelected = activeTopicForPanel?.id === topic.id;
                const progress = topicStatsMap.get(topic.id);
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleChooseTopic(topic)}
                    className={`arcade-card arcade-card-hover flex flex-col justify-between rounded-2xl p-4 text-left cursor-pointer ${
                      isSelected ? 'bg-purple-50 ring-2 ring-[#6C47FF]' : 'bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 text-[11px] font-semibold text-[#52607D]">
                        <span className="truncate">
                          {topic.subject} · {topic.levelLabel}
                        </span>
                        {isSelected && (
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#6C47FF]">
                            <Check className="h-3.5 w-3.5" /> Selected
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-base font-extrabold text-[#172038]">
                        {topic.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#52607D]">{topic.unit}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5 text-[11px] font-semibold text-[#52607D]">
                      <span>6/6 games ready</span>
                      <span className="font-mono font-bold text-[#172038] tabular-nums">
                        {progress
                          ? `${progress.gamesTried.size}/6 played · ${progress.bestAcc}%`
                          : 'Select →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {filteredTopics.length > MAX_VISIBLE && !showAll && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="arcade-btn rounded-2xl bg-white px-6 py-3 text-sm font-bold text-[#172038] cursor-pointer"
                >
                  Show All {filteredTopics.length} Topics
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
