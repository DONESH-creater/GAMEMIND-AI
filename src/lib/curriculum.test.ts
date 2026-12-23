import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CURRICULUM_TOPICS,
  ALL_GAME_IDS,
  BTECH_BRANCHES,
  INTER_STREAMS,
  filterTopics,
  getBtechSubjects,
  getCurriculumStats,
  getInterSubjects,
  getSchoolSubjects,
  getTopicById,
} from './curriculum';
import {
  generateCodeTasksForTopic,
  generateLogicPuzzlesForTopic,
  generateMathQuestionsForTopic,
  generateMemoryPairsForTopic,
  generateScienceQuestionsForTopic,
  generateWordTasksForTopic,
  verifyAllSixGamesForTopic,
} from './topicContent';
import { loadAppState, recordGameResult, setSelectedTopicState } from './storage';

test('curriculum covers all School classes 1-10, Intermediate streams, and B.Tech branches/semesters', () => {
  const stats = getCurriculumStats();
  assert.ok(stats.totalTopics >= 700, `Expected comprehensive curriculum, got ${stats.totalTopics}`);
  assert.equal(stats.gamesPerTopic, 6);

  for (let c = 1; c <= 10; c++) {
    const subjects = getSchoolSubjects(c);
    assert.ok(subjects.length >= 4, `School Class ${c} should have at least 4 subjects`);
  }

  for (const stream of INTER_STREAMS) {
    for (const year of [1, 2] as const) {
      const subjects = getInterSubjects(stream, year);
      assert.ok(subjects.length >= 3, `Inter ${stream} Y${year} should have at least 3 subjects`);
    }
  }

  for (const branch of BTECH_BRANCHES) {
    for (let sem = 1; sem <= 8; sem++) {
      const subjects = getBtechSubjects(branch, sem);
      assert.ok(subjects.length >= 1, `B.Tech ${branch} Sem ${sem} should have at least 1 subject`);
    }
  }
});

test('every single topic in the entire curriculum has all 6 games with valid playable content', () => {
  const seenIds = new Set<string>();
  for (const topic of ALL_CURRICULUM_TOPICS) {
    assert.ok(!seenIds.has(topic.id), `Duplicate topic id: ${topic.id}`);
    seenIds.add(topic.id);
    assert.deepEqual(topic.supportedGames, ALL_GAME_IDS);

    const counts = verifyAllSixGamesForTopic(topic);
    assert.equal(counts['math-master'], 10, `Math Master failed for ${topic.id}`);
    assert.equal(counts['memory-match'], 6, `Memory Match failed for ${topic.id}`);
    assert.ok(counts['logic-quest'] >= 5, `Logic Quest too small for ${topic.id}`);
    assert.equal(counts['word-wizard'], 6, `Word Wizard failed for ${topic.id}`);
    assert.ok(counts['code-breaker'] >= 4, `Code Breaker too small for ${topic.id}`);
    assert.equal(counts['science-explorer'], 8, `Science Explorer failed for ${topic.id}`);
  }
});

test('generated answers and indices stay strictly in-bounds across difficulties', () => {
  const samples = [
    filterTopics({ category: 'school', classNum: 1 })[0],
    filterTopics({ category: 'school', classNum: 10, subject: 'Mathematics' })[0],
    filterTopics({ category: 'intermediate', interStream: 'MPC', interYear: 2, subject: 'Mathematics' })[0],
    filterTopics({ category: 'intermediate', interStream: 'CEC', interYear: 1 })[0],
    filterTopics({ category: 'btech', btechBranch: 'CSE', btechSemester: 3, subject: 'Data Structures' })[0],
    filterTopics({ category: 'btech', btechBranch: 'Mechanical', btechSemester: 5 })[0],
    filterTopics({ category: 'btech', btechBranch: 'AI&ML', btechSemester: 7 })[0],
  ];

  for (const topic of samples) {
    assert.ok(topic, 'Expected sample topic to exist');
    for (const diff of ['easy', 'medium', 'hard'] as const) {
      const math = generateMathQuestionsForTopic(topic, diff, 10);
      for (const q of math) {
        assert.equal(q.choices.length, 4);
        assert.ok(q.choices.includes(q.answer), `Math choice missing answer for ${topic.id}`);
      }

      const mem = generateMemoryPairsForTopic(topic, 8);
      assert.ok(mem.length >= 6);

      const logic = generateLogicPuzzlesForTopic(topic, diff, 7);
      for (const p of logic) {
        assert.ok(p.correctIdx >= 0 && p.correctIdx < p.options.length, `Logic index out of range for ${topic.id}`);
      }

      const words = generateWordTasksForTopic(topic, diff, 6);
      for (const w of words) {
        if (w.mode === 'vocab') {
          assert.ok(w.correctIdx >= 0 && w.correctIdx < w.options.length);
        }
      }

      const code = generateCodeTasksForTopic(topic, diff, 6);
      for (const c of code) {
        if (c.mode !== 'sequence') {
          assert.ok(c.correctIdx >= 0 && c.correctIdx < c.options.length);
        } else {
          assert.equal(c.stepsInOrder.length, 4);
        }
      }

      const sci = generateScienceQuestionsForTopic(topic, diff, 8);
      for (const s of sci) {
        assert.ok(s.correctIdx >= 0 && s.correctIdx < s.options.length);
      }
    }
  }
});

test('filterTopics searches accurately across all categories and storage persists topic metadata', () => {
  const bstHits = filterTopics({ search: 'binary search trees' });
  assert.ok(bstHits.length >= 1);
  assert.equal(bstHits[0].title, 'Binary search trees');

  const integrationHits = filterTopics({ category: 'intermediate', search: 'integration' });
  assert.ok(integrationHits.length >= 1);

  const init = loadAppState();
  const topic = getTopicById(bstHits[0].id)!;
  const withTopic = setSelectedTopicState(init, topic.id, {
    category: 'btech',
    boardOrUniversity: 'JNTUH (Sample Syllabus)',
    btechBranch: 'CSE',
    btechSemester: 3,
  });
  assert.equal(withTopic.selectedTopicId, topic.id);

  const { nextState, reward } = recordGameResult(withTopic, {
    sessionId: 'test_topic_session_1',
    gameId: 'code-breaker',
    difficulty: 'medium',
    score: 420,
    correct: 5,
    incorrect: 1,
    totalQuestions: 6,
    avgResponseMs: 3200,
    durationSec: 45,
    maxStreak: 4,
    completedLevel: 2,
    outcome: 'victory',
    hintsUsed: 0,
    topicId: topic.id,
    topicTitle: topic.title,
    subjectName: topic.subject,
    levelLabel: topic.levelLabel,
  });
  assert.equal(reward.session.topicId, topic.id);
  assert.equal(reward.session.topicTitle, 'Binary search trees');
  assert.equal(nextState.sessions[0].subjectName, 'Data Structures');
});
