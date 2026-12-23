import { Difficulty, TopicDomain } from './types';

export interface DomainPair {
  a: string;
  aSub: string;
  b: string;
  bSub: string;
  color: string;
}

export interface DomainTerm {
  word: string;
  hint: string;
  definition: string;
}

export interface DomainConceptQ {
  prompt: string;
  options: [string, string, string, string];
  correctIdx: number;
  explanation: string;
  branch: string;
  minDiff?: Difficulty;
}

export interface DomainCodeTask {
  mode: 'output' | 'bug' | 'sequence';
  title: string;
  snippet?: string;
  options?: [string, string, string, string];
  correctIdx?: number;
  stepsInOrder?: [string, string, string, string];
  explanation: string;
}

export interface DomainLogicItem {
  kind: 'Sequence' | 'Odd One Out' | 'Deduction';
  prompt: string;
  clue?: string;
  options: [string, string, string, string];
  correctIdx: number;
  explanation: string;
}

export interface DomainKnowledgePack {
  pairs: DomainPair[];
  terms: DomainTerm[];
  concepts: DomainConceptQ[];
  logic: DomainLogicItem[];
  codeTasks: DomainCodeTask[];
  mathPromptLabel: string;
  accentColor: string;
}

export const DOMAIN_KNOWLEDGE: Record<TopicDomain, DomainKnowledgePack> = {
  math: {
    accentColor: '#2563EB',
    mathPromptLabel: 'Quantitative Problem',
    pairs: [
      { a: 'π', aSub: 'Symbol', b: '3.1416', bSub: 'Circle Ratio', color: '#2563EB' },
      { a: 'a²+b²=c²', aSub: 'Theorem', b: 'Pythagoras', bSub: 'Right Triangle', color: '#6C47FF' },
      { a: 'sin²θ+cos²θ', aSub: 'Identity', b: '1', bSub: 'Unit Value', color: '#10B981' },
      { a: 'd/dx (xⁿ)', aSub: 'Derivative', b: 'n·xⁿ⁻¹', bSub: 'Power Rule', color: '#06B6D4' },
      { a: 'n!', aSub: 'Notation', b: 'Factorial', bSub: 'Product 1..n', color: '#EC4899' },
      { a: 'Mean', aSub: 'Measure', b: 'Sum ÷ Count', bSub: 'Average', color: '#F97316' },
      { a: 'P(A)', aSub: 'Probability', b: 'Fav ÷ Total', bSub: 'Likelihood', color: '#2563EB' },
      { a: '√64', aSub: 'Radical', b: '8', bSub: 'Root', color: '#6C47FF' },
      { a: '2³', aSub: 'Exponent', b: '8', bSub: 'Cube', color: '#10B981' },
      { a: 'Perimeter', aSub: 'Geometry', b: 'Outer Boundary', bSub: 'Length', color: '#06B6D4' },
    ],
    terms: [
      { word: 'INTEGER', hint: 'A whole number that can be positive, negative, or zero.', definition: 'A whole number without a fractional part.' },
      { word: 'FRACTION', hint: 'Numerator placed over denominator.', definition: 'A numerical quantity representing part of a whole.' },
      { word: 'ALGEBRA', hint: 'Uses letters like x and y for unknown values.', definition: 'Branch of math representing numbers with symbols and rules.' },
      { word: 'EQUATION', hint: 'Contains an equals sign balancing two expressions.', definition: 'A statement asserting two mathematical expressions are equal.' },
      { word: 'TRIANGLE', hint: 'Polygon with three edges and three angles summing to 180°.', definition: 'A closed shape with three straight sides.' },
      { word: 'PROBABILITY', hint: 'Measures how likely an event is from 0 to 1.', definition: 'The quantitative measure of the chance of an event occurring.' },
      { word: 'MATRIX', hint: 'Rectangular grid of numbers in rows and columns.', definition: 'An ordered rectangular array of numbers or symbols.' },
      { word: 'VECTORS', hint: 'Quantities that have both magnitude and direction.', definition: 'Mathematical objects defined by size and direction.' },
    ],
    concepts: [
      { prompt: 'What is the sum of interior angles in any Euclidean triangle?', options: ['90°', '180°', '270°', '360°'], correctIdx: 1, explanation: 'All three interior angles of a flat triangle always add up to 180°.', branch: 'Geometry' },
      { prompt: 'Which value represents the discriminant of ax² + bx + c = 0?', options: ['b + 4ac', 'b² − 4ac', '2ab − c', 'a² + b²'], correctIdx: 1, explanation: 'The discriminant Δ = b² − 4ac tells whether roots are real, equal, or complex.', branch: 'Algebra' },
      { prompt: 'For a fair 6-sided die, what is the probability of rolling an even number?', options: ['1/6', '1/3', '1/2', '2/3'], correctIdx: 2, explanation: 'There are 3 even faces (2, 4, 6) out of 6 total faces: 3/6 = 1/2.', branch: 'Probability' },
      { prompt: 'What is the derivative of sin(x) with respect to x?', options: ['−sin(x)', 'cos(x)', '−cos(x)', 'tan(x)'], correctIdx: 1, explanation: 'The instantaneous rate of change of sin(x) equals cos(x).', branch: 'Calculus' },
      { prompt: 'If a = 2 and common difference d = 3, what is the 4th term of the AP?', options: ['8', '11', '14', '12'], correctIdx: 1, explanation: 'a₄ = a + (4 − 1)d = 2 + 3(3) = 11.', branch: 'Sequences' },
      { prompt: 'Which number is the only even prime number?', options: ['0', '2', '4', '6'], correctIdx: 1, explanation: '2 has exactly two positive divisors (1 and 2), making it prime and even.', branch: 'Number Theory' },
      { prompt: 'What does a determinant of 0 mean for a square matrix?', options: ['It is always diagonal', 'It has no inverse (singular)', 'All entries are zero', 'It equals the identity matrix'], correctIdx: 1, explanation: 'A square matrix is invertible only when its determinant is non-zero.', branch: 'Linear Algebra' },
      { prompt: 'What is the mode of the data set [4, 7, 4, 9, 2, 4, 7]?', options: ['2', '4', '7', '9'], correctIdx: 1, explanation: 'Mode is the most frequently occurring value; 4 appears three times.', branch: 'Statistics' },
    ],
    logic: [
      { kind: 'Sequence', prompt: '3, 6, 12, 24, ?', options: ['36', '42', '48', '50'], correctIdx: 2, explanation: 'Each term doubles (×2), so 24 × 2 = 48.' },
      { kind: 'Odd One Out', prompt: 'Which expression is NOT a linear term in x?', options: ['3x', '−5x', 'x²', 'x/2'], correctIdx: 2, explanation: 'x² has degree 2 (quadratic), while the others have degree 1.' },
      { kind: 'Sequence', prompt: '1, 4, 9, 16, 25, ?', options: ['30', '35', '36', '49'], correctIdx: 2, explanation: 'These are consecutive perfect squares: 6² = 36.' },
      { kind: 'Deduction', prompt: 'If x > y and y > z, which statement must always be true?', options: ['z > x', 'x > z', 'x = z', 'y < z'], correctIdx: 1, explanation: 'By transitivity, x > y > z guarantees x > z.' },
      { kind: 'Sequence', prompt: '1, 1, 2, 3, 5, 8, ?', options: ['11', '12', '13', '15'], correctIdx: 2, explanation: 'Each Fibonacci number adds the two preceding terms: 5 + 8 = 13.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Trace the arithmetic formula step by step:', snippet: 'a = 5\nb = 3\nresult = (a + b) * (a - b)\nprint(result)', options: ['8', '15', '16', '25'], correctIdx: 2, explanation: '(5+3) × (5−3) = 8 × 2 = 16 (difference of squares a² − b²).' },
      { mode: 'sequence', title: 'Order the steps to solve ax + b = c for x:', stepsInOrder: ['Start with the equation ax + b = c', 'Subtract b from both sides', 'Divide both sides by a (a ≠ 0)', 'Verify x by substituting back'], explanation: 'Isolate the variable term first, then divide by its coefficient, and verify.' },
      { mode: 'bug', title: 'Spot the algebra mistake in computing the average:', snippet: '1: nums = [4, 6, 10]\n2: total = 4 + 6 + 10\n3: avg = total / 2\n4: print(avg)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'There are 3 numbers, so Line 3 must divide by 3 instead of 2.' },
      { mode: 'output', title: 'Evaluate this geometric area pseudocode:', snippet: 'base = 8\nheight = 6\narea = 0.5 * base * height\nprint(area)', options: ['14', '24', '28', '48'], correctIdx: 1, explanation: 'Triangle area = ½ × 8 × 6 = 24.' },
    ],
  },
  english: {
    accentColor: '#EC4899',
    mathPromptLabel: 'Word & Syllable Count',
    pairs: [
      { a: 'Noun', aSub: 'Part of Speech', b: 'Naming Word', bSub: 'Person/Place', color: '#EC4899' },
      { a: 'Verb', aSub: 'Part of Speech', b: 'Action Word', bSub: 'Doing/Being', color: '#6C47FF' },
      { a: 'Adjective', aSub: 'Part of Speech', b: 'Describes Noun', bSub: 'Modifier', color: '#2563EB' },
      { a: 'Adverb', aSub: 'Part of Speech', b: 'Modifies Verb', bSub: 'How/When', color: '#10B981' },
      { a: 'Synonym', aSub: 'Relation', b: 'Similar Meaning', bSub: 'Vocabulary', color: '#F97316' },
      { a: 'Antonym', aSub: 'Relation', b: 'Opposite Meaning', bSub: 'Vocabulary', color: '#06B6D4' },
      { a: 'Vowel', aSub: 'Letters', b: 'A E I O U', bSub: '5 Sounds', color: '#EC4899' },
      { a: 'Pronoun', aSub: 'Part of Speech', b: 'Replaces Noun', bSub: 'He/She/They', color: '#6C47FF' },
      { a: 'Prefix', aSub: 'Word Part', b: 'Added Before', bSub: 'Root Word', color: '#2563EB' },
      { a: 'Suffix', aSub: 'Word Part', b: 'Added After', bSub: 'Root Word', color: '#10B981' },
    ],
    terms: [
      { word: 'GRAMMAR', hint: 'Rules governing how sentences are built.', definition: 'The whole system and structure of a language.' },
      { word: 'PRONOUN', hint: 'Words like she, it, and they that replace nouns.', definition: 'A word that substitutes for a noun or noun phrase.' },
      { word: 'SYNONYM', hint: 'Fast and quick are examples of these.', definition: 'A word with nearly the same meaning as another.' },
      { word: 'PHONICS', hint: 'Connecting spoken sounds to written letters.', definition: 'Method of teaching reading by matching sounds with letters.' },
      { word: 'CLAUSE', hint: 'Group of words containing a subject and verb.', definition: 'A syntactic unit forming part of a sentence.' },
      { word: 'CONCISE', hint: 'Saying more with fewer, clearer words.', definition: 'Expressing much in few words cleanly.' },
      { word: 'METAPHOR', hint: 'Direct comparison without using like or as.', definition: 'Figure of speech describing one thing as another.' },
      { word: 'COHERENT', hint: 'Clear, logical, and easy to follow writing.', definition: 'Logical and consistent across all sentences.' },
    ],
    concepts: [
      { prompt: 'Which word is an adjective in: "The bright student solved the puzzle quickly"?', options: ['student', 'bright', 'solved', 'quickly'], correctIdx: 1, explanation: '"Bright" describes the noun "student", making it an adjective.', branch: 'Parts of Speech' },
      { prompt: 'Choose the correct tense: "She ___ to school every morning."', options: ['go', 'goes', 'going', 'gone'], correctIdx: 1, explanation: 'Third-person singular present simple takes -es ("goes").', branch: 'Tenses' },
      { prompt: 'Which pair contains antonyms (opposite meanings)?', options: ['Happy / Joyful', 'Silent / Loud', 'Big / Huge', 'Begin / Start'], correctIdx: 1, explanation: 'Silent and Loud carry opposite meanings.', branch: 'Vocabulary' },
      { prompt: 'Which punctuation mark ends a direct question?', options: ['Period (.)', 'Comma (,)', 'Question mark (?)', 'Colon (:)'], correctIdx: 2, explanation: 'Direct interrogative sentences end with a question mark.', branch: 'Punctuation' },
      { prompt: 'Identify the passive voice sentence:', options: ['The chef cooked dinner.', 'Dinner was cooked by the chef.', 'The chef cooks daily.', 'Cook the dinner now.'], correctIdx: 1, explanation: 'In passive voice, the receiver ("Dinner") becomes the subject.', branch: 'Voice' },
      { prompt: 'Which article belongs before the word "hour"?', options: ['a', 'an', 'the (always)', 'none'], correctIdx: 1, explanation: '"Hour" begins with a silent h and a vowel sound, so we use "an hour".', branch: 'Articles' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which word is NOT a noun?', options: ['River', 'Teacher', 'Quickly', 'Library'], correctIdx: 2, explanation: '"Quickly" is an adverb; the others name places or people.' },
      { kind: 'Sequence', prompt: 'A, C, E, G, ?', options: ['H', 'I', 'J', 'K'], correctIdx: 1, explanation: 'Each step skips one letter of the alphabet.' },
      { kind: 'Deduction', prompt: 'If a prefix "un-" reverses meaning, what does "unfair" mean?', options: ['Very fair', 'Not fair', 'Almost fair', 'Twice as fair'], correctIdx: 1, explanation: 'The prefix "un-" adds negation: not fair.' },
      { kind: 'Odd One Out', prompt: 'Which letter is a consonant?', options: ['A', 'E', 'O', 'M'], correctIdx: 3, explanation: 'A, E, and O are vowels; M is a consonant.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the steps to write a clear paragraph:', stepsInOrder: ['Write a clear topic sentence', 'Add supporting facts or examples', 'Explain how the examples connect', 'Close with a concluding sentence'], explanation: 'Strong paragraphs flow from main idea → evidence → explanation → conclusion.' },
      { mode: 'output', title: 'What sentence does this rule produce?', snippet: 'subject = "Asha"\nverb = "reads"\nobject = "science books"\nprint(subject + " " + verb + " " + object + ".")', options: ['Asha reads science books.', 'reads Asha science books.', 'Asha science books.', 'Error'], correctIdx: 0, explanation: 'Standard English SVO order combines Subject + Verb + Object.' },
      { mode: 'bug', title: 'Which line has a subject-verb agreement error?', snippet: '1: The cat sleeps.\n2: The dogs bark.\n3: The birds flies south.\n4: We learn daily.', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Plural subject "birds" requires "fly", not "flies".' },
    ],
  },
  evs: {
    accentColor: '#10B981',
    mathPromptLabel: 'Nature & Daily Math',
    pairs: [
      { a: 'Roots', aSub: 'Plant Part', b: 'Absorb Water', bSub: 'Function', color: '#10B981' },
      { a: 'Leaves', aSub: 'Plant Part', b: 'Make Food', bSub: 'Photosynthesis', color: '#059669' },
      { a: 'Heart', aSub: 'Organ', b: 'Pumps Blood', bSub: 'Circulation', color: '#EC4899' },
      { a: 'Lungs', aSub: 'Organ', b: 'Breathing', bSub: 'Oxygen', color: '#06B6D4' },
      { a: 'Evaporation', aSub: 'Water Cycle', b: 'Liquid → Vapour', bSub: 'Heating', color: '#2563EB' },
      { a: 'Condensation', aSub: 'Water Cycle', b: 'Vapour → Clouds', bSub: 'Cooling', color: '#6C47FF' },
      { a: 'Herbivore', aSub: 'Diet', b: 'Eats Plants', bSub: 'Animal', color: '#10B981' },
      { a: 'Carnivore', aSub: 'Diet', b: 'Eats Meat', bSub: 'Animal', color: '#F97316' },
      { a: 'Sun', aSub: 'Solar System', b: 'Nearest Star', bSub: 'Energy Source', color: '#EAB308' },
      { a: 'Soil', aSub: 'Resource', b: 'Supports Plants', bSub: 'Earth', color: '#92400E' },
    ],
    terms: [
      { word: 'HABITAT', hint: 'Natural home of a plant or animal.', definition: 'The natural environment where an organism lives.' },
      { word: 'SHELTER', hint: 'A house protects us from rain, wind, and sun.', definition: 'A place giving protection from weather and danger.' },
      { word: 'NUTRITION', hint: 'Taking in healthy food for growth and energy.', definition: 'The process of obtaining food needed for health and growth.' },
      { word: 'CLIMATE', hint: 'Usual weather pattern over many years.', definition: 'Long-term average weather conditions in a region.' },
      { word: 'RECYCLE', hint: 'Turn waste paper or plastic into new items.', definition: 'Converting waste materials into reusable objects.' },
      { word: 'OXYGEN', hint: 'Gas in air that humans breathe to live.', definition: 'Essential gas supporting respiration and combustion.' },
    ],
    concepts: [
      { prompt: 'Which part of a plant makes food using sunlight?', options: ['Roots', 'Stem', 'Leaves', 'Bark'], correctIdx: 2, explanation: 'Green leaves contain chlorophyll to trap sunlight for making food.', branch: 'Plants' },
      { prompt: 'Which step of the water cycle forms clouds in the sky?', options: ['Evaporation', 'Condensation', 'Collection', 'Absorption'], correctIdx: 1, explanation: 'Water vapour cools high in the sky and condenses into tiny cloud droplets.', branch: 'Water Cycle' },
      { prompt: 'Which organ helps us breathe air in and out?', options: ['Stomach', 'Lungs', 'Bones', 'Skin'], correctIdx: 1, explanation: 'Lungs take in oxygen and release carbon dioxide.', branch: 'Human Body' },
      { prompt: 'Which of these is a renewable natural resource?', options: ['Coal', 'Petroleum', 'Sunlight', 'Natural gas'], correctIdx: 2, explanation: 'Sunlight is replenished continuously and does not run out with use.', branch: 'Environment' },
      { prompt: 'What should you do first to keep your surroundings clean?', options: ['Throw waste in drains', 'Sort wet and dry waste in bins', 'Burn plastic outdoors', 'Leave taps running'], correctIdx: 1, explanation: 'Segregating biodegradable and recyclable waste keeps neighbourhoods healthy.', branch: 'Cleanliness' },
      { prompt: 'Which planet is closest to the Sun?', options: ['Earth', 'Mars', 'Mercury', 'Jupiter'], correctIdx: 2, explanation: 'Mercury is the innermost planet in our solar system.', branch: 'Solar System' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which item is a non-living thing?', options: ['Mango tree', 'Butterfly', 'Rock', 'Puppy'], correctIdx: 2, explanation: 'A rock does not grow, breathe, or reproduce.' },
      { kind: 'Odd One Out', prompt: 'Which mode of transport travels on water?', options: ['Train', 'Aeroplane', 'Ship', 'Bus'], correctIdx: 2, explanation: 'A ship is designed to travel on seas and rivers.' },
      { kind: 'Deduction', prompt: 'Plants need water and sunlight. If a plant is kept in a dark cupboard, what happens?', options: ['It grows faster', 'It turns pale and weak', 'It turns into rock', 'It makes extra fruit'], correctIdx: 1, explanation: 'Without sunlight, plants cannot perform photosynthesis.' },
      { kind: 'Sequence', prompt: 'Seed → Sprout → Young Plant → ?', options: ['Pebble', 'Full-grown Tree', 'Cloud', 'Fossil'], correctIdx: 1, explanation: 'A plant grows through seedling stages into a mature plant or tree.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Put the water cycle in the correct order:', stepsInOrder: ['Sun heats rivers and oceans', 'Water evaporates into vapour', 'Vapour cools to form clouds', 'Rain falls back to Earth'], explanation: 'Evaporation → Condensation → Precipitation drives Earth’s continuous water cycle.' },
      { mode: 'sequence', title: 'Order the food chain from producer to top consumer:', stepsInOrder: ['Sunlight provides energy', 'Grass makes food (producer)', 'Deer eats grass (herbivore)', 'Lion eats deer (carnivore)'], explanation: 'Energy flows from Sun → producers → herbivores → carnivores.' },
      { mode: 'bug', title: 'Spot the unhealthy habit in this daily routine:', snippet: '1: Brush teeth morning & night\n2: Drink clean boiled water\n3: Eat meals without washing hands\n4: Sleep 8 hours', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Always wash hands with soap before eating to avoid germs.' },
    ],
  },
  social: {
    accentColor: '#F97316',
    mathPromptLabel: 'Map Scale & Years',
    pairs: [
      { a: 'North', aSub: 'Direction', b: 'Top of Map', bSub: 'Standard', color: '#F97316' },
      { a: 'Atlas', aSub: 'Tool', b: 'Book of Maps', bSub: 'Geography', color: '#2563EB' },
      { a: 'Constitution', aSub: 'Civics', b: 'Supreme Law', bSub: 'India', color: '#6C47FF' },
      { a: 'Globe', aSub: 'Model', b: '3D Earth', bSub: 'Spherical', color: '#06B6D4' },
      { a: 'Pacific', aSub: 'Ocean', b: 'Largest Ocean', bSub: 'Earth', color: '#2563EB' },
      { a: 'Asia', aSub: 'Continent', b: 'Largest Continent', bSub: 'Earth', color: '#10B981' },
      { a: 'Parliament', aSub: 'Body', b: 'Makes Laws', bSub: 'Legislature', color: '#6C47FF' },
      { a: 'Judiciary', aSub: 'Branch', b: 'Interprets Laws', bSub: 'Courts', color: '#EC4899' },
    ],
    terms: [
      { word: 'DEMOCRACY', hint: 'Government of, by, and for the people.', definition: 'A system where citizens elect representatives to govern.' },
      { word: 'CONTINENT', hint: 'One of the seven large landmasses on Earth.', definition: 'A vast continuous expanse of land on Earth.' },
      { word: 'RESOURCES', hint: 'Materials useful to humans from nature or effort.', definition: 'Assets such as water, soil, and minerals used to meet needs.' },
      { word: 'MONSOON', hint: 'Seasonal wind pattern bringing heavy rainfall.', definition: 'Major seasonal reversing wind system bringing rain.' },
      { word: 'CITIZEN', hint: 'Recognised member of a country with rights and duties.', definition: 'A legally recognised member of a sovereign state.' },
      { word: 'HISTORY', hint: 'Systematic study of past events and civilisations.', definition: 'The study and record of past human events.' },
    ],
    concepts: [
      { prompt: 'Which direction is directly opposite to East on a compass?', options: ['North', 'South', 'West', 'North-East'], correctIdx: 2, explanation: 'On a standard compass rose, West sits 180° opposite East.', branch: 'Geography' },
      { prompt: 'Which is the largest continent on Earth by area?', options: ['Africa', 'Europe', 'Asia', 'Australia'], correctIdx: 2, explanation: 'Asia covers roughly 30% of Earth’s total land area.', branch: 'Geography' },
      { prompt: 'Which branch of government interprets laws and resolves disputes?', options: ['Legislature', 'Executive', 'Judiciary', 'Press'], correctIdx: 2, explanation: 'Independent courts form the Judiciary to uphold the law.', branch: 'Civics' },
      { prompt: 'Why are ancient civilisations like Indus Valley found near rivers?', options: ['Rivers provided water and fertile soil', 'Mountains were unavailable', 'Desert sand was colder', 'Boats carried computers'], correctIdx: 0, explanation: 'River valleys enabled farming, drinking water, and trade routes.', branch: 'History' },
      { prompt: 'Which document serves as the supreme law of India?', options: ['The Gazette', 'The Constitution of India', 'The Atlas', 'The Budget Book'], correctIdx: 1, explanation: 'India’s Constitution defines government structure, rights, and duties.', branch: 'Civics' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which is NOT a continent?', options: ['Asia', 'Africa', 'Europe', 'Pacific'], correctIdx: 3, explanation: 'Pacific is an ocean; Asia, Africa, and Europe are continents.' },
      { kind: 'Deduction', prompt: 'If you face North and turn 90° clockwise, which direction are you facing?', options: ['East', 'West', 'South', 'North-West'], correctIdx: 0, explanation: 'Turning right (clockwise) from North points straight East.' },
      { kind: 'Sequence', prompt: 'Ancient → Medieval → ?', options: ['Prehistoric', 'Modern', 'Ice Age', 'Stone Age'], correctIdx: 1, explanation: 'Historical periods move chronologically from Ancient to Medieval to Modern.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the steps to read a map accurately:', stepsInOrder: ['Check the map title and topic', 'Locate the North arrow / compass', 'Read the legend symbols', 'Measure distance using the scale bar'], explanation: 'Title → Orientation → Legend → Scale prevents misinterpreting any map.' },
      { mode: 'sequence', title: 'Sequence how a bill becomes a law in a democracy:', stepsInOrder: ['Draft and introduce the bill', 'Debate and vote in legislature', 'Review in second house / committee', 'Receive head of state assent'], explanation: 'Checks across drafting, debate, voting, and assent ensure fair legislation.' },
      { mode: 'bug', title: 'Spot the false statement about democratic elections:', snippet: '1: Secret ballot protects voters\n2: Voting age is fixed by law\n3: Only one party is allowed to contest\n4: Elections happen periodically', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'A true democracy requires multi-party competition and free choice.' },
    ],
  },
  computer: {
    accentColor: '#06B6D4',
    mathPromptLabel: 'Binary & Complexity Math',
    pairs: [
      { a: 'CPU', aSub: 'Hardware', b: 'Processor', bSub: 'Brain of PC', color: '#06B6D4' },
      { a: 'RAM', aSub: 'Memory', b: 'Volatile / Fast', bSub: 'Working Memory', color: '#6C47FF' },
      { a: '8 Bits', aSub: 'Binary', b: '1 Byte', bSub: 'Data Unit', color: '#2563EB' },
      { a: 'LIFO', aSub: 'Order', b: 'Stack', bSub: 'Data Structure', color: '#10B981' },
      { a: 'FIFO', aSub: 'Order', b: 'Queue', bSub: 'Data Structure', color: '#F97316' },
      { a: 'O(log n)', aSub: 'Complexity', b: 'Binary Search', bSub: 'Sorted Array', color: '#EC4899' },
      { a: 'HTML', aSub: 'Web', b: 'Page Structure', bSub: 'Markup', color: '#2563EB' },
      { a: 'CSS', aSub: 'Web', b: 'Visual Styling', bSub: 'Layout/Colors', color: '#6C47FF' },
      { a: 'OS', aSub: 'Software', b: 'Manages Hardware', bSub: 'Scheduling', color: '#10B981' },
      { a: 'Loop', aSub: 'Control Flow', b: 'Repeats Steps', bSub: 'Iteration', color: '#06B6D4' },
    ],
    terms: [
      { word: 'ALGORITHM', hint: 'Step-by-step recipe to solve a problem.', definition: 'A finite sequence of clear instructions to compute a result.' },
      { word: 'VARIABLE', hint: 'A named container holding a data value.', definition: 'A symbolic storage location whose value can change.' },
      { word: 'COMPILER', hint: 'Translates high-level code to machine instructions.', definition: 'Program that translates source code into executable code.' },
      { word: 'RECURSION', hint: 'A function that calls itself with a base case.', definition: 'Problem-solving technique where a function invokes itself.' },
      { word: 'DEADLOCK', hint: 'Two processes wait forever for each other’s resource.', definition: 'A state where blocked processes wait indefinitely in a cycle.' },
      { word: 'DEBUGGING', hint: 'Finding and fixing errors in software.', definition: 'The process of identifying and removing code defects.' },
      { word: 'HARDWARE', hint: 'Physical parts like keyboard, monitor, and CPU.', definition: 'Tangible physical components of a computer system.' },
      { word: 'DATABASE', hint: 'Structured collection of persistent data.', definition: 'An organised collection of data stored for fast access.' },
    ],
    concepts: [
      { prompt: 'Which data structure follows First-In, First-Out (FIFO) ordering?', options: ['Stack', 'Queue', 'Binary Tree', 'Hash Table'], correctIdx: 1, explanation: 'Queues remove the earliest inserted element first, like a ticket line.', branch: 'Data Structures' },
      { prompt: 'What is the time complexity of binary search on a sorted array of n items?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], correctIdx: 1, explanation: 'Each comparison halves the remaining search space, giving logarithmic time.', branch: 'Algorithms' },
      { prompt: 'Which hardware device is an OUTPUT device?', options: ['Keyboard', 'Mouse', 'Monitor', 'Microphone'], correctIdx: 2, explanation: 'A monitor displays processed information outward to the user.', branch: 'Hardware' },
      { prompt: 'In OOP, what does Encapsulation primarily achieve?', options: ['Bundles data and methods while hiding internals', 'Makes loops run faster', 'Deletes unused files', 'Replaces RAM with disk'], correctIdx: 0, explanation: 'Encapsulation protects object state behind controlled public methods.', branch: 'OOP' },
      { prompt: 'Which condition is NOT one of Coffman’s four deadlock conditions?', options: ['Mutual Exclusion', 'Hold and Wait', 'Circular Wait', 'Preemption Allowed'], correctIdx: 3, explanation: 'Deadlock requires NO preemption; allowing preemption breaks deadlocks.', branch: 'Operating Systems' },
      { prompt: 'What does a Binary Search Tree guarantee for every node?', options: ['Left subtree < node < right subtree', 'All leaves have equal values', 'Root is always 0', 'Only two total nodes exist'], correctIdx: 0, explanation: 'BST ordering makes searching, insertion, and sorted traversal efficient.', branch: 'Data Structures' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which is an input device?', options: ['Monitor', 'Speaker', 'Printer', 'Keyboard'], correctIdx: 3, explanation: 'Keyboard sends data into the computer; the others output results.' },
      { kind: 'Sequence', prompt: '1 byte, 2 bytes, 4 bytes, 8 bytes, ?', options: ['10 bytes', '12 bytes', '16 bytes', '24 bytes'], correctIdx: 2, explanation: 'Powers of 2 double each step: 8 × 2 = 16.' },
      { kind: 'Deduction', prompt: 'A recursive function has no base case. What will happen?', options: ['Runs once cleanly', 'Causes infinite recursion / stack overflow', 'Sorts faster', 'Returns 0'], correctIdx: 1, explanation: 'Without a stopping condition, calls stack until memory runs out.' },
      { kind: 'Odd One Out', prompt: 'Which is NOT a sorting algorithm?', options: ['Merge Sort', 'Quick Sort', 'Bubble Sort', 'Binary Search'], correctIdx: 3, explanation: 'Binary Search locates an element; the other three sort data.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'What value does this loop print?', snippet: 'total = 0\nfor i in [2, 4, 6]:\n  total = total + i\nprint(total)', options: ['6', '8', '12', '48'], correctIdx: 2, explanation: 'Adding 2 + 4 + 6 yields 12.' },
      { mode: 'bug', title: 'Which line causes an infinite loop?', snippet: '1: i = 0\n2: while i < 5:\n3:   print(i)\n4:   i = i - 1', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 3, explanation: 'Line 4 decrements i instead of incrementing i, so i < 5 stays true forever.' },
      { mode: 'sequence', title: 'Order the steps of Binary Search:', stepsInOrder: ['Set low = 0 and high = n − 1', 'Compute mid = floor((low + high) / 2)', 'Compare arr[mid] with target', 'Discard half the range and repeat'], explanation: 'Halving a sorted array each iteration gives O(log n) search speed.' },
      { mode: 'output', title: 'Trace the stack operations:', snippet: 'stack = []\npush(3)\npush(7)\npop()\npush(9)\nprint(peek())', options: ['3', '7', '9', 'Empty'], correctIdx: 2, explanation: '7 is popped off the top, then 9 is pushed, leaving 9 on top.' },
    ],
  },
  physics: {
    accentColor: '#6C47FF',
    mathPromptLabel: 'Physics Numericals',
    pairs: [
      { a: 'F = m × a', aSub: 'Newton 2nd', b: 'Force', bSub: 'Newtons (N)', color: '#6C47FF' },
      { a: 'V = I × R', aSub: "Ohm's Law", b: 'Voltage', bSub: 'Volts (V)', color: '#2563EB' },
      { a: 'KE = ½mv²', aSub: 'Formula', b: 'Kinetic Energy', bSub: 'Joules (J)', color: '#F97316' },
      { a: 'v = f × λ', aSub: 'Wave Eq.', b: 'Wave Speed', bSub: 'm/s', color: '#06B6D4' },
      { a: 'Power', aSub: 'Rate', b: 'Work ÷ Time', bSub: 'Watts (W)', color: '#10B981' },
      { a: 'SI Force', aSub: 'Unit', b: 'Newton (N)', bSub: 'kg·m/s²', color: '#EC4899' },
      { a: 'Refraction', aSub: 'Optics', b: 'Bending of Light', bSub: 'Media Change', color: '#2563EB' },
      { a: 'Inertia', aSub: 'Property', b: 'Resists Change', bSub: 'Newton 1st', color: '#6C47FF' },
    ],
    terms: [
      { word: 'VELOCITY', hint: 'Speed with a specific direction.', definition: 'Rate of change of displacement with respect to time.' },
      { word: 'GRAVITY', hint: 'Force pulling objects with mass together.', definition: 'Universal attractive force between masses.' },
      { word: 'FRICTION', hint: 'Opposes sliding motion between surfaces.', definition: 'Contact force resisting relative motion.' },
      { word: 'MOMENTUM', hint: 'Product of mass and velocity (p = mv).', definition: 'Measure of an object’s quantity of motion.' },
      { word: 'VOLTAGE', hint: 'Electric potential difference driving current.', definition: 'Energy transferred per unit electric charge.' },
      { word: 'PHOTON', hint: 'Quantum packet of electromagnetic light.', definition: 'Elementary particle of light energy.' },
    ],
    concepts: [
      { prompt: 'If you double an object’s speed, its kinetic energy becomes:', options: ['Half', 'Twice', 'Four times', 'Unchanged'], correctIdx: 2, explanation: 'KE = ½mv², so velocity is squared: 2² = 4 times larger.', branch: 'Mechanics' },
      { prompt: 'According to Ohm’s Law, if V = 12 V and R = 4 Ω, current I is:', options: ['2 A', '3 A', '8 A', '48 A'], correctIdx: 1, explanation: 'I = V ÷ R = 12 ÷ 4 = 3 A.', branch: 'Electricity' },
      { prompt: 'Why does sound NOT travel through outer space vacuum?', options: ['Space is too cold', 'Sound needs a material medium', 'Gravity blocks sound', 'Light stops sound'], correctIdx: 1, explanation: 'Sound is a mechanical wave requiring particles to vibrate.', branch: 'Waves & Sound' },
      { prompt: 'What angle relationship holds in the Law of Reflection?', options: ['i > r', 'i < r', 'i = r', 'i + r = 90°'], correctIdx: 2, explanation: 'The angle of incidence always equals the angle of reflection.', branch: 'Optics' },
      { prompt: 'Which SI unit measures electric resistance?', options: ['Ampere', 'Volt', 'Ohm', 'Watt'], correctIdx: 2, explanation: 'Resistance is measured in Ohms (Ω).', branch: 'Electricity' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which quantity is a scalar (no direction)?', options: ['Velocity', 'Displacement', 'Force', 'Temperature'], correctIdx: 3, explanation: 'Temperature has magnitude only, while the others are vectors.' },
      { kind: 'Deduction', prompt: 'Two resistors in series are 4 Ω and 6 Ω. Total resistance is:', options: ['2 Ω', '2.4 Ω', '10 Ω', '24 Ω'], correctIdx: 2, explanation: 'Series resistances add directly: R_total = 4 + 6 = 10 Ω.' },
      { kind: 'Odd One Out', prompt: 'Which does NOT belong to electromagnetic waves?', options: ['Radio waves', 'X-rays', 'Sound waves', 'Visible light'], correctIdx: 2, explanation: 'Sound waves are mechanical; the others are electromagnetic.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Compute kinetic energy with this script:', snippet: 'm = 4\nv = 5\nke = 0.5 * m * v * v\nprint(ke)', options: ['10', '20', '50', '100'], correctIdx: 2, explanation: '0.5 × 4 × 25 = 50 Joules.' },
      { mode: 'sequence', title: 'Order the steps to apply Newton’s 2nd Law:', stepsInOrder: ['Identify all forces on the object', 'Draw a free-body diagram', 'Compute the net force F_net', 'Solve acceleration a = F_net / m'], explanation: 'Summing vector forces accurately precedes dividing by mass.' },
      { mode: 'bug', title: 'Find the bug in this speed calculator:', snippet: '1: distance = 120\n2: time = 4\n3: speed = time / distance\n4: print(speed)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Speed = distance / time, not time / distance.' },
    ],
  },
  chemistry: {
    accentColor: '#F59E0B',
    mathPromptLabel: 'Moles & Atomic Math',
    pairs: [
      { a: 'H₂O', aSub: 'Formula', b: 'Water', bSub: 'Compound', color: '#06B6D4' },
      { a: 'NaCl', aSub: 'Formula', b: 'Table Salt', bSub: 'Ionic', color: '#2563EB' },
      { a: 'pH 7', aSub: 'Scale', b: 'Neutral', bSub: 'Pure Water', color: '#10B981' },
      { a: 'Electron', aSub: 'Particle', b: 'Negative (−)', bSub: 'Orbits Nucleus', color: '#6C47FF' },
      { a: 'Proton', aSub: 'Particle', b: 'Positive (+)', bSub: 'Atomic Number', color: '#EC4899' },
      { a: 'Covalent', aSub: 'Bond', b: 'Shares Electrons', bSub: 'Non-metals', color: '#F97316' },
      { a: 'CO₂', aSub: 'Gas', b: 'Carbon Dioxide', bSub: '1C + 2O', color: '#D97706' },
      { a: 'Au', aSub: 'Symbol', b: 'Gold', bSub: 'Metal', color: '#EAB308' },
    ],
    terms: [
      { word: 'MOLECULE', hint: 'Two or more atoms bonded together.', definition: 'A group of atoms chemically bonded together.' },
      { word: 'CATALYST', hint: 'Speeds up a reaction without being consumed.', definition: 'Substance lowering activation energy of a reaction.' },
      { word: 'ISOTOPE', hint: 'Same protons, different number of neutrons.', definition: 'Atoms of the same element with different mass numbers.' },
      { word: 'POLYMER', hint: 'Long repeating chain of monomer units.', definition: 'Large molecule composed of many repeated subunits.' },
      { word: 'OXIDATION', hint: 'Loss of electrons during a redox reaction.', definition: 'Chemical process involving loss of electrons.' },
      { word: 'SOLVENT', hint: 'The liquid that dissolves a solute.', definition: 'Substance dissolving another to form a solution.' },
    ],
    concepts: [
      { prompt: 'What is the approximate pH of a strong acid like lemon juice or HCl?', options: ['Below 7', 'Exactly 7', 'Between 8 and 10', 'Exactly 14'], correctIdx: 0, explanation: 'Acids sit between pH 0 and 6.9; lower pH means stronger acidity.', branch: 'Acids & Bases' },
      { prompt: 'Which bond forms when two atoms share electron pairs?', options: ['Ionic', 'Covalent', 'Metallic', 'Hydrogen'], correctIdx: 1, explanation: 'Covalent bonding involves sharing outer electrons.', branch: 'Bonding' },
      { prompt: 'Which element has atomic number 6 and forms the backbone of organic chemistry?', options: ['Oxygen', 'Nitrogen', 'Carbon', 'Silicon'], correctIdx: 2, explanation: 'Carbon has 6 protons and forms four versatile covalent bonds.', branch: 'Periodic Table' },
      { prompt: 'What defines an exothermic chemical reaction?', options: ['Absorbs heat from surroundings', 'Releases heat energy', 'Requires zero atoms', 'Only occurs in ice'], correctIdx: 1, explanation: 'Exothermic reactions transfer thermal energy out to the surroundings.', branch: 'Reactions' },
      { prompt: 'In electrochemistry, oxidation always occurs at which electrode?', options: ['Anode', 'Cathode', 'Insulator', 'Salt bridge'], correctIdx: 0, explanation: 'Remember "An Ox, Red Cat": oxidation at Anode, reduction at Cathode.', branch: 'Electrochemistry' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which element is a noble gas?', options: ['Helium', 'Neon', 'Argon', 'Chlorine'], correctIdx: 3, explanation: 'Chlorine is a reactive halogen; the others are inert noble gases.' },
      { kind: 'Deduction', prompt: 'An atom has 8 protons and 8 neutrons. What is its mass number?', options: ['8', '16', '24', '64'], correctIdx: 1, explanation: 'Mass number = protons + neutrons = 8 + 8 = 16.' },
      { kind: 'Odd One Out', prompt: 'Which change is a PHYSICAL change (not chemical)?', options: ['Rusting iron', 'Burning wood', 'Melting ice', 'Digesting food'], correctIdx: 2, explanation: 'Melting ice only changes state; water stays H₂O.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the steps to balance a chemical equation:', stepsInOrder: ['Write correct reactant & product formulas', 'Count atoms of each element on both sides', 'Adjust coefficients (never subscripts)', 'Recount to verify conservation of mass'], explanation: 'Mass is conserved only when both sides have equal atom counts.' },
      { mode: 'output', title: 'Classify the pH reading:', snippet: 'ph = 11\nif ph < 7: print("Acid")\nelif ph == 7: print("Neutral")\nelse: print("Base")', options: ['Acid', 'Neutral', 'Base', 'Salt'], correctIdx: 2, explanation: 'Any pH greater than 7 indicates a basic (alkaline) solution.' },
      { mode: 'bug', title: 'Spot the error in calculating molar mass of H₂O:', snippet: '1: H_mass = 1\n2: O_mass = 16\n3: total = H_mass + O_mass\n4: print(total)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Water has TWO hydrogen atoms, so Line 3 must be 2 * H_mass + O_mass = 18 g/mol.' },
    ],
  },
  biology: {
    accentColor: '#10B981',
    mathPromptLabel: 'Genetics & Bio Counts',
    pairs: [
      { a: 'Mitochondria', aSub: 'Organelle', b: 'Makes ATP Energy', bSub: 'Powerhouse', color: '#10B981' },
      { a: 'DNA', aSub: 'Molecule', b: 'Genetic Code', bSub: 'Double Helix', color: '#6C47FF' },
      { a: 'Chloroplast', aSub: 'Plant Cell', b: 'Photosynthesis', bSub: 'Chlorophyll', color: '#059669' },
      { a: 'Nucleus', aSub: 'Organelle', b: 'Control Center', bSub: 'Holds DNA', color: '#2563EB' },
      { a: 'Xylem', aSub: 'Plant Tissue', b: 'Transports Water', bSub: 'Roots → Leaves', color: '#06B6D4' },
      { a: 'Phloem', aSub: 'Plant Tissue', b: 'Transports Food', bSub: 'Sugars', color: '#F97316' },
      { a: 'Ribosome', aSub: 'Organelle', b: 'Builds Proteins', bSub: 'Translation', color: '#EC4899' },
      { a: 'Hemoglobin', aSub: 'Protein', b: 'Carries Oxygen', bSub: 'Red Blood Cell', color: '#EF4444' },
    ],
    terms: [
      { word: 'MITOSIS', hint: 'Cell division creating two identical daughter cells.', definition: 'Division of a nucleus yielding genetically identical cells.' },
      { word: 'OSMOSIS', hint: 'Diffusion of water across a semi-permeable membrane.', definition: 'Net movement of water from high to low water potential.' },
      { word: 'GENETICS', hint: 'Study of heredity and inherited traits.', definition: 'Branch of biology studying genes and variation.' },
      { word: 'ECOSYSTEM', hint: 'Community of organisms interacting with their habitat.', definition: 'Biological community plus its non-living environment.' },
      { word: 'ENZYME', hint: 'Biological protein catalyst speeding reactions.', definition: 'Protein that accelerates biochemical reactions.' },
      { word: 'VACCINE', hint: 'Trains the immune system against a pathogen.', definition: 'Preparation stimulating acquired immunity safely.' },
    ],
    concepts: [
      { prompt: 'Which organelle synthesises proteins inside both plant and animal cells?', options: ['Ribosome', 'Vacuole', 'Cell wall', 'Lysosome'], correctIdx: 0, explanation: 'Ribosomes read mRNA to assemble amino acids into proteins.', branch: 'Cell Biology' },
      { prompt: 'Which vascular tissue transports water upward from roots to leaves?', options: ['Phloem', 'Xylem', 'Epidermis', 'Stomata'], correctIdx: 1, explanation: 'Xylem vessels pull water and dissolved minerals upward.', branch: 'Plant Physiology' },
      { prompt: 'In Mendelian genetics, crossing Tt × Tt gives what dominant:recessive ratio?', options: ['1 : 1', '3 : 1', '2 : 1', '4 : 0'], correctIdx: 1, explanation: 'Genotypes are TT, Tt, Tt, tt → 3 tall (dominant) to 1 short (recessive).', branch: 'Genetics' },
      { prompt: 'Where does aerobic cellular respiration release most ATP?', options: ['Nucleus', 'Mitochondria', 'Golgi body', 'Cell membrane'], correctIdx: 1, explanation: 'Mitochondria host the Krebs cycle and electron transport chain.', branch: 'Respiration' },
      { prompt: 'What is the basic structural and functional unit of the nervous system?', options: ['Nephron', 'Neuron', 'Alveolus', 'Platelet'], correctIdx: 1, explanation: 'Neurons transmit electrical and chemical signals across the body.', branch: 'Human Systems' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which structure is found in plant cells but NOT animal cells?', options: ['Nucleus', 'Mitochondria', 'Cell wall', 'Ribosome'], correctIdx: 2, explanation: 'Rigid cellulose cell walls surround plant cells, not animal cells.' },
      { kind: 'Deduction', prompt: 'In DNA base pairing, A pairs with T and C pairs with G. What pairs with "ATCG"?', options: ['GCTA', 'TAGC', 'UAGC', 'CTAG'], correctIdx: 1, explanation: 'A→T, T→A, C→G, G→C gives TAGC.' },
      { kind: 'Sequence', prompt: 'Cell → Tissue → Organ → ?', options: ['Atom', 'Organ System', 'Molecule', 'Electron'], correctIdx: 1, explanation: 'Organs cooperate to build organ systems inside an organism.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the stages of Mitosis:', stepsInOrder: ['Prophase (chromosomes condense)', 'Metaphase (line up at center)', 'Anaphase (sister chromatids separate)', 'Telophase (two new nuclei form)'], explanation: 'PMAT keeps chromosome distribution exact during cell division.' },
      { mode: 'output', title: 'Determine complementary DNA base count:', snippet: 'dna = "AACCGGTT"\nprint(count(dna, "A") == count(dna, "T"))', options: ['True', 'False', 'Error', '2'], correctIdx: 0, explanation: 'Chargaff’s rule: A equals T (both appear twice here).' },
      { mode: 'bug', title: 'Spot the biological misconception:', snippet: '1: Arteries carry blood away from heart\n2: Veins carry blood toward heart\n3: Xylem carries sugars downward\n4: Lungs exchange O₂ and CO₂', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Phloem carries sugars; Xylem transports water and minerals upward.' },
    ],
  },
  economics: {
    accentColor: '#0EA5E9',
    mathPromptLabel: 'Market & GDP Math',
    pairs: [
      { a: 'GDP', aSub: 'Metric', b: 'Total Output', bSub: 'Domestic Value', color: '#0EA5E9' },
      { a: 'Inflation', aSub: 'Trend', b: 'Rising Prices', bSub: 'Lower Purchasing Power', color: '#F97316' },
      { a: 'Demand ↑', aSub: 'Market Shift', b: 'Price Pressure ↑', bSub: 'Fixed Supply', color: '#10B981' },
      { a: 'Monopoly', aSub: 'Market', b: 'Single Seller', bSub: 'No Close Subs', color: '#6C47FF' },
      { a: 'Fiscal Policy', aSub: 'Tool', b: 'Tax & Spending', bSub: 'Government', color: '#2563EB' },
      { a: 'Monetary', aSub: 'Tool', b: 'Interest Rates', bSub: 'Central Bank', color: '#EC4899' },
    ],
    terms: [
      { word: 'INFLATION', hint: 'General sustained rise in price levels.', definition: 'Decrease in purchasing power as average prices rise.' },
      { word: 'SCARCITY', hint: 'Unlimited wants vs limited resources.', definition: 'Fundamental economic condition of finite resources.' },
      { word: 'SURPLUS', hint: 'Quantity supplied exceeds quantity demanded.', definition: 'Excess supply when price sits above equilibrium.' },
      { word: 'MONOPOLY', hint: 'One firm controls the entire market.', definition: 'Market structure with a single seller and high barriers.' },
      { word: 'BUDGET', hint: 'Plan comparing expected revenue and expenses.', definition: 'Estimated income and expenditure statement for a period.' },
      { word: 'BANKING', hint: 'Accepting deposits and extending loans.', definition: 'Financial intermediation connecting savers and borrowers.' },
    ],
    concepts: [
      { prompt: 'According to the Law of Demand, when price rises (other factors equal):', options: ['Quantity demanded falls', 'Quantity demanded rises', 'Supply disappears', 'Inflation hits zero'], correctIdx: 0, explanation: 'Higher prices generally discourage buyers, lowering quantity demanded.', branch: 'Microeconomics' },
      { prompt: 'Who sets monetary policy and benchmark interest rates in India?', options: ['Parliament', 'Reserve Bank of India (RBI)', 'Municipal Corp', 'Stock Exchanges'], correctIdx: 1, explanation: 'Central banks manage money supply and interest rates.', branch: 'Macroeconomics' },
      { prompt: 'What happens at market equilibrium?', options: ['Demand exceeds supply', 'Supply exceeds demand', 'Quantity demanded = Quantity supplied', 'Price is always zero'], correctIdx: 2, explanation: 'At equilibrium price, there is neither shortage nor surplus.', branch: 'Markets' },
      { prompt: 'Which of the following measures total goods and services produced within a country?', options: ['CPI', 'GDP', 'Repo Rate', 'Tariff'], correctIdx: 1, explanation: 'Gross Domestic Product counts final domestic output over a year.', branch: 'National Income' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'If GDP grows 6% and inflation is 2%, approximate real growth is:', options: ['2%', '4%', '8%', '12%'], correctIdx: 1, explanation: 'Real growth ≈ nominal growth − inflation = 6% − 2% = 4%.' },
      { kind: 'Odd One Out', prompt: 'Which is a fiscal policy tool rather than monetary?', options: ['Income tax rate', 'Repo rate', 'Cash Reserve Ratio', 'Open market operations'], correctIdx: 0, explanation: 'Taxation is controlled by government fiscal policy.' },
      { kind: 'Sequence', prompt: 'Raw Material → Production → Distribution → ?', options: ['Consumption', 'Deflation', 'Bankruptcy', 'Tariff'], correctIdx: 0, explanation: 'Economic goods flow from extraction through final consumption.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Compute profit from revenue and cost:', snippet: 'price = 50\nqty = 10\ncost = 320\nprofit = (price * qty) - cost\nprint(profit)', options: ['180', '270', '320', '500'], correctIdx: 0, explanation: 'Revenue = 500; Profit = 500 − 320 = 180.' },
      { mode: 'sequence', title: 'Order the steps to diagnose a market shortage:', stepsInOrder: ['Observe price sits below equilibrium', 'Compare higher demand vs lower supply', 'Buyers bid price upward', 'Market settles at new equilibrium'], explanation: 'Price adjusts upward until demand equals supply.' },
      { mode: 'bug', title: 'Find the mistake in budget balance logic:', snippet: '1: revenue = 900\n2: spending = 1100\n3: if spending > revenue: print("Surplus")\n4: else: print("Deficit")', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Spending greater than revenue is a DEFICIT, not a surplus.' },
    ],
  },
  commerce: {
    accentColor: '#8B5CF6',
    mathPromptLabel: 'Accounting & Profit Math',
    pairs: [
      { a: 'Assets', aSub: 'Equation', b: 'Liabilities + Equity', bSub: 'Balance Sheet', color: '#8B5CF6' },
      { a: 'Journal', aSub: 'Book', b: 'First Entry', bSub: 'Chronological', color: '#2563EB' },
      { a: 'Ledger', aSub: 'Book', b: 'Account Posting', bSub: 'Classification', color: '#10B981' },
      { a: 'Trial Balance', aSub: 'Check', b: 'Debit = Credit', bSub: 'Accuracy', color: '#F97316' },
      { a: 'Insurance', aSub: 'Service', b: 'Risk Transfer', bSub: 'Protection', color: '#06B6D4' },
      { a: 'Marketing', aSub: 'Function', b: 'Customer Value', bSub: '4 Ps', color: '#EC4899' },
    ],
    terms: [
      { word: 'LEDGER', hint: 'Principal book grouping transactions by account.', definition: 'Book containing individual accounts posted from the journal.' },
      { word: 'CAPITAL', hint: 'Funds invested by the owner into a business.', definition: 'Owner’s financial stake or net worth in an enterprise.' },
      { word: 'REVENUE', hint: 'Income generated from selling goods or services.', definition: 'Gross inflow of economic benefits from operations.' },
      { word: 'DIVIDEND', hint: 'Share of company profits paid to shareholders.', definition: 'Distribution of earnings to equity owners.' },
      { word: 'BALANCE', hint: 'Difference between debit and credit totals.', definition: 'Net remaining figure in an account.' },
    ],
    concepts: [
      { prompt: 'Which is the fundamental accounting equation?', options: ['Assets = Liabilities − Capital', 'Assets = Liabilities + Capital', 'Assets + Capital = Liabilities', 'Profit = Sales + Cost'], correctIdx: 1, explanation: 'Resources owned (Assets) equal claims by creditors and owners.', branch: 'Accounting' },
      { prompt: 'Which document is used to verify arithmetical accuracy of ledger postings?', options: ['Receipt', 'Trial Balance', 'Memorandum', 'Invoice'], correctIdx: 1, explanation: 'Total debits should equal total credits in a Trial Balance.', branch: 'Bookkeeping' },
      { prompt: 'What are the classic 4 Ps of marketing?', options: ['People, Paper, Plans, Profits', 'Product, Price, Place, Promotion', 'Policy, Price, Process, Profit', 'Print, Post, Pay, Pitch'], correctIdx: 1, explanation: 'Product, Price, Place, and Promotion form the marketing mix.', branch: 'Marketing' },
      { prompt: 'Which form of business has limited liability for shareholders?', options: ['Sole Proprietorship', 'Joint Stock Company', 'Informal Group', 'General Partnership'], correctIdx: 1, explanation: 'Company shareholders risk only their invested share capital.', branch: 'Organisation' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'If Assets = ₹50,000 and Liabilities = ₹20,000, what is Capital?', options: ['₹70,000', '₹30,000', '₹20,000', '₹10,000'], correctIdx: 1, explanation: 'Capital = Assets − Liabilities = 50,000 − 20,000 = ₹30,000.' },
      { kind: 'Sequence', prompt: 'Transaction → Journal → Ledger → ?', options: ['Invoice', 'Trial Balance', 'Advertisement', 'Brochure'], correctIdx: 1, explanation: 'The accounting cycle posts Journal → Ledger → Trial Balance → Statements.' },
      { kind: 'Odd One Out', prompt: 'Which item is a liability rather than an asset?', options: ['Cash', 'Building', 'Bank Loan', 'Equipment'], correctIdx: 2, explanation: 'A bank loan is an obligation owed outward.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Calculate Gross Profit:', snippet: 'sales = 1200\ncost_of_goods = 750\ngross_profit = sales - cost_of_goods\nprint(gross_profit)', options: ['450', '550', '1950', '750'], correctIdx: 0, explanation: 'Gross Profit = Sales − COGS = 450.' },
      { mode: 'sequence', title: 'Order the double-entry accounting cycle:', stepsInOrder: ['Identify financial transaction', 'Record debit & credit in Journal', 'Post entries into Ledger accounts', 'Prepare Trial Balance & Final Accounts'], explanation: 'Every transaction moves chronologically from Journal to Final Accounts.' },
      { mode: 'bug', title: 'Spot the Trial Balance bug:', snippet: '1: total_debit = 4500\n2: total_credit = 4200\n3: balanced = (total_debit != total_credit)\n4: print(balanced)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'A Trial Balance is balanced when debit == credit, not !=.' },
    ],
  },
  civics: {
    accentColor: '#6366F1',
    mathPromptLabel: 'Seats, Quorums & Terms',
    pairs: [
      { a: 'Legislature', aSub: 'Branch', b: 'Makes Laws', bSub: 'Parliament', color: '#6366F1' },
      { a: 'Executive', aSub: 'Branch', b: 'Implements Laws', bSub: 'Cabinet', color: '#2563EB' },
      { a: 'Judiciary', aSub: 'Branch', b: 'Protects Rights', bSub: 'Courts', color: '#10B981' },
      { a: 'Federalism', aSub: 'System', b: 'Shared Power', bSub: 'Centre & States', color: '#F97316' },
      { a: 'Rights', aSub: 'Part III', b: 'Fundamental Guarantees', bSub: 'Equality/Speech', color: '#EC4899' },
      { a: 'Election Comm.', aSub: 'Body', b: 'Free & Fair Polls', bSub: 'Independent', color: '#06B6D4' },
    ],
    terms: [
      { word: 'FEDERALISM', hint: 'Power divided between central and state governments.', definition: 'Constitutional division of authority between levels of government.' },
      { word: 'PARLIAMENT', hint: 'Supreme law-making assembly in a democracy.', definition: 'National legislative body debating and enacting laws.' },
      { word: 'SECULARISM', hint: 'Equal respect and freedom for all religions.', definition: 'State neutrality and equal treatment toward religions.' },
      { word: 'CITIZENSHIP', hint: 'Full legal membership of a nation.', definition: 'Status granting political rights and civic duties.' },
      { word: 'JUDICIARY', hint: 'System of courts ensuring justice.', definition: 'Branch interpreting laws and checking unconstitutional acts.' },
    ],
    concepts: [
      { prompt: 'Which Fundamental Right protects citizens from unfair discrimination?', options: ['Right to Equality', 'Right to Property', 'Taxation Duty', 'Electoral Mandate'], correctIdx: 0, explanation: 'Right to Equality ensures equal protection of the laws.', branch: 'Constitution' },
      { prompt: 'What is the core idea of Separation of Powers?', options: ['One leader runs all branches', 'Power splits across Legislature, Executive & Judiciary', 'Courts pass taxes', 'Only states make foreign policy'], correctIdx: 1, explanation: 'Separating powers prevents concentration and enables checks and balances.', branch: 'Governance' },
      { prompt: 'Which body supervises national and state elections independently?', options: ['Election Commission', 'Ministry of Trade', 'Municipal Board', 'Highways Authority'], correctIdx: 0, explanation: 'The Election Commission conducts impartial, periodic elections.', branch: 'Elections' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which is NOT one of the three organs of government?', options: ['Legislature', 'Executive', 'Judiciary', 'Corporate Board'], correctIdx: 3, explanation: 'Corporate boards govern private firms, not constitutional states.' },
      { kind: 'Deduction', prompt: 'In a federal system, both Union and State can legislate on Concurrent List subjects. If they conflict, which generally prevails?', options: ['State law', 'Union law (unless Presidential assent)', 'Local rule', 'Neither'], correctIdx: 1, explanation: 'Union law normally overrides conflicting state law on concurrent matters.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the democratic accountability loop:', stepsInOrder: ['Citizens elect representatives', 'Legislature debates and passes laws', 'Executive implements policies', 'Judiciary reviews legality & citizens vote again'], explanation: 'Continuous checks and periodic elections sustain democracy.' },
      { mode: 'bug', title: 'Spot the unconstitutional rule:', snippet: '1: Equal voting rights for adults\n2: Right to freedom of expression\n3: Courts obey ruling party orders\n4: Protection of minority rights', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Judicial independence is vital; courts must follow the Constitution, not party orders.' },
    ],
  },
  ece: {
    accentColor: '#06B6D4',
    mathPromptLabel: 'Signals, dB & Binary Math',
    pairs: [
      { a: 'AND Gate', aSub: 'Logic', b: 'Output = A · B', bSub: 'All High', color: '#06B6D4' },
      { a: 'OR Gate', aSub: 'Logic', b: 'Output = A + B', bSub: 'Any High', color: '#2563EB' },
      { a: 'Flip-Flop', aSub: 'Sequential', b: 'Stores 1 Bit', bSub: 'Memory Cell', color: '#6C47FF' },
      { a: 'Nyquist', aSub: 'Sampling', b: 'fs ≥ 2 × fmax', bSub: 'No Aliasing', color: '#10B981' },
      { a: 'CMOS', aSub: 'VLSI', b: 'Low Static Power', bSub: 'PMOS + NMOS', color: '#EC4899' },
      { a: 'Modulation', aSub: 'Comm.', b: 'Carrier Encodes Info', bSub: 'AM/FM/PSK', color: '#F97316' },
    ],
    terms: [
      { word: 'AMPLIFIER', hint: 'Increases voltage, current, or power of a signal.', definition: 'Electronic circuit boosting signal amplitude.' },
      { word: 'MODULATION', hint: 'Imprinting message data onto a carrier wave.', definition: 'Varying carrier properties to transmit information.' },
      { word: 'CONVOLUTION', hint: 'Computes LTI system output from input and impulse response.', definition: 'Mathematical operation combining two signals.' },
      { word: 'TRANSISTOR', hint: 'Three-terminal device used as switch or amplifier.', definition: 'Semiconductor controlling current flow electronically.' },
      { word: 'QUANTISE', hint: 'Mapping continuous amplitudes to discrete levels.', definition: 'Approximating analog values into finite digital steps.' },
    ],
    concepts: [
      { prompt: 'According to the Nyquist sampling theorem, minimum sampling rate must be:', options: ['Equal to fmax', 'At least 2 × fmax', 'Half of fmax', '10 × fmax'], correctIdx: 1, explanation: 'Sampling at ≥ 2fmax avoids aliasing and enables signal reconstruction.', branch: 'DSP' },
      { prompt: 'Which logic gate outputs 1 ONLY when both inputs are different?', options: ['AND', 'OR', 'XOR', 'NAND'], correctIdx: 2, explanation: 'XOR (Exclusive-OR) outputs high for (0,1) and (1,0).', branch: 'Digital Electronics' },
      { prompt: 'What is the main advantage of negative feedback in amplifiers?', options: ['Infinite noise', 'Improved gain stability & bandwidth', 'Higher distortion', 'Zero output power'], correctIdx: 1, explanation: 'Negative feedback stabilizes gain and reduces distortion.', branch: 'Analog Circuits' },
      { prompt: 'Which diode acts as a voltage regulator in reverse breakdown?', options: ['LED', 'Zener diode', 'Photodiode', 'Varactor'], correctIdx: 1, explanation: 'Zener diodes maintain a steady voltage in reverse breakdown.', branch: 'Devices' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'Convert binary 1011₂ to decimal:', options: ['9', '10', '11', '13'], correctIdx: 2, explanation: '8 + 0 + 2 + 1 = 11.' },
      { kind: 'Odd One Out', prompt: 'Which is a sequential (memory) circuit?', options: ['AND gate', 'Multiplexer', 'JK Flip-Flop', 'Full Adder'], correctIdx: 2, explanation: 'Flip-flops store state using clock/feedback; the others are combinational.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Evaluate this digital logic expression:', snippet: 'A = 1; B = 0\nY = (A AND (NOT B)) OR (B AND A)\nprint(Y)', options: ['0', '1', '2', 'Undefined'], correctIdx: 1, explanation: '1 AND 1 = 1; 1 OR 0 = 1.' },
      { mode: 'sequence', title: 'Order the ADC (Analog-to-Digital) pipeline:', stepsInOrder: ['Anti-aliasing filter limits bandwidth', 'Sample signal at Nyquist rate', 'Quantise samples to discrete levels', 'Encode levels into binary bits'], explanation: 'Filter → Sample → Quantise → Encode produces a clean digital stream.' },
      { mode: 'bug', title: 'Find the Nyquist error:', snippet: '1: f_max = 4000\n2: f_sample = 4000\n3: print("Safe from aliasing")', options: ['Line 1', 'Line 2', 'Line 3', 'None'], correctIdx: 1, explanation: 'To prevent aliasing, f_sample must be at least 2 × 4000 = 8000 Hz.' },
    ],
  },
  eee: {
    accentColor: '#EAB308',
    mathPromptLabel: 'Circuit & Power Math',
    pairs: [
      { a: 'Transformer', aSub: 'Machine', b: 'Steps AC Voltage', bSub: 'Induction', color: '#EAB308' },
      { a: 'Rectifier', aSub: 'Converter', b: 'AC → DC', bSub: 'Power Electronics', color: '#F97316' },
      { a: 'Inverter', aSub: 'Converter', b: 'DC → AC', bSub: 'Solar/EV', color: '#2563EB' },
      { a: 'P = V·I·cosφ', aSub: 'Formula', b: 'Active Power', bSub: 'Watts', color: '#10B981' },
      { a: 'KCL', aSub: 'Law', b: 'Sum Currents = 0', bSub: 'At Node', color: '#6C47FF' },
      { a: 'KVL', aSub: 'Law', b: 'Sum Voltages = 0', bSub: 'Closed Loop', color: '#06B6D4' },
    ],
    terms: [
      { word: 'INVERTER', hint: 'Converts direct current into alternating current.', definition: 'Power electronic device generating AC from a DC source.' },
      { word: 'RECTIFIER', hint: 'Converts alternating current into direct current.', definition: 'Diode/thyristor bridge changing AC to DC.' },
      { word: 'IMPEDANCE', hint: 'Total AC opposition combining R and reactance X.', definition: 'Effective resistance to alternating current flow.' },
      { word: 'RESONANCE', hint: 'Occurs when inductive and capacitive reactance cancel.', definition: 'Condition where XL = XC maximizing current in series RLC.' },
      { word: 'RELAY', hint: 'Protective switch detecting power system faults.', definition: 'Electrically operated device isolating faulty lines.' },
    ],
    concepts: [
      { prompt: 'Why does a transformer NOT work with steady DC input?', options: ['DC has no resistance', 'No changing magnetic flux to induce EMF', 'Copper melts instantly', 'AC is colder'], correctIdx: 1, explanation: 'Faraday’s law requires time-varying flux to induce secondary voltage.', branch: 'Machines' },
      { prompt: 'Which power converter changes DC battery power into AC for an EV motor?', options: ['Rectifier', 'Inverter', 'Transformer', 'Voltmeter'], correctIdx: 1, explanation: 'Traction inverters synthesize variable-frequency AC from DC batteries.', branch: 'Power Electronics' },
      { prompt: 'What is the ideal power factor of a purely resistive load?', options: ['0', '0.5', '0.8', '1.0'], correctIdx: 3, explanation: 'Voltage and current are in phase (φ = 0°), so cos(0°) = 1.', branch: 'AC Circuits' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'A transformer has N₁=100, N₂=300 turns and V₁=120V. Output V₂ is:', options: ['40 V', '120 V', '360 V', '480 V'], correctIdx: 2, explanation: 'V₂/V₁ = N₂/N₁ → V₂ = 120 × 3 = 360 V (step-up).' },
      { kind: 'Odd One Out', prompt: 'Which energy source is non-renewable?', options: ['Solar', 'Wind', 'Hydro', 'Coal'], correctIdx: 3, explanation: 'Coal is a finite fossil fuel; the others are renewable.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Compute three-phase active power factor:', snippet: 'V = 230; I = 10; pf = 0.8\nP = V * I * pf\nprint(P)', options: ['230', '1840', '2300', '2875'], correctIdx: 1, explanation: '230 × 10 × 0.8 = 1840 Watts.' },
      { mode: 'sequence', title: 'Order the power grid delivery chain:', stepsInOrder: ['Generate electricity at power plant', 'Step up voltage for transmission', 'Transmit across high-voltage lines', 'Step down voltage for local distribution'], explanation: 'High-voltage transmission minimizes I²R power losses.' },
      { mode: 'bug', title: 'Spot the error in parallel resistance:', snippet: '1: R1 = 6; R2 = 6\n2: R_eq = R1 + R2\n3: print(R_eq)', options: ['Line 1', 'Line 2', 'Line 3', 'None'], correctIdx: 1, explanation: 'Two equal 6 Ω resistors in parallel equal 3 Ω (R1*R2 / (R1+R2)), not 12 Ω.' },
    ],
  },
  mechanical: {
    accentColor: '#F97316',
    mathPromptLabel: 'Thermo & Stress Math',
    pairs: [
      { a: 'Stress (σ)', aSub: 'Formula', b: 'Force ÷ Area', bSub: 'Pascal (Pa)', color: '#F97316' },
      { a: 'Conduction', aSub: 'Heat', b: 'Through Solids', bSub: "Fourier's Law", color: '#EF4444' },
      { a: 'Convection', aSub: 'Heat', b: 'Fluid Motion', bSub: 'Cooling', color: '#06B6D4' },
      { a: 'Radiation', aSub: 'Heat', b: 'No Medium Needed', bSub: 'EM Waves', color: '#EAB308' },
      { a: 'Viscosity', aSub: 'Fluid', b: 'Flow Resistance', bSub: 'Shear Stress', color: '#6C47FF' },
      { a: 'Entropy', aSub: 'Thermo', b: 'Measure of Disorder', bSub: '2nd Law', color: '#2563EB' },
    ],
    terms: [
      { word: 'TORQUE', hint: 'Twisting force causing rotational motion.', definition: 'Product of force and perpendicular lever arm distance.' },
      { word: 'TORSION', hint: 'Twisting deformation of a shaft under torque.', definition: 'Shear stress state in a shaft subjected to twisting.' },
      { word: 'ENTROPY', hint: 'State function increasing in irreversible processes.', definition: 'Measure of thermal energy dispersal or disorder.' },
      { word: 'CASTING', hint: 'Pouring molten metal into a shaped mould.', definition: 'Manufacturing process solidifying liquid metal in a mould.' },
      { word: 'BEARING', hint: 'Supports rotating shafts with minimal friction.', definition: 'Machine element constraining relative motion efficiently.' },
    ],
    concepts: [
      { prompt: 'Which law of thermodynamics states energy cannot be created or destroyed?', options: ['Zeroth Law', 'First Law', 'Second Law', 'Third Law'], correctIdx: 1, explanation: 'The First Law expresses conservation of energy (ΔU = Q − W).', branch: 'Thermodynamics' },
      { prompt: 'How does heat travel from the Sun to Earth through empty space?', options: ['Conduction', 'Convection', 'Radiation', 'Diffusion'], correctIdx: 2, explanation: 'Thermal radiation propagates via electromagnetic waves without a medium.', branch: 'Heat Transfer' },
      { prompt: 'In stress-strain curves, Young’s modulus (E) equals:', options: ['Strain ÷ Stress', 'Stress ÷ Strain', 'Force × Length', 'Area ÷ Force'], correctIdx: 1, explanation: 'Within the elastic limit, E = σ / ε measures material stiffness.', branch: 'SOM' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'A Carnot engine operates between 600 K and 300 K. Maximum efficiency is:', options: ['25%', '50%', '75%', '100%'], correctIdx: 1, explanation: 'η = 1 − (T_low / T_high) = 1 − 300/600 = 50%.' },
      { kind: 'Odd One Out', prompt: 'Which is a heat transfer mode?', options: ['Conduction', 'Convection', 'Radiation', 'Torsion'], correctIdx: 3, explanation: 'Torsion is mechanical twisting, not thermal transfer.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Compute tensile stress (MPa):', snippet: 'force_N = 10000\narea_mm2 = 200\nstress = force_N / area_mm2\nprint(stress)', options: ['20', '50', '100', '200'], correctIdx: 1, explanation: '10,000 N / 200 mm² = 50 MPa.' },
      { mode: 'sequence', title: 'Order the four-stroke IC engine cycle:', stepsInOrder: ['Intake stroke draws air-fuel mix', 'Compression raises pressure & temp', 'Power stroke expands burning gas', 'Exhaust stroke pushes gases out'], explanation: 'Intake → Compression → Power → Exhaust repeats smoothly.' },
      { mode: 'bug', title: 'Spot the efficiency bug:', snippet: '1: work_out = 300\n2: heat_in = 600\n3: eff = heat_in / work_out\n4: print(eff)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Efficiency = work_out / heat_in = 0.5 (50%), never > 1.' },
    ],
  },
  civil: {
    accentColor: '#78716C',
    mathPromptLabel: 'Load, Beam & Soil Math',
    pairs: [
      { a: 'Theodolite', aSub: 'Surveying', b: 'Measures Angles', bSub: 'Horizontal/Vert', color: '#78716C' },
      { a: 'RCC', aSub: 'Structure', b: 'Concrete + Steel', bSub: 'Tension+Comp', color: '#2563EB' },
      { a: 'Truss', aSub: 'Frame', b: 'Axial Forces Only', bSub: 'Triangles', color: '#F97316' },
      { a: 'Slump Test', aSub: 'Concrete', b: 'Workability Check', bSub: 'Fresh Mix', color: '#10B981' },
      { a: 'Footing', aSub: 'Foundation', b: 'Spreads Load', bSub: 'To Soil', color: '#6C47FF' },
      { a: 'Hydrology', aSub: 'Water', b: 'Rainfall & Runoff', bSub: 'Watershed', color: '#06B6D4' },
    ],
    terms: [
      { word: 'LEVELLING', hint: 'Finding relative elevations of ground points.', definition: 'Surveying technique determining height differences.' },
      { word: 'CONCRETE', hint: 'Composite of cement, water, sand, and gravel.', definition: 'Durable structural material strong in compression.' },
      { word: 'TRUSS', hint: 'Triangular framework resisting loads axially.', definition: 'Rigid structure of linked straight members.' },
      { word: 'BEAM', hint: 'Horizontal member resisting bending loads.', definition: 'Structural element transferring loads to supports.' },
      { word: 'SURVEYING', hint: 'Mapping positions and heights on Earth’s surface.', definition: 'Art of determining relative positions of land points.' },
    ],
    concepts: [
      { prompt: 'Why is steel reinforcement placed inside concrete beams (RCC)?', options: ['Concrete is weak in tension', 'Steel is lighter than water', 'Concrete rusts fast', 'To change concrete color'], correctIdx: 0, explanation: 'Concrete handles compression well, while steel carries tensile stress.', branch: 'RCC Design' },
      { prompt: 'What does a slump test primarily measure on a fresh concrete batch?', options: ['Ultimate strength', 'Workability', 'Color brightness', 'Iron content'], correctIdx: 1, explanation: 'Slump height reflects consistency and ease of placing concrete.', branch: 'Concrete Tech' },
      { prompt: 'Which instrument is used to measure precise horizontal and vertical angles in surveying?', options: ['Hygrometer', 'Theodolite', 'Voltmeter', 'Barometer'], correctIdx: 1, explanation: 'Theodolites and Total Stations measure angular positions accurately.', branch: 'Surveying' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'A simply supported beam of span 4 m carries a central point load of 10 kN. Each support reaction is:', options: ['2.5 kN', '5 kN', '10 kN', '20 kN'], correctIdx: 1, explanation: 'By symmetry, each support carries half the load: 5 kN.' },
      { kind: 'Odd One Out', prompt: 'Which is NOT a concrete ingredient?', options: ['Cement', 'Fine aggregate', 'Coarse aggregate', 'Copper wire'], correctIdx: 3, explanation: 'Concrete comprises cement, water, sand, and coarse aggregate.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Compute total rectangular column axial stress:', snippet: 'load_kN = 600\narea_m2 = 0.25\nstress_kPa = load_kN / area_m2\nprint(stress_kPa)', options: ['150', '600', '1200', '2400'], correctIdx: 3, explanation: '600 / 0.25 = 2400 kPa.' },
      { mode: 'sequence', title: 'Order the concrete construction workflow:', stepsInOrder: ['Batch & mix ingredients accurately', 'Place mix into formwork', 'Compact to remove trapped air', 'Cure concrete with moisture for strength'], explanation: 'Proper curing keeps hydration active so concrete reaches design strength.' },
      { mode: 'bug', title: 'Spot the surveying arithmetic error:', snippet: '1: HI = 101.5\n2: FS = 1.2\n3: RL = HI + FS\n4: print(RL)', options: ['Line 1', 'Line 2', 'Line 3', 'Line 4'], correctIdx: 2, explanation: 'Reduced Level (RL) = Height of Instrument (HI) − Foresight (FS).' },
    ],
  },
  'engineering-general': {
    accentColor: '#6C47FF',
    mathPromptLabel: 'Scale & Design Math',
    pairs: [
      { a: 'Orthographic', aSub: 'Drawing', b: 'Front / Top / Side', bSub: 'Multi-View', color: '#6C47FF' },
      { a: 'Isometric', aSub: 'Drawing', b: '30° 3D Axes', bSub: 'Single View', color: '#2563EB' },
      { a: 'Equilibrium', aSub: 'Mechanics', b: 'ΣF = 0, ΣM = 0', bSub: 'Balanced', color: '#10B981' },
      { a: 'MVP', aSub: 'Project', b: 'Testable Prototype', bSub: 'Design', color: '#F97316' },
      { a: 'Gantt Chart', aSub: 'Planning', b: 'Timeline Schedule', bSub: 'Milestones', color: '#06B6D4' },
    ],
    terms: [
      { word: 'PROJECTION', hint: 'Representing 3D objects on a 2D drawing sheet.', definition: 'Mapping 3D geometry onto flat orthographic planes.' },
      { word: 'PROTOTYPE', hint: 'Early working model built to test an idea.', definition: 'Preliminary model used for validation and feedback.' },
      { word: 'EQUILIBRIUM', hint: 'All forces and moments cancel out to zero.', definition: 'Static balance where net force and moment vanish.' },
      { word: 'RESEARCH', hint: 'Systematic investigation answering an open question.', definition: 'Structured inquiry producing verifiable knowledge.' },
    ],
    concepts: [
      { prompt: 'In engineering mechanics, static equilibrium requires:', options: ['ΣF = 0 and ΣM = 0', 'Only vertical force = 0', 'Constant acceleration', 'Zero mass'], correctIdx: 0, explanation: 'Both net force and net moment must vanish for static balance.', branch: 'Mechanics' },
      { prompt: 'Which drawing view shows an object tilted at 30° axes so all 3 dimensions appear together?', options: ['Isometric view', 'Plan view', 'Cross-section', 'Hidden line'], correctIdx: 0, explanation: 'Isometric projection uses three equally spaced 120° axes.', branch: 'Graphics' },
      { prompt: 'What is the main purpose of defining a clear problem statement before system design?', options: ['Avoid unnecessary work & anchor requirements', 'Increase slide count', 'Skip testing later', 'Hide assumptions'], correctIdx: 0, explanation: 'Clear problem framing drives measurable engineering solutions.', branch: 'Capstone' },
    ],
    logic: [
      { kind: 'Sequence', prompt: 'Problem Framing → Design → Prototype → ?', options: ['Guessing', 'Testing & Iteration', 'Ignoring Users', 'Deleting Logs'], correctIdx: 1, explanation: 'Testing closes the engineering design feedback loop.' },
      { kind: 'Odd One Out', prompt: 'Which is NOT a standard orthographic projection view?', options: ['Front View', 'Top View', 'Side View', 'Sound View'], correctIdx: 3, explanation: 'Orthographic views describe spatial geometry from orthogonal axes.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order the capstone engineering lifecycle:', stepsInOrder: ['Identify & validate the real-world problem', 'Design architecture & constraints', 'Implement working prototype', 'Test, document & present findings'], explanation: 'Structured stages lower risk and improve final deliverable quality.' },
      { mode: 'output', title: 'Compute drawing scale length (cm):', snippet: 'actual_cm = 400\nscale = 1 / 20\ndrawing_cm = actual_cm * scale\nprint(drawing_cm)', options: ['10', '20', '40', '80'], correctIdx: 1, explanation: '400 × (1/20) = 20 cm on paper.' },
    ],
  },
  'ai-ml': {
    accentColor: '#8B5CF6',
    mathPromptLabel: 'Metrics & Tensor Math',
    pairs: [
      { a: 'Supervised', aSub: 'Learning', b: 'Labelled Data', bSub: 'Input → Target', color: '#8B5CF6' },
      { a: 'Clustering', aSub: 'Unsupervised', b: 'Groups Similar', bSub: 'No Labels', color: '#06B6D4' },
      { a: 'CNN', aSub: 'Deep Learning', b: 'Image Features', bSub: 'Convolutions', color: '#2563EB' },
      { a: 'Transformer', aSub: 'Architecture', b: 'Self-Attention', bSub: 'LLMs & NLP', color: '#EC4899' },
      { a: 'Overfitting', aSub: 'Problem', b: 'Memorises Noise', bSub: 'Poor Test Acc', color: '#F97316' },
      { a: 'Reward', aSub: 'RL Signal', b: 'Feedback Score', bSub: 'Agent Policy', color: '#10B981' },
    ],
    terms: [
      { word: 'REGRESSION', hint: 'Predicting a continuous numerical value.', definition: 'Supervised task estimating continuous outputs.' },
      { word: 'GRADIENT', hint: 'Direction of steepest slope during optimisation.', definition: 'Vector of partial derivatives guiding weight updates.' },
      { word: 'EMBEDDING', hint: 'Dense numeric vector encoding meaning.', definition: 'Continuous vector representation of tokens or items.' },
      { word: 'PRECISION', hint: 'True positives divided by predicted positives.', definition: 'Share of positive predictions that are actually correct.' },
      { word: 'ATTENTION', hint: 'Weighs relationships across all input tokens.', definition: 'Mechanism letting neural networks focus on relevant context.' },
    ],
    concepts: [
      { prompt: 'Which problem occurs when a model scores 99% on training data but 60% on unseen test data?', options: ['Underfitting', 'Overfitting', 'Fast convergence', 'Normalization'], correctIdx: 1, explanation: 'Overfitting memorizes training quirks instead of generalizing patterns.', branch: 'Evaluation' },
      { prompt: 'Which learning paradigm trains an agent using rewards and penalties?', options: ['Supervised Learning', 'Clustering', 'Reinforcement Learning', 'Regression'], correctIdx: 2, explanation: 'RL agents learn policies by maximizing cumulative reward.', branch: 'RL' },
      { prompt: 'Which architecture relies on self-attention to power modern LLMs?', options: ['Transformer', 'Linear Regression', 'k-Means', 'Decision Stump'], correctIdx: 0, explanation: 'Transformers process sequences in parallel with self-attention.', branch: 'Deep Learning' },
    ],
    logic: [
      { kind: 'Deduction', prompt: 'A classifier has 80 true positives and 20 false positives. Precision is:', options: ['20%', '60%', '80%', '100%'], correctIdx: 2, explanation: 'Precision = TP / (TP + FP) = 80 / 100 = 80%.' },
      { kind: 'Odd One Out', prompt: 'Which is an unsupervised algorithm?', options: ['k-Means Clustering', 'Linear Regression', 'Logistic Regression', 'Decision Tree Classifier'], correctIdx: 0, explanation: 'k-Means finds groups without ground-truth labels.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order a safe machine learning training pipeline:', stepsInOrder: ['Split data into train & test sets', 'Preprocess & scale features on train only', 'Fit model on training set', 'Evaluate generalization on held-out test set'], explanation: 'Splitting before scaling prevents data leakage.' },
      { mode: 'output', title: 'Compute F1-like simple accuracy:', snippet: 'correct = 42; total = 50\nacc = (correct / total) * 100\nprint(acc)', options: ['42%', '78%', '84%', '92%'], correctIdx: 2, explanation: '42 / 50 × 100 = 84%.' },
    ],
  },
  'data-science': {
    accentColor: '#0284C7',
    mathPromptLabel: 'SQL & Statistics Math',
    pairs: [
      { a: 'SQL SELECT', aSub: 'Query', b: 'Retrieves Rows', bSub: 'DBMS', color: '#0284C7' },
      { a: 'Primary Key', aSub: 'Constraint', b: 'Unique Row ID', bSub: 'Not Null', color: '#6C47FF' },
      { a: 'Normalisation', aSub: 'Design', b: 'Removes Redundancy', bSub: '1NF/2NF/3NF', color: '#10B981' },
      { a: 'ACID', aSub: 'Transactions', b: 'Safe Reliability', bSub: 'Atomicity', color: '#F97316' },
      { a: 'Outlier', aSub: 'EDA', b: 'Extreme Value', bSub: 'Skew Check', color: '#EC4899' },
      { a: 'ETL', aSub: 'Pipeline', b: 'Extract Transform Load', bSub: 'Warehouse', color: '#06B6D4' },
    ],
    terms: [
      { word: 'PIPELINE', hint: 'Automated stages moving and transforming data.', definition: 'Series of connected steps collecting, cleaning, and storing data.' },
      { word: 'SCHEMA', hint: 'Blueprint describing tables, columns, and types.', definition: 'Logical structure defining database organisation.' },
      { word: 'VARIANCE', hint: 'Average squared deviation from the mean.', definition: 'Statistical measure of how spread out values are.' },
      { word: 'CLEANING', hint: 'Fixing missing, duplicate, or invalid records.', definition: 'Preparing raw data for accurate analysis.' },
    ],
    concepts: [
      { prompt: 'Which SQL clause filters grouped aggregate rows (e.g., COUNT(*) > 5)?', options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], correctIdx: 1, explanation: 'HAVING filters after GROUP BY aggregation, while WHERE filters individual rows.', branch: 'SQL' },
      { prompt: 'What does the "A" stand for in ACID database transactions?', options: ['Accuracy', 'Atomicity', 'Aggregation', 'Analytics'], correctIdx: 1, explanation: 'Atomicity guarantees a transaction runs completely or rolls back completely.', branch: 'DBMS' },
      { prompt: 'Which summary statistic resists distortion by extreme outliers?', options: ['Mean', 'Median', 'Range', 'Maximum'], correctIdx: 1, explanation: 'Median takes the middle value, making it robust against skew.', branch: 'Statistics' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which chart best displays proportions summing to 100%?', options: ['Pie/Stacked Bar', 'Scatter Plot', 'Box Plot', 'Histogram'], correctIdx: 0, explanation: 'Part-to-whole charts clearly show share of a total.' },
      { kind: 'Sequence', prompt: 'Extract → Transform → ?', options: ['Delete', 'Load', 'Encrypt Only', 'Ignore'], correctIdx: 1, explanation: 'ETL moves raw data into clean analytical storage.' },
    ],
    codeTasks: [
      { mode: 'output', title: 'Count rows returned by SQL WHERE filter:', snippet: 'rows = [10, 25, 30, 15, 40]\nSELECT COUNT(*) FROM t WHERE val >= 25', options: ['2', '3', '4', '5'], correctIdx: 1, explanation: '25, 30, and 40 satisfy val >= 25 (3 rows).' },
      { mode: 'sequence', title: 'Order exploratory data analysis (EDA):', stepsInOrder: ['Collect & inspect raw data shape', 'Handle missing values & duplicates', 'Compute stats & visualise distributions', 'Test hypotheses or build models'], explanation: 'Clean data prevents misleading charts and predictions.' },
    ],
  },
  cybersecurity: {
    accentColor: '#059669',
    mathPromptLabel: 'Bits, Keys & Protocol Math',
    pairs: [
      { a: 'Encryption', aSub: 'Control', b: 'Protects Confidentiality', bSub: 'Ciphertext', color: '#059669' },
      { a: 'Hashing', aSub: 'Function', b: 'One-Way Digest', bSub: 'SHA-256', color: '#6C47FF' },
      { a: 'MFA', aSub: 'Auth', b: 'Multiple Factors', bSub: 'Login Safety', color: '#2563EB' },
      { a: 'TLS / HTTPS', aSub: 'Protocol', b: 'Encrypted Web', bSub: 'Port 443', color: '#06B6D4' },
      { a: 'Firewall', aSub: 'Defense', b: 'Filters Traffic', bSub: 'Network Rules', color: '#F97316' },
      { a: 'TCP/IP', aSub: 'Stack', b: 'Reliable Delivery', bSub: 'Networking', color: '#EC4899' },
    ],
    terms: [
      { word: 'FIREWALL', hint: 'Filters incoming and outgoing network traffic.', definition: 'Security system enforcing network traffic rules.' },
      { word: 'PHISHING', hint: 'Deceptive message tricking users into sharing secrets.', definition: 'Social engineering attack masquerading as trusted sender.' },
      { word: 'HASHING', hint: 'Maps arbitrary input to fixed-length fingerprint.', definition: 'Irreversible mathematical digest protecting integrity.' },
      { word: 'PROTOCOL', hint: 'Agreed rule set governing network communication.', definition: 'Standard format and timing rules for data exchange.' },
    ],
    concepts: [
      { prompt: 'Which of these is the core security CIA triad?', options: ['Code, Input, Access', 'Confidentiality, Integrity, Availability', 'Cloud, Identity, APIs', 'Check, Inspect, Alert'], correctIdx: 1, explanation: 'CIA protects secrecy, accuracy, and reliable uptime of systems.', branch: 'Principles' },
      { prompt: 'Why should passwords be hashed with a unique salt rather than encrypted in plain reversible form?', options: ['Hashes cannot be reversed easily if leaked', 'Hashing makes passwords shorter to type', 'Salts disable firewalls', 'Encryption only works offline'], correctIdx: 0, explanation: 'Salted one-way hashes resist rainbow tables and leak exposure.', branch: 'Cryptography' },
      { prompt: 'Which layer of TCP/IP is primarily responsible for routing packets across networks?', options: ['Application Layer', 'Internet / Network Layer (IP)', 'Physical Cable', 'Browser DOM'], correctIdx: 1, explanation: 'IP handles logical addressing and cross-network routing.', branch: 'Networking' },
    ],
    logic: [
      { kind: 'Odd One Out', prompt: 'Which is an asymmetric (public/private key) algorithm?', options: ['RSA', 'AES', 'SHA-256', 'MD5'], correctIdx: 0, explanation: 'RSA uses paired keys; AES is symmetric; SHA/MD5 are hashes.' },
      { kind: 'Deduction', prompt: 'Using TLS stops attackers reading packets in transit. Which CIA goal does that mainly enforce?', options: ['Confidentiality', 'Hardware Speed', 'Screen Brightness', 'UI Layout'], correctIdx: 0, explanation: 'TLS encrypts content in transit to preserve confidentiality.' },
    ],
    codeTasks: [
      { mode: 'sequence', title: 'Order a safe password verification flow:', stepsInOrder: ['Receive password over HTTPS', 'Validate minimum length policy', 'Hash input with stored user salt', 'Compare digest using constant-time check'], explanation: 'Never store or compare plaintext passwords.' },
      { mode: 'bug', title: 'Spot the security vulnerability:', snippet: '1: query = "SELECT * FROM users WHERE name = \'" + input + "\'"\n2: db.execute(query)', options: ['SQL Injection risk on Line 1', 'Use smaller fonts', 'Line 2 needs print()', 'Missing CSS'], correctIdx: 0, explanation: 'Concatenating user input enables SQL Injection; use parameterized queries.' },
    ],
  },
};
