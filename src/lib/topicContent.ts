import { CurriculumTopic, Difficulty, GameId } from './types';
import { DOMAIN_KNOWLEDGE } from './topicKnowledge';

export interface TopicMathQuestion {
  expression: string;
  answer: number;
  choices: number[];
  explanation: string;
  opName: string;
}

export interface TopicMemoryPair {
  pairKey: string;
  a: { label: string; sub: string; color: string };
  b: { label: string; sub: string; color: string };
}

export interface TopicLogicPuzzle {
  id: string;
  kind: 'Sequence' | 'Odd One Out' | 'Deduction';
  difficulty: Difficulty;
  prompt: string;
  clue?: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export type TopicWordTask =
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

export type TopicCodeTask =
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

export interface TopicScienceQuestion {
  id: string;
  branch: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function extractCleanWord(text: string): string | null {
  const tokens = text
    .toUpperCase()
    .replace(/[^A-Z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && w.length <= 12 && !['WITH', 'FROM', 'INTO', 'BASIC', 'INTRO', 'INTRODUCTION', 'AND', 'THE', 'PART', 'PARTS', 'YEAR', 'CLASS', 'CONCEPTS', 'SYSTEMS', 'FUNDAMENTALS', 'ADVANCED', 'APPLICATIONS', 'PRINCIPLES', 'METHODS', 'TYPES', 'LAWS'].includes(w));
  return tokens[0] || null;
}

function scrambleWord(word: string): string {
  if (word.length <= 2) return word;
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

function maskWord(word: string): string {
  const chars = word.split('');
  const step = word.length <= 5 ? 2 : 2;
  let maskedCount = 0;
  for (let i = 1; i < chars.length; i += step) {
    if (maskedCount >= Math.max(1, Math.floor(word.length / 2))) break;
    chars[i] = '_';
    maskedCount++;
  }
  if (maskedCount === 0 && chars.length > 1) chars[1] = '_';
  return chars.join(' ');
}

function makeNumericChoices(answer: number, spreadBase: number): number[] {
  const choiceSet = new Set<number>([answer]);
  let guard = 0;
  while (choiceSet.size < 4 && guard < 60) {
    guard++;
    const delta = randInt(-spreadBase, spreadBase);
    const cand = answer + delta;
    if (cand !== answer && cand >= 0) choiceSet.add(cand);
  }
  let fallback = 1;
  while (choiceSet.size < 4) {
    const cand = answer + fallback;
    if (!choiceSet.has(cand)) choiceSet.add(cand);
    fallback++;
  }
  return shuffle(Array.from(choiceSet));
}

// 1. MATH MASTER GENERATOR
export function generateMathQuestionsForTopic(
  topic: CurriculumTopic,
  diff: Difficulty,
  count = 10,
): TopicMathQuestion[] {
  const band = topic.gradeBand;
  const diffTier = diff === 'easy' ? 1 : diff === 'medium' ? 2 : 3;
  const titleLower = topic.title.toLowerCase();
  const questions: TopicMathQuestion[] = [];

  for (let i = 0; i < count; i++) {
    let expression = '';
    let answer = 0;
    let explanation = '';
    let opName = topic.title;

    // Gentle band 1 (Classes 1–2)
    if (band === 1) {
      const maxVal = diffTier === 1 ? 12 : diffTier === 2 ? 25 : 40;
      const mode = i % 3;
      if (mode === 0 || titleLower.includes('add') || titleLower.includes('count')) {
        const a = randInt(1, maxVal);
        const b = randInt(1, maxVal);
        answer = a + b;
        expression = `${a} + ${b}`;
        explanation = `${topic.title}: Counting up from ${a} by ${b} gives ${answer}.`;
      } else if (mode === 1 || titleLower.includes('sub')) {
        const b = randInt(1, Math.max(5, Math.floor(maxVal / 2)));
        answer = randInt(2, maxVal);
        const a = answer + b;
        expression = `${a} − ${b}`;
        explanation = `${topic.title}: Taking away ${b} from ${a} leaves ${answer}.`;
      } else {
        const a = randInt(2, diffTier === 1 ? 5 : 8);
        const b = randInt(1, diffTier === 1 ? 4 : 6);
        answer = a * b;
        expression = `${a} × ${b}`;
        explanation = `${topic.title}: ${a} groups of ${b} equals ${answer}.`;
      }
    } else if (titleLower.includes('percent') || titleLower.includes('profit') || titleLower.includes('interest') || topic.domain === 'economics' || topic.domain === 'commerce') {
      const pcts = diffTier === 1 ? [10, 20, 25, 50] : diffTier === 2 ? [10, 15, 20, 25, 40] : [5, 12, 15, 30, 75];
      const p = pcts[randInt(0, pcts.length - 1)];
      const base = randInt(2, diffTier === 1 ? 8 : 14) * 20;
      answer = Math.round((p * base) / 100);
      expression = `${p}% of ${base}`;
      explanation = `${topic.title}: (${p} ÷ 100) × ${base} = ${answer}.`;
      opName = `${topic.title} · %`;
    } else if (titleLower.includes('square') || titleLower.includes('exponent') || titleLower.includes('cube') || titleLower.includes('quadratic')) {
      if (i % 2 === 0) {
        const n = randInt(3, 6 + diffTier * 4);
        answer = n * n;
        expression = `${n}²`;
        explanation = `${topic.title}: ${n} × ${n} = ${answer}.`;
      } else {
        const n = randInt(2, 5 + diffTier * 2);
        answer = n * n * 2;
        expression = `2 × ${n}²`;
        explanation = `${topic.title}: ${n}² = ${n * n}, then × 2 = ${answer}.`;
      }
      opName = `${topic.title} · Powers`;
    } else if (titleLower.includes('algebra') || titleLower.includes('linear') || titleLower.includes('equation') || titleLower.includes('polynomial')) {
      const x = randInt(2, 6 + diffTier * 4);
      const a = randInt(2, 3 + diffTier * 2);
      const b = randInt(1, 12);
      const rhs = a * x + b;
      answer = x;
      expression = `${a}x + ${b} = ${rhs}, x`;
      explanation = `${topic.title}: Subtract ${b} (${a}x = ${rhs - b}), then divide by ${a} → x = ${x}.`;
      opName = `${topic.title} · Solve x`;
    } else if (topic.domain === 'physics' || topic.domain === 'eee' || topic.domain === 'ece') {
      if (i % 2 === 0) {
        const I = randInt(2, 4 + diffTier * 3);
        const R = randInt(2, 5 + diffTier * 3);
        answer = I * R;
        expression = `V = ${I}A × ${R}Ω`;
        explanation = `${topic.title} (Ohm's Law): V = I × R = ${I} × ${R} = ${answer} V.`;
      } else {
        const m = randInt(2, 6 + diffTier * 3);
        const a = randInt(2, 5 + diffTier * 2);
        answer = m * a;
        expression = `F = ${m}kg × ${a}m/s²`;
        explanation = `${topic.title} (Newton's 2nd): F = m × a = ${answer} N.`;
      }
      opName = `${topic.title} · Formula`;
    } else if (topic.domain === 'computer' || topic.domain === 'cybersecurity' || topic.domain === 'ai-ml' || topic.domain === 'data-science') {
      if (i % 2 === 0) {
        const exp = randInt(2, 4 + diffTier * 2);
        answer = Math.pow(2, exp);
        expression = `2^${exp} states`;
        explanation = `${topic.title}: ${exp} binary bits represent 2^${exp} = ${answer} unique values.`;
      } else {
        const n = randInt(3, 7 + diffTier * 3);
        answer = n * (n - 1) / 2;
        expression = `Pairs in n=${n}`;
        explanation = `${topic.title}: n(n−1)/2 = ${n}×${n - 1}/2 = ${answer} unique connections/pairs.`;
      }
      opName = `${topic.title} · Discrete`;
    } else if (band >= 5 && (titleLower.includes('matrix') || titleLower.includes('determinant') || titleLower.includes('vector') || titleLower.includes('calculus') || titleLower.includes('integral') || titleLower.includes('diff'))) {
      if (i % 2 === 0) {
        const a = randInt(2, 6 + diffTier);
        const b = randInt(1, 5);
        const c = randInt(1, 5);
        const d = randInt(2, 7 + diffTier);
        answer = Math.max(0, a * d - b * c);
        if (a * d - b * c < 0) {
          expression = `det [[${d}, ${b}], [${c}, ${a}]]`;
          answer = d * a - b * c;
          explanation = `${topic.title}: (${d}×${a}) − (${b}×${c}) = ${answer}.`;
        } else {
          expression = `det [[${a}, ${b}], [${c}, ${d}]]`;
          explanation = `${topic.title}: (${a}×${d}) − (${b}×${c}) = ${answer}.`;
        }
      } else {
        const coeff = randInt(2, 5 + diffTier);
        const exp = randInt(2, 4);
        const x = randInt(1, 3);
        answer = coeff * exp * Math.pow(x, exp - 1);
        expression = `d/dx(${coeff}x^${exp}) at x=${x}`;
        explanation = `${topic.title}: Derivative is ${coeff * exp}x^${exp - 1}. At x=${x}, value = ${answer}.`;
      }
      opName = `${topic.title} · Applied`;
    } else {
      // Balanced adaptive arithmetic scaled to gradeBand & difficulty
      const scale = band * 2 + diffTier * 5 + i;
      const opPick = i % 4;
      if (opPick === 0) {
        const a = randInt(4, 12 + scale);
        const b = randInt(3, 10 + scale);
        answer = a + b;
        expression = `${a} + ${b}`;
        explanation = `${topic.title} practice: ${a} + ${b} = ${answer}.`;
      } else if (opPick === 1) {
        const b = randInt(3, 8 + scale);
        answer = randInt(4, 14 + scale);
        const a = answer + b;
        expression = `${a} − ${b}`;
        explanation = `${topic.title} practice: ${a} − ${b} = ${answer}.`;
      } else if (opPick === 2) {
        const a = randInt(2, 5 + diffTier * 3 + Math.min(4, band));
        const b = randInt(2, 6 + diffTier * 2);
        answer = a * b;
        expression = `${a} × ${b}`;
        explanation = `${topic.title} practice: ${a} × ${b} = ${answer}.`;
      } else {
        const b = randInt(2, 6 + diffTier * 2);
        answer = randInt(2, 7 + diffTier * 2);
        const a = b * answer;
        expression = `${a} ÷ ${b}`;
        explanation = `${topic.title} practice: ${a} ÷ ${b} = ${answer}.`;
      }
    }

    const spread = Math.max(3, Math.round(Math.abs(answer) * 0.22) + diffTier * 2);
    questions.push({
      expression,
      answer,
      choices: makeNumericChoices(answer, spread),
      explanation,
      opName,
    });
  }
  return questions;
}

// 2. MEMORY MATCH GENERATOR
export function generateMemoryPairsForTopic(
  topic: CurriculumTopic,
  pairCount: number,
): TopicMemoryPair[] {
  const pack = DOMAIN_KNOWLEDGE[topic.domain];
  const palette = [pack.accentColor, '#6C47FF', '#2563EB', '#10B981', '#F97316', '#EC4899', '#06B6D4', '#EAB308'];

  const customPairs: TopicMemoryPair[] = [
    {
      pairKey: `topic_main_${topic.id}`,
      a: { label: topic.title.slice(0, 20), sub: 'Active Topic', color: palette[0] },
      b: { label: topic.subject.slice(0, 20), sub: topic.levelLabel, color: palette[1] },
    },
    {
      pairKey: `topic_unit_${topic.id}`,
      a: { label: topic.unit.slice(0, 20), sub: 'Unit Focus', color: palette[2] },
      b: { label: topic.domain.toUpperCase().replace('-', ' '), sub: 'Domain', color: palette[3] },
    },
  ];

  // Add domain concept pairs
  const domainPairs: TopicMemoryPair[] = pack.pairs.map((p, idx) => ({
    pairKey: `dom_${topic.domain}_${idx}`,
    a: { label: p.a, sub: p.aSub, color: p.color },
    b: { label: p.b, sub: p.bSub, color: palette[(idx + 2) % palette.length] },
  }));

  // If more pairs needed, add sibling topic pairings
  const siblingPairs: TopicMemoryPair[] = topic.siblings.slice(0, 6).map((sib, idx) => ({
    pairKey: `sib_${idx}_${sib}`,
    a: { label: sib.slice(0, 20), sub: 'Related Topic', color: palette[(idx + 1) % palette.length] },
    b: { label: `Unit #${idx + 1}`, sub: topic.subject.slice(0, 18), color: palette[(idx + 4) % palette.length] },
  }));

  const combined = [...customPairs, ...shuffle(domainPairs), ...siblingPairs];
  const unique: TopicMemoryPair[] = [];
  const seen = new Set<string>();
  for (const item of combined) {
    if (!seen.has(item.pairKey)) {
      seen.add(item.pairKey);
      unique.push(item);
    }
    if (unique.length >= pairCount) break;
  }
  return shuffle(unique);
}

// 3. LOGIC QUEST GENERATOR
export function generateLogicPuzzlesForTopic(
  topic: CurriculumTopic,
  diff: Difficulty,
  count = 7,
): TopicLogicPuzzle[] {
  const pack = DOMAIN_KNOWLEDGE[topic.domain];
  const pool: TopicLogicPuzzle[] = [];

  // Custom topic-specific odd-one-out using real siblings!
  const related = [topic.title, ...topic.siblings].slice(0, 3);
  const outsiderPool: Record<string, string> = {
    math: 'Photosynthesis',
    english: 'Voltage (V)',
    evs: 'Binary Search',
    social: 'Mitochondria',
    computer: 'Chlorophyll',
    physics: 'Pronoun',
    chemistry: 'Parliament',
    biology: 'Ohm’s Law',
    economics: 'Triangle',
    commerce: 'Oxygen Gas',
    civics: 'Compiler',
    ece: 'Adjective',
    eee: 'Tectonic Plate',
    mechanical: 'Hyperlink',
    civil: 'Noun Phrase',
    'engineering-general': 'Poetry Stanza',
    'ai-ml': 'Cooking Salt',
    'data-science': 'Past Tense',
    cybersecurity: 'Herbivore',
  };

  if (related.length >= 3) {
    const outsider = outsiderPool[topic.domain] || 'Unrelated Concept';
    const rawOpts = shuffle([...related.slice(0, 3), outsider]);
    pool.push({
      id: `tl_odd_${topic.id}`,
      kind: 'Odd One Out',
      difficulty: diff,
      prompt: `Which item does NOT belong in ${topic.subject} (${topic.levelLabel})?`,
      clue: `Think about your active topic: ${topic.title}.`,
      options: rawOpts,
      correctIdx: rawOpts.indexOf(outsider),
      explanation: `${related.slice(0, 3).join(', ')} belong to ${topic.subject}, whereas "${outsider}" comes from a different domain.`,
    });
  }

  // Domain logic items
  pack.logic.forEach((item, i) => {
    pool.push({
      id: `tl_dom_${topic.id}_${i}`,
      kind: item.kind,
      difficulty: diff,
      prompt: item.prompt,
      clue: item.clue || `Applied reasoning for ${topic.title}`,
      options: [...item.options],
      correctIdx: item.correctIdx,
      explanation: item.explanation,
    });
  });

  // Number sequence scaled to topic
  const seed = (hashSeed(topic.id) % 5) + 2;
  const step = diff === 'easy' ? seed : diff === 'medium' ? seed * 2 : seed * 3;
  const seq = [step, step * 2, step * 3, step * 4];
  const ans = step * 5;
  const seqOpts = makeNumericChoices(ans, Math.max(4, step)).map(String);
  pool.push({
    id: `tl_seq_${topic.id}`,
    kind: 'Sequence',
    difficulty: diff,
    prompt: `${seq.join(', ')}, ?`,
    clue: `Pattern challenge linked to ${topic.title}.`,
    options: seqOpts,
    correctIdx: seqOpts.indexOf(String(ans)),
    explanation: `Each value increases by +${step}, so ${seq[3]} + ${step} = ${ans}.`,
  });

  // Deductive topic-placement check
  const wrongSubjects = ['Botany Lab', 'World Cinema', 'Ancient Poetry', 'Deep-Sea Diving'].filter(
    (s) => s.toLowerCase() !== topic.subject.toLowerCase(),
  );
  const subOpts = shuffle([topic.subject, ...wrongSubjects.slice(0, 3)]);
  pool.push({
    id: `tl_ded_${topic.id}`,
    kind: 'Deduction',
    difficulty: diff,
    prompt: `A learner is studying "${topic.title}" under "${topic.unit}". Which subject is it part of?`,
    options: subOpts,
    correctIdx: subOpts.indexOf(topic.subject),
    explanation: `"${topic.title}" belongs to ${topic.subject} (${topic.levelLabel}).`,
  });

  // Ensure enough puzzles
  const baseMathLogic: TopicLogicPuzzle[] = [
    {
      id: `tl_extra_1_${topic.id}`,
      kind: 'Sequence',
      difficulty: diff,
      prompt: '2, 6, 18, 54, ?',
      options: ['72', '108', '162', '216'],
      correctIdx: 2,
      explanation: 'Each step multiplies by 3: 54 × 3 = 162.',
    },
    {
      id: `tl_extra_2_${topic.id}`,
      kind: 'Deduction',
      difficulty: diff,
      prompt: `All units in ${topic.subject} build on fundamentals. If mastering "${topic.title}" unlocks higher topics, what should you practice first when accuracy dips below 65%?`,
      options: ['Skip straight to Hard tests', 'Review core concepts on Easy/Medium', 'Stop tracking mistakes', 'Guess faster'],
      correctIdx: 1,
      explanation: 'Reinforcing fundamentals at Easy/Medium removes misconceptions before raising speed.',
    },
  ];

  const finalPool = [...pool, ...baseMathLogic];
  return finalPool.slice(0, Math.max(5, Math.min(count, finalPool.length)));
}

// 4. WORD WIZARD GENERATOR
export function generateWordTasksForTopic(
  topic: CurriculumTopic,
  diff: Difficulty,
  count = 6,
): TopicWordTask[] {
  const pack = DOMAIN_KNOWLEDGE[topic.domain];
  const tasks: TopicWordTask[] = [];

  // Include a task built directly from the active topic keyword
  const topicWord = extractCleanWord(topic.title);
  if (topicWord && !pack.terms.some((t) => t.word === topicWord)) {
    tasks.push({
      id: `tw_topic_${topic.id}`,
      mode: 'unscramble',
      difficulty: diff,
      word: topicWord,
      scrambled: scrambleWord(topicWord),
      hint: `Key word from ${topic.title} (${topic.subject}).`,
      definition: `Core concept studied in ${topic.title} under ${topic.subject} (${topic.levelLabel}).`,
    });
  }

  // Mix domain dictionary terms across unscramble / missing / vocab
  const shuffledTerms = shuffle(pack.terms);
  const wrongDefs = [
    'A random decorative label with no technical meaning.',
    'A cooking utensil used strictly in bakeries.',
    'A fictional planet outside all scientific models.',
    'A weather alert sent only during snowstorms.',
  ];

  shuffledTerms.forEach((term, i) => {
    const modePick = (i + tasks.length) % 3;
    if (modePick === 0) {
      tasks.push({
        id: `tw_u_${topic.id}_${i}`,
        mode: 'unscramble',
        difficulty: diff,
        word: term.word,
        scrambled: scrambleWord(term.word),
        hint: term.hint,
        definition: term.definition,
      });
    } else if (modePick === 1) {
      tasks.push({
        id: `tw_m_${topic.id}_${i}`,
        mode: 'missing',
        difficulty: diff,
        word: term.word,
        masked: maskWord(term.word),
        hint: term.hint,
        definition: term.definition,
      });
    } else {
      const otherDefs = shuffle(
        pack.terms.filter((other) => other.word !== term.word).map((o) => o.definition),
      );
      const distractors = [...otherDefs, ...wrongDefs].slice(0, 3);
      const options = shuffle([term.definition, ...distractors]);
      tasks.push({
        id: `tw_v_${topic.id}_${i}`,
        mode: 'vocab',
        difficulty: diff,
        word: term.word,
        prompt: `In ${topic.subject}, what does "${term.word.toLowerCase()}" mean?`,
        options,
        correctIdx: options.indexOf(term.definition),
        hint: term.hint,
        definition: term.definition,
      });
    }
  });

  // Ensure exact count by cycling if domain has fewer terms
  while (tasks.length < count) {
    const t = pack.terms[tasks.length % pack.terms.length];
    tasks.push({
      id: `tw_fill_${topic.id}_${tasks.length}`,
      mode: 'missing',
      difficulty: diff,
      word: t.word,
      masked: maskWord(t.word),
      hint: t.hint,
      definition: t.definition,
    });
  }

  return tasks.slice(0, count);
}

// 5. CODE BREAKER GENERATOR
export function generateCodeTasksForTopic(
  topic: CurriculumTopic,
  diff: Difficulty,
  count = 6,
): TopicCodeTask[] {
  const pack = DOMAIN_KNOWLEDGE[topic.domain];
  const tasks: TopicCodeTask[] = [];

  pack.codeTasks.forEach((ct, i) => {
    if (ct.mode === 'sequence' && ct.stepsInOrder) {
      tasks.push({
        id: `tc_seq_${topic.id}_${i}`,
        mode: 'sequence',
        difficulty: diff,
        title: `${ct.title}`,
        stepsInOrder: [...ct.stepsInOrder],
        explanation: ct.explanation,
      });
    } else if ((ct.mode === 'output' || ct.mode === 'bug') && ct.snippet && ct.options && ct.correctIdx !== undefined) {
      tasks.push({
        id: `tc_${ct.mode}_${topic.id}_${i}`,
        mode: ct.mode,
        difficulty: diff,
        title: ct.title,
        snippet: ct.snippet,
        options: [...ct.options],
        correctIdx: ct.correctIdx,
        explanation: ct.explanation,
      });
    }
  });

  const baseN = (hashSeed(topic.id) % 5) + 2;
  const loopSum = baseN + (baseN + 1) + (baseN + 2);
  const sumOpts = makeNumericChoices(loopSum, 6).map(String);

  const topicAnchored: TopicCodeTask[] = [
    {
      id: `tc_topic_trace_${topic.id}`,
      mode: 'output',
      difficulty: diff,
      title: `Trace the score accumulator for ${topic.title}:`,
      snippet: `points = 0\nfor round in [${baseN}, ${baseN + 1}, ${baseN + 2}]:\n  points = points + round\nprint(points)`,
      options: sumOpts,
      correctIdx: sumOpts.indexOf(String(loopSum)),
      explanation: `Adding ${baseN} + ${baseN + 1} + ${baseN + 2} gives ${loopSum}.`,
    },
    {
      id: `tc_topic_seq_${topic.id}`,
      mode: 'sequence',
      difficulty: diff,
      title: `Order a structured study & mastery workflow for "${topic.title}":`,
      stepsInOrder: [
        `1. Read core definition of ${topic.title}`,
        '2. Work through a simple example step by step',
        '3. Solve practice problems without hints',
        '4. Review mistakes and explain the rule aloud',
      ],
      explanation: `Active recall and error review lock in ${topic.title} faster than passive reading.`,
    },
    {
      id: `tc_topic_bug_${topic.id}`,
      mode: 'bug',
      difficulty: diff,
      title: `Find the logic bug in this ${topic.subject} mastery check:`,
      snippet: `1: accuracy = 92\n2: if accuracy < 50:\n3:   print("Mastered ${topic.title}")\n4: else:\n5:   print("Needs Practice")`,
      options: ['Line 1', 'Line 2 (< should be >=)', 'Line 4', 'Line 5'],
      correctIdx: 1,
      explanation: 'Line 2 flips the comparison sign; mastery requires accuracy >= threshold, not <.',
    },
  ];

  // Combine topic-anchored challenges first with domain coding tasks so round 1 immediately reflects the topic
  return [...topicAnchored, ...tasks].slice(0, count);
}

// 6. SCIENCE EXPLORER (CONCEPT CHALLENGE) GENERATOR
export function generateScienceQuestionsForTopic(
  topic: CurriculumTopic,
  diff: Difficulty,
  count = 8,
): TopicScienceQuestion[] {
  const pack = DOMAIN_KNOWLEDGE[topic.domain];
  const questions: TopicScienceQuestion[] = [];

  // Direct topic identity anchor question
  const altDomains = shuffle([
    'Classical Sculpture',
    'Culinary Pastry Arts',
    'Deep-Sea Navigation',
    'Ancient Mythology',
    'Sports Officiating',
  ]).slice(0, 3);
  const subjectOpts = shuffle([topic.subject, ...altDomains]);
  questions.push({
    id: `ts_anchor_${topic.id}`,
    branch: topic.unit,
    difficulty: diff,
    prompt: `Which subject curriculum contains the topic "${topic.title}"?`,
    options: subjectOpts,
    correctIdx: subjectOpts.indexOf(topic.subject),
    explanation: `"${topic.title}" is part of ${topic.unit} in ${topic.subject} (${topic.levelLabel}).`,
  });

  // Add all curated concept questions for this domain
  shuffle(pack.concepts).forEach((cq, i) => {
    questions.push({
      id: `ts_dom_${topic.id}_${i}`,
      branch: `${topic.subject} · ${cq.branch}`,
      difficulty: diff,
      prompt: cq.prompt,
      options: [...cq.options],
      correctIdx: cq.correctIdx,
      explanation: cq.explanation,
    });
  });

  // Cross-check sibling concepts if more questions needed
  if (topic.siblings.length >= 2) {
    const pick = topic.siblings.slice(0, 3);
    const opts = shuffle([topic.unit, 'Ancient Trade Routes', 'Stage Lighting', 'Paper Folding']);
    questions.push({
      id: `ts_unit_${topic.id}`,
      branch: topic.subject,
      difficulty: diff,
      prompt: `Topics like "${pick[0]}" and "${topic.title}" are grouped under which unit?`,
      options: opts,
      correctIdx: opts.indexOf(topic.unit),
      explanation: `Both belong to the unit "${topic.unit}" within ${topic.subject}.`,
    });
  }

  // Fill up to target count using clean logic/term definitions from the domain pack
  let fillIdx = 0;
  while (questions.length < count && pack.terms.length > 0) {
    const term = pack.terms[fillIdx % pack.terms.length];
    const distractors = shuffle(
      pack.terms.filter((o) => o.word !== term.word).map((o) => o.word),
    ).slice(0, 3);
    while (distractors.length < 3) distractors.push(`TERM_${distractors.length + 1}`);
    const opts = shuffle([term.word, ...distractors]);
    questions.push({
      id: `ts_term_${topic.id}_${fillIdx}`,
      branch: `${topic.subject} · Concept`,
      difficulty: diff,
      prompt: `Which concept matches this description: "${term.definition}"`,
      options: opts,
      correctIdx: opts.indexOf(term.word),
      explanation: `${term.word}: ${term.definition}`,
    });
    fillIdx++;
  }

  return questions.slice(0, count);
}

// Verification helper used in unit tests and UI coverage checks
export function verifyAllSixGamesForTopic(topic: CurriculumTopic): Record<GameId, number> {
  return {
    'math-master': generateMathQuestionsForTopic(topic, 'medium', 10).length,
    'memory-match': generateMemoryPairsForTopic(topic, 6).length,
    'logic-quest': generateLogicPuzzlesForTopic(topic, 'medium', 7).length,
    'word-wizard': generateWordTasksForTopic(topic, 'medium', 6).length,
    'code-breaker': generateCodeTasksForTopic(topic, 'medium', 6).length,
    'science-explorer': generateScienceQuestionsForTopic(topic, 'medium', 8).length,
  };
}
