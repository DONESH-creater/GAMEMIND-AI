import { CurriculumTopic, EducationCategory, GameId, TopicDomain } from './types';

export const ALL_GAME_IDS: GameId[] = [
  'math-master',
  'memory-match',
  'logic-quest',
  'word-wizard',
  'code-breaker',
  'science-explorer',
];

export const SCHOOL_BOARDS = [
  'CBSE',
  'ICSE',
  'Andhra Pradesh State Board',
  'Telangana State Board',
  'Other State Board',
] as const;

export const INTER_BOARDS = [
  'Andhra Pradesh Intermediate',
  'Telangana Intermediate',
  'Other Intermediate Board',
] as const;

export const INTER_STREAMS = ['MPC', 'BiPC', 'MEC', 'CEC'] as const;

export const BTECH_UNIVERSITIES = [
  'JNTUH (Sample Syllabus)',
  'JNTUK (Sample Syllabus)',
  'JNTUA (Sample Syllabus)',
  'Osmania University (Sample Syllabus)',
  'Autonomous / Configurable Sample',
] as const;

export const BTECH_REGULATIONS = ['R22', 'R20', 'R18', 'R23', 'Configurable'] as const;

export const BTECH_BRANCHES = [
  'CSE',
  'IT',
  'AI&ML',
  'Data Science',
  'Cybersecurity',
  'ECE',
  'EEE',
  'Mechanical',
  'Civil',
] as const;

export const BTECH_BRANCH_LABELS: Record<string, string> = {
  CSE: 'Computer Science & Engineering (CSE)',
  IT: 'Information Technology (IT)',
  'AI&ML': 'AI & Machine Learning (AI&ML)',
  'Data Science': 'Data Science',
  Cybersecurity: 'Cybersecurity',
  ECE: 'Electronics & Communication (ECE)',
  EEE: 'Electrical & Electronics (EEE)',
  Mechanical: 'Mechanical Engineering',
  Civil: 'Civil Engineering',
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function makeKeywords(title: string, subject: string): string[] {
  const words = `${title} ${subject}`
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3);
  return Array.from(new Set(words));
}

function makeTopicGroup(params: {
  prefix: string;
  category: EducationCategory;
  levelLabel: string;
  subject: string;
  unit: string;
  domain: TopicDomain;
  gradeBand: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  boards: string[];
  topics: string[];
  classNum?: number;
  interYear?: 1 | 2;
  interStream?: 'MPC' | 'BiPC' | 'MEC' | 'CEC';
  btechBranch?: string;
  btechSemester?: number;
}): CurriculumTopic[] {
  const cleanTopics = params.topics.map((t) => t.trim()).filter(Boolean);
  return cleanTopics.map((title) => ({
    id: `${params.prefix}__${slugify(params.subject)}__${slugify(title)}`,
    title,
    category: params.category,
    levelLabel: params.levelLabel,
    subject: params.subject,
    unit: params.unit,
    domain: params.domain,
    gradeBand: params.gradeBand,
    boards: params.boards,
    classNum: params.classNum,
    interYear: params.interYear,
    interStream: params.interStream,
    btechBranch: params.btechBranch,
    btechSemester: params.btechSemester,
    siblings: cleanTopics.filter((other) => other !== title),
    keywords: makeKeywords(title, params.subject),
    supportedGames: ALL_GAME_IDS,
    description: `Interactive games covering ${title} in ${params.subject} (${params.levelLabel}).`,
  }));
}

function schoolBand(classNum: number): 1 | 2 | 3 | 4 {
  if (classNum <= 2) return 1;
  if (classNum <= 5) return 2;
  if (classNum <= 8) return 3;
  return 4;
}

const SCHOOL_DATA: {
  classNum: number;
  subjects: { name: string; domain: TopicDomain; unit: string; topics: string[] }[];
}[] = [
  {
    classNum: 1,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Foundations of Numbers & Shapes',
        topics: ['Numbers', 'Counting', 'Number names', 'Addition', 'Subtraction', 'Shapes', 'Patterns', 'Comparisons', 'Measurement', 'Time', 'Basic money concepts'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Early Literacy & Words',
        topics: ['Alphabets', 'Vowels and consonants', 'Phonics', 'Word formation', 'Picture vocabulary', 'Naming words', 'Action words', 'Simple sentences', 'Reading comprehension', 'Basic spelling'],
      },
      {
        name: 'EVS',
        domain: 'evs',
        unit: 'My World & Surroundings',
        topics: ['Myself', 'My family', 'My body', 'Food', 'Clothes', 'Houses', 'Animals', 'Birds', 'Plants', 'Water', 'Transport', 'Seasons', 'Cleanliness', 'My surroundings'],
      },
      {
        name: 'Computer Basics',
        domain: 'computer',
        unit: 'Meet the Computer',
        topics: ['Parts of a computer', 'Keyboard', 'Mouse', 'Monitor', 'Basic computer usage'],
      },
      {
        name: 'General Knowledge',
        domain: 'social',
        unit: 'Around Us',
        topics: ['Days and months', 'Colours and fruits', 'Community helpers', 'Good habits', 'National symbols'],
      },
    ],
  },
  {
    classNum: 2,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Number Sense & Operations',
        topics: ['Place value', 'Two-digit and three-digit numbers', 'Addition', 'Subtraction', 'Multiplication basics', 'Division basics', 'Fractions introduction', 'Shapes', 'Patterns', 'Measurement', 'Time', 'Money'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Grammar & Sentences',
        topics: ['Nouns', 'Pronouns', 'Verbs', 'Adjectives', 'Sentence formation', 'Punctuation', 'Vocabulary', 'Reading', 'Comprehension', 'Basic grammar'],
      },
      {
        name: 'EVS',
        domain: 'evs',
        unit: 'Living World & Safety',
        topics: ['Living and non-living things', 'Plants', 'Animals', 'Human body', 'Food and nutrition', 'Water', 'Air', 'Family', 'Neighbourhood', 'Transport', 'Safety', 'Festivals', 'Environment'],
      },
      {
        name: 'Computer Basics',
        domain: 'computer',
        unit: 'Using Computers',
        topics: ['Computer components', 'Keyboard functions', 'Mouse operations', 'Paint applications', 'Basic typing'],
      },
      {
        name: 'General Knowledge',
        domain: 'social',
        unit: 'Discovery & Values',
        topics: ['Indian festivals', 'Seasons and weather', 'Wild and domestic animals', 'Healthy habits', 'Landmarks'],
      },
    ],
  },
  {
    classNum: 3,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Core Arithmetic & Geometry',
        topics: ['Numbers', 'Place value', 'Addition', 'Subtraction', 'Multiplication', 'Division', 'Fractions', 'Shapes', 'Perimeter introduction', 'Measurement', 'Time', 'Money', 'Data handling'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Parts of Speech & Writing',
        topics: ['Parts of speech', 'Nouns', 'Pronouns', 'Verbs', 'Adjectives', 'Tenses introduction', 'Articles', 'Prepositions', 'Vocabulary', 'Comprehension', 'Paragraph writing'],
      },
      {
        name: 'Science and EVS',
        domain: 'evs',
        unit: 'Nature, Matter & Energy',
        topics: ['Plants', 'Animals', 'Human body', 'Food', 'Water', 'Air', 'Soil', 'Light', 'Sound', 'Materials', 'Environment', 'Natural resources'],
      },
      {
        name: 'Social Studies',
        domain: 'social',
        unit: 'Community & Maps',
        topics: ['Family', 'Community', 'Neighbourhood', 'Directions', 'Maps introduction', 'Transport', 'Communication', 'Our country'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Hardware, Software & Web',
        topics: ['Hardware', 'Software', 'Input devices', 'Output devices', 'Keyboard', 'Mouse', 'Drawing applications', 'Introduction to the internet'],
      },
    ],
  },
  {
    classNum: 4,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Factors, Fractions & Area',
        topics: ['Large numbers', 'Place value', 'Operations', 'Multiplication', 'Division', 'Factors', 'Multiples', 'Fractions', 'Decimals introduction', 'Geometry', 'Angles', 'Perimeter', 'Area introduction', 'Measurement', 'Time', 'Money', 'Data handling'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Language Structure & Stories',
        topics: ['Grammar', 'Parts of speech', 'Tenses', 'Articles', 'Prepositions', 'Conjunctions', 'Sentence construction', 'Comprehension', 'Vocabulary', 'Letter writing', 'Story writing'],
      },
      {
        name: 'Science',
        domain: 'evs',
        unit: 'Body Systems, Matter & Earth',
        topics: ['Plants', 'Animals', 'Human body systems', 'Food and digestion', 'Teeth', 'States of matter', 'Force', 'Energy', 'Water cycle', 'Air', 'Soil', 'Natural resources', 'Environment'],
      },
      {
        name: 'Social Studies',
        domain: 'social',
        unit: 'India & Governance',
        topics: ['Maps', 'Directions', 'India', 'States and capitals', 'Landforms', 'History introduction', 'Community', 'Transport', 'Resources', 'Local government'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Digital Tools & Coding',
        topics: ['Computer systems', 'Operating systems', 'Word processing', 'Presentation basics', 'Internet safety', 'Basic coding concepts'],
      },
    ],
  },
  {
    classNum: 5,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Decimals, Percent & Volume',
        topics: ['Large numbers', 'Four fundamental operations', 'Factors and multiples', 'Prime and composite numbers', 'Fractions', 'Decimals', 'Percentage introduction', 'Geometry', 'Angles', 'Perimeter', 'Area', 'Volume introduction', 'Measurement', 'Time', 'Data handling'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Expressive Grammar & Writing',
        topics: ['Grammar', 'Tenses', 'Nouns', 'Pronouns', 'Verbs', 'Adverbs', 'Adjectives', 'Prepositions', 'Conjunctions', 'Comprehension', 'Creative writing', 'Vocabulary'],
      },
      {
        name: 'Science',
        domain: 'evs',
        unit: 'Systems, Space & Protection',
        topics: ['Human body', 'Digestive system', 'Respiratory system', 'Circulatory system', 'Plants', 'Animals', 'Food chains', 'Force', 'Energy', 'Electricity introduction', 'Matter', 'Water cycle', 'Solar system', 'Environmental protection'],
      },
      {
        name: 'Social Studies',
        domain: 'social',
        unit: 'World & Indian Foundations',
        topics: ['Indian history', 'Geography', 'Continents', 'Oceans', 'Indian states', 'Natural resources', 'Government', 'Constitution introduction', 'Transport', 'Communication', 'Agriculture'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Safety, Apps & Algorithms',
        topics: ['Hardware and software', 'Operating systems', 'Word processing', 'Presentations', 'Internet', 'Cyber safety', 'Basic programming', 'Algorithms introduction'],
      },
    ],
  },
  {
    classNum: 6,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Integers, Ratio & Algebra',
        topics: ['Knowing numbers', 'Whole numbers', 'Integers', 'Fractions', 'Decimals', 'Ratio and proportion', 'Algebra introduction', 'Basic equations', 'Geometry', 'Angles', 'Triangles', 'Symmetry', 'Mensuration', 'Data handling'],
      },
      {
        name: 'Science',
        domain: 'physics',
        unit: 'Materials, Motion & Magnets',
        topics: ['Food and components', 'Nutrition', 'Materials', 'Separation of substances', 'Changes around us', 'Living organisms', 'Body movements', 'Motion and measurement', 'Light', 'Electricity', 'Magnets', 'Water', 'Air', 'Environment'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Comprehension & Grammar',
        topics: ['Parts of speech', 'Tenses', 'Active and passive voice', 'Reading comprehension', 'Synonyms and antonyms', 'Paragraph writing', 'Vocabulary'],
      },
      {
        name: 'Social Science',
        domain: 'social',
        unit: 'Ancient World & Globes',
        topics: ['Ancient history', 'Early humans', 'Early civilizations', 'Earth and globes', 'Maps', 'Continents', 'Oceans', 'India', 'Diversity', 'Government', 'Local administration'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Logic, Scratch & Algorithms',
        topics: ['Computer fundamentals', 'Operating systems', 'Internet', 'Digital communication', 'Introduction to algorithms', 'Scratch programming', 'Basic coding'],
      },
    ],
  },
  {
    classNum: 7,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Expressions, Equations & Interest',
        topics: ['Integers', 'Fractions', 'Decimals', 'Rational numbers', 'Exponents', 'Algebraic expressions', 'Linear equations', 'Ratio and proportion', 'Percentage', 'Profit and loss', 'Simple interest', 'Lines and angles', 'Triangles', 'Congruence', 'Perimeter', 'Area', 'Data handling'],
      },
      {
        name: 'Science',
        domain: 'chemistry',
        unit: 'Life, Heat, Acids & Electricity',
        topics: ['Nutrition in plants', 'Nutrition in animals', 'Respiration', 'Transportation', 'Reproduction in plants', 'Heat', 'Acids and bases', 'Physical and chemical changes', 'Weather and climate', 'Soil', 'Motion and time', 'Electric current', 'Light', 'Forests', 'Wastewater management'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Structured Grammar & Composition',
        topics: ['Tenses', 'Modals', 'Reported speech', 'Sentence clauses', 'Idioms and phrases', 'Comprehension', 'Essay writing', 'Vocabulary'],
      },
      {
        name: 'Social Science',
        domain: 'social',
        unit: 'Medieval History & Democracy',
        topics: ['Medieval history', 'Kingdoms and empires', 'Geography', 'Environment', 'Atmosphere', 'Water', 'Natural vegetation', 'Democracy', 'State government', 'Markets', 'Media'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Flowcharts, Python & HTML',
        topics: ['Programming fundamentals', 'Flowcharts', 'Algorithms', 'Python introduction', 'HTML basics', 'Cybersecurity', 'Digital literacy'],
      },
    ],
  },
  {
    classNum: 8,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Factorisation, Interest & Probability',
        topics: ['Rational numbers', 'Linear equations', 'Squares and square roots', 'Cubes and cube roots', 'Exponents', 'Algebraic expressions', 'Factorisation', 'Comparing quantities', 'Percentage', 'Compound interest', 'Direct and inverse proportion', 'Geometry', 'Quadrilaterals', 'Mensuration', 'Data handling', 'Probability introduction'],
      },
      {
        name: 'Science',
        domain: 'physics',
        unit: 'Cells, Force, Sound & Stars',
        topics: ['Crop production', 'Microorganisms', 'Synthetic materials', 'Metals and non-metals', 'Coal and petroleum', 'Combustion', 'Conservation', 'Cell structure', 'Reproduction', 'Force and pressure', 'Friction', 'Sound', 'Chemical effects of current', 'Light', 'Stars and solar system', 'Pollution'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Analytical Language & Writing',
        topics: ['Grammar mastery', 'Determiners', 'Voice transformation', 'Narration', 'Comprehension', 'Vocabulary', 'Formal letter writing'],
      },
      {
        name: 'Social Science',
        domain: 'social',
        unit: 'Modern History & Constitution',
        topics: ['Modern Indian history', 'Colonialism', 'Freedom movement', 'Resources', 'Agriculture', 'Industries', 'Human resources', 'Constitution', 'Parliament', 'Judiciary', 'Law and social justice'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Python, Web & Networking',
        topics: ['Python fundamentals', 'Variables', 'Data types', 'Conditions', 'Loops', 'Functions introduction', 'HTML', 'CSS', 'Internet', 'Networking', 'Cybersecurity', 'Database introduction'],
      },
    ],
  },
  {
    classNum: 9,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Polynomials, Circles & Statistics',
        topics: ['Number systems', 'Polynomials', 'Coordinate geometry', 'Linear equations in two variables', "Euclid's geometry", 'Lines and angles', 'Triangles', 'Quadrilaterals', 'Circles', "Heron's formula", 'Surface areas and volumes', 'Statistics', 'Probability'],
      },
      {
        name: 'Physics',
        domain: 'physics',
        unit: 'Mechanics & Sound',
        topics: ['Motion', 'Distance and displacement', 'Speed and velocity', 'Acceleration', "Newton's laws", 'Force', 'Gravitation', 'Work', 'Energy', 'Power', 'Sound'],
      },
      {
        name: 'Chemistry',
        domain: 'chemistry',
        unit: 'Matter, Atoms & Reactions',
        topics: ['Matter', 'States of matter', 'Mixtures', 'Separation techniques', 'Atoms and molecules', 'Atomic structure', 'Chemical formulae', 'Chemical reactions'],
      },
      {
        name: 'Biology',
        domain: 'biology',
        unit: 'Cells, Tissues & Resources',
        topics: ['Cell structure', 'Cell organelles', 'Tissues', 'Diversity', 'Classification', 'Health and disease', 'Natural resources', 'Food resources'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Literature & Grammar',
        topics: ['Tenses and clauses', 'Modals', 'Subject-verb concord', 'Reading comprehension', 'Descriptive writing', 'Vocabulary'],
      },
      {
        name: 'Social Science',
        domain: 'social',
        unit: 'Politics, Climate & Economics',
        topics: ['History', 'Geography', 'Democratic politics', 'Economics', 'Climate', 'Natural vegetation', 'Population', 'Democracy', 'Constitution', 'Poverty', 'Food security'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Python & Cyber Safety',
        topics: ['Computer systems', 'Python', 'Variables', 'Operators', 'Conditional statements', 'Loops', 'HTML', 'Internet', 'Networking', 'Cyber safety'],
      },
    ],
  },
  {
    classNum: 10,
    subjects: [
      {
        name: 'Mathematics',
        domain: 'math',
        unit: 'Quadratics, Trigonometry & Probability',
        topics: ['Real numbers', 'Polynomials', 'Pair of linear equations', 'Quadratic equations', 'Arithmetic progressions', 'Triangles', 'Coordinate geometry', 'Trigonometry', 'Applications of trigonometry', 'Circles', 'Areas related to circles', 'Surface areas and volumes', 'Statistics', 'Probability'],
      },
      {
        name: 'Physics',
        domain: 'physics',
        unit: 'Optics, Electricity & Magnetism',
        topics: ['Light', 'Reflection', 'Refraction', 'Human eye', 'Electricity', 'Electric current', 'Resistance', 'Magnetic effects of current', 'Energy sources'],
      },
      {
        name: 'Chemistry',
        domain: 'chemistry',
        unit: 'Equations, Carbon & Periodic Table',
        topics: ['Chemical reactions', 'Chemical equations', 'Acids', 'Bases', 'Salts', 'Metals', 'Non-metals', 'Carbon compounds', 'Periodic classification'],
      },
      {
        name: 'Biology',
        domain: 'biology',
        unit: 'Life Processes & Heredity',
        topics: ['Life processes', 'Nutrition', 'Respiration', 'Transportation', 'Excretion', 'Control and coordination', 'Reproduction', 'Heredity', 'Evolution', 'Environment'],
      },
      {
        name: 'English',
        domain: 'english',
        unit: 'Board Grammar & Expression',
        topics: ['Integrated grammar', 'Reading comprehension', 'Analytical paragraphs', 'Formal letters', 'Vocabulary', 'Idioms and usage'],
      },
      {
        name: 'Social Science',
        domain: 'social',
        unit: 'Nationalism, Federalism & Economy',
        topics: ['Nationalism', 'Indian freedom struggle', 'Resources', 'Agriculture', 'Manufacturing industries', 'Political parties', 'Federalism', 'Democracy', 'Development', 'Money and credit', 'Globalisation'],
      },
      {
        name: 'Computer Science',
        domain: 'computer',
        unit: 'Programming, Web & Databases',
        topics: ['Programming', 'Python', 'Functions', 'Lists', 'Strings', 'HTML', 'CSS', 'Database fundamentals', 'Internet', 'Cybersecurity'],
      },
    ],
  },
];

// Intermediate curriculum definitions
const INTER_MATH_1 = ['Functions', 'Mathematical induction', 'Matrices', 'Addition of vectors', 'Product of vectors', 'Trigonometric ratios', 'Trigonometric identities', 'Trigonometric equations', 'Inverse trigonometric functions', 'Hyperbolic functions', 'Properties of triangles', 'Coordinate geometry', 'Straight lines', 'Pair of straight lines', 'Circle', 'System of circles', 'Parabola', 'Ellipse', 'Hyperbola', 'Limits', 'Continuity', 'Differentiation'];
const INTER_MATH_2 = ['Complex numbers', "De Moivre's theorem", 'Quadratic expressions', 'Theory of equations', 'Permutations and combinations', 'Binomial theorem', 'Partial fractions', 'Measures of dispersion', 'Probability', 'Random variables', 'Probability distributions', 'Correlation', 'Regression', 'Integration', 'Definite integrals', 'Differential equations', 'Applications of derivatives'];
const INTER_PHY_1 = ['Physical world', 'Units and measurements', 'Motion in a straight line', 'Motion in a plane', 'Laws of motion', 'Work, energy and power', 'Systems of particles', 'Rotational motion', 'Oscillations', 'Gravitation', 'Mechanical properties of solids', 'Mechanical properties of fluids', 'Thermal properties', 'Thermodynamics', 'Kinetic theory', 'Waves'];
const INTER_PHY_2 = ['Electric charges and fields', 'Electrostatic potential', 'Capacitance', 'Current electricity', 'Moving charges and magnetism', 'Magnetism and matter', 'Electromagnetic induction', 'Alternating current', 'Electromagnetic waves', 'Ray optics', 'Wave optics', 'Dual nature of radiation', 'Atoms', 'Nuclei', 'Semiconductor electronics'];
const INTER_CHEM_1 = ['Basic concepts', 'Atomic structure', 'Periodicity', 'Chemical bonding', 'States of matter', 'Thermodynamics', 'Chemical equilibrium', 'Ionic equilibrium', 'Redox reactions', 'Hydrogen', 's-block elements', 'p-block elements', 'Organic chemistry fundamentals', 'Hydrocarbons', 'Environmental chemistry'];
const INTER_CHEM_2 = ['Solid state', 'Solutions', 'Electrochemistry', 'Chemical kinetics', 'Surface chemistry', 'Metallurgy', 'p-block elements', 'd-block elements', 'f-block elements', 'Coordination compounds', 'Haloalkanes', 'Haloarenes', 'Alcohols', 'Phenols', 'Ethers', 'Aldehydes', 'Ketones', 'Carboxylic acids', 'Amines', 'Biomolecules', 'Polymers', 'Chemistry in everyday life'];
const INTER_BIO_1 = ['Diversity of living organisms', 'Biological classification', 'Plant kingdom', 'Animal kingdom', 'Morphology of flowering plants', 'Anatomy of flowering plants', 'Structural organisation in animals', 'Cell structure', 'Biomolecules', 'Cell cycle', 'Cell division', 'Transport in plants', 'Mineral nutrition', 'Photosynthesis', 'Respiration in plants', 'Plant growth and development'];
const INTER_BIO_2 = ['Reproduction in organisms', 'Sexual reproduction in flowering plants', 'Human reproduction', 'Reproductive health', 'Genetics', 'Molecular basis of inheritance', 'Evolution', 'Human health and disease', 'Microbes in human welfare', 'Biotechnology principles', 'Biotechnology applications', 'Organisms and populations', 'Ecosystem', 'Biodiversity', 'Environmental issues'];
const INTER_ECON_1 = ['Introduction to economics', 'Microeconomics', 'Demand', 'Supply', 'Consumer behaviour', 'Production', 'Cost', 'Market structures', 'National income', 'Money', 'Banking'];
const INTER_ECON_2 = ['Macroeconomics', 'Government budget', 'Public finance', 'International trade', 'Economic development', 'Indian economy', 'Inflation', 'Employment', 'Poverty', 'Economic planning'];
const INTER_COMM_1 = ['Business fundamentals', 'Forms of business organisation', 'Business services', 'Trade', 'Banking', 'Insurance', 'Entrepreneurship', 'Accounting fundamentals', 'Journal', 'Ledger'];
const INTER_COMM_2 = ['Trial balance', 'Financial statements', 'Business finance', 'Marketing', 'Consumer protection', 'Management', 'Corporate accounting', 'Cost control'];
const INTER_CIVICS_1 = ['Political theory', 'Constitution', 'Fundamental rights', 'Fundamental duties', 'Democracy', 'Citizenship', 'Government', 'Legislature'];
const INTER_CIVICS_2 = ['Executive', 'Judiciary', 'Federalism', 'Elections', 'Political parties', 'Local government', 'Indian political system', 'International relations'];

const INTER_STREAM_SUBJECTS: Record<
  'MPC' | 'BiPC' | 'MEC' | 'CEC',
  Record<1 | 2, { name: string; domain: TopicDomain; unit: string; topics: string[] }[]>
> = {
  MPC: {
    1: [
      { name: 'Mathematics', domain: 'math', unit: 'Algebra, Vectors & Calculus Intro', topics: INTER_MATH_1 },
      { name: 'Physics', domain: 'physics', unit: 'Mechanics, Thermo & Waves', topics: INTER_PHY_1 },
      { name: 'Chemistry', domain: 'chemistry', unit: 'Structure, Bonding & Organics', topics: INTER_CHEM_1 },
    ],
    2: [
      { name: 'Mathematics', domain: 'math', unit: 'Complex, Probability & Integrals', topics: INTER_MATH_2 },
      { name: 'Physics', domain: 'physics', unit: 'Electromagnetism, Optics & Atoms', topics: INTER_PHY_2 },
      { name: 'Chemistry', domain: 'chemistry', unit: 'Electrochem, Coordination & Biomolecules', topics: INTER_CHEM_2 },
    ],
  },
  BiPC: {
    1: [
      { name: 'Biology', domain: 'biology', unit: 'Diversity, Cell & Plant Physiology', topics: INTER_BIO_1 },
      { name: 'Physics', domain: 'physics', unit: 'Mechanics, Thermo & Waves', topics: INTER_PHY_1 },
      { name: 'Chemistry', domain: 'chemistry', unit: 'Structure, Bonding & Organics', topics: INTER_CHEM_1 },
    ],
    2: [
      { name: 'Biology', domain: 'biology', unit: 'Reproduction, Genetics & Biotech', topics: INTER_BIO_2 },
      { name: 'Physics', domain: 'physics', unit: 'Electromagnetism, Optics & Atoms', topics: INTER_PHY_2 },
      { name: 'Chemistry', domain: 'chemistry', unit: 'Electrochem, Coordination & Biomolecules', topics: INTER_CHEM_2 },
    ],
  },
  MEC: {
    1: [
      { name: 'Mathematics', domain: 'math', unit: 'Algebra, Vectors & Calculus Intro', topics: INTER_MATH_1 },
      { name: 'Economics', domain: 'economics', unit: 'Microeconomics & Markets', topics: INTER_ECON_1 },
      { name: 'Commerce', domain: 'commerce', unit: 'Business & Bookkeeping', topics: INTER_COMM_1 },
    ],
    2: [
      { name: 'Mathematics', domain: 'math', unit: 'Complex, Probability & Integrals', topics: INTER_MATH_2 },
      { name: 'Economics', domain: 'economics', unit: 'Macroeconomics & Indian Economy', topics: INTER_ECON_2 },
      { name: 'Commerce', domain: 'commerce', unit: 'Finance, Marketing & Management', topics: INTER_COMM_2 },
    ],
  },
  CEC: {
    1: [
      { name: 'Civics / Political Science', domain: 'civics', unit: 'Theory, Constitution & Rights', topics: INTER_CIVICS_1 },
      { name: 'Economics', domain: 'economics', unit: 'Microeconomics & Markets', topics: INTER_ECON_1 },
      { name: 'Commerce', domain: 'commerce', unit: 'Business & Bookkeeping', topics: INTER_COMM_1 },
    ],
    2: [
      { name: 'Civics / Political Science', domain: 'civics', unit: 'Union, Elections & World Affairs', topics: INTER_CIVICS_2 },
      { name: 'Economics', domain: 'economics', unit: 'Macroeconomics & Indian Economy', topics: INTER_ECON_2 },
      { name: 'Commerce', domain: 'commerce', unit: 'Finance, Marketing & Management', topics: INTER_COMM_2 },
    ],
  },
};

// B.Tech foundation semesters (Sem 1 & 2) shared across branches
const BTECH_SEM_1: { name: string; domain: TopicDomain; unit: string; topics: string[] }[] = [
  { name: 'Engineering Mathematics I', domain: 'math', unit: 'Calculus & Matrices', topics: ['Differential calculus', 'Integral calculus', 'Matrices', 'Eigenvalues and eigenvectors', 'Sequences and series'] },
  { name: 'Engineering Physics', domain: 'physics', unit: 'Quantum, Optics & Semiconductors', topics: ['Quantum physics', 'Semiconductor physics', 'Optics', 'Lasers and fiber optics', 'Magnetic materials'] },
  { name: 'Programming for Problem Solving', domain: 'computer', unit: 'C & Core Programming', topics: ['Programming fundamentals', 'Variables', 'Data types', 'Operators', 'Conditions', 'Loops', 'Functions', 'Arrays', 'Basic algorithms'] },
  { name: 'Basic Electrical Engineering', domain: 'eee', unit: 'DC/AC Circuits', topics: ['Basic circuits', "Ohm's law", "Kirchhoff's laws", 'Single phase AC circuits', 'Electrical machines'] },
  { name: 'English Communication', domain: 'english', unit: 'Technical Communication', topics: ['Grammar accuracy', 'Vocabulary building', 'Technical writing', 'Reading comprehension', 'Presentation skills'] },
];

const BTECH_SEM_2: { name: string; domain: TopicDomain; unit: string; topics: string[] }[] = [
  { name: 'Engineering Mathematics II', domain: 'math', unit: 'ODE, Vectors & Probability', topics: ['Differential equations', 'Vector calculus', 'Probability', 'Statistics', 'Laplace transforms'] },
  { name: 'Engineering Chemistry', domain: 'chemistry', unit: 'Bonding, Electrochem & Materials', topics: ['Electrochemistry', 'Chemical bonding', 'Materials science', 'Water technology', 'Polymers and fuels'] },
  { name: 'Python Programming', domain: 'computer', unit: 'Scripting & Data Collections', topics: ['Python syntax', 'Lists and tuples', 'Dictionaries and sets', 'Strings', 'File handling', 'OOP basics in Python'] },
  { name: 'Basic Electronics Engineering', domain: 'ece', unit: 'Diodes, Logic & Number Systems', topics: ['Number systems', 'Logic gates', 'Diodes and rectifiers', 'BJT transistors', 'Operational amplifiers'] },
  { name: 'Engineering Graphics & Mechanics', domain: 'engineering-general', unit: 'Drawing & Statics', topics: ['Engineering drawing', 'Projections', 'Sections', '3D modelling fundamentals', 'Force systems and equilibrium', 'Environmental Science'] },
];

const BTECH_CORE_CS_S3: { name: string; domain: TopicDomain; unit: string; topics: string[] }[] = [
  { name: 'Data Structures', domain: 'computer', unit: 'Linear & Non-Linear Structures', topics: ['Arrays', 'Linked lists', 'Stacks', 'Queues', 'Trees', 'Binary search trees', 'Graphs', 'Searching', 'Sorting', 'Recursion'] },
  { name: 'Object-Oriented Programming', domain: 'computer', unit: 'OOP Pillars', topics: ['Classes', 'Objects', 'Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'] },
  { name: 'Discrete Mathematics', domain: 'math', unit: 'Logic, Sets & Graph Theory', topics: ['Propositional logic', 'Set theory', 'Relations and functions', 'Combinatorics', 'Graph theory'] },
  { name: 'Digital Logic Design', domain: 'ece', unit: 'Boolean & Sequential Circuits', topics: ['Boolean algebra', 'Logic gates', 'K-maps', 'Flip-flops', 'Counters', 'Computer Organisation'] },
];

const BTECH_CORE_CS_S4: { name: string; domain: TopicDomain; unit: string; topics: string[] }[] = [
  { name: 'Database Management Systems', domain: 'data-science', unit: 'Relational Design & SQL', topics: ['SQL', 'Relational databases', 'Normalisation', 'Transactions', 'Indexing and concurrency'] },
  { name: 'Operating Systems', domain: 'computer', unit: 'Processes & Memory', topics: ['Process management', 'CPU scheduling', 'Deadlocks', 'Memory management', 'File systems'] },
  { name: 'Computer Networks', domain: 'cybersecurity', unit: 'Protocols & Routing', topics: ['Network models', 'TCP/IP', 'Routing', 'Switching', 'Application layer protocols'] },
  { name: 'Design and Analysis of Algorithms', domain: 'computer', unit: 'Complexity & Strategies', topics: ['Algorithm complexity', 'Greedy algorithms', 'Dynamic programming', 'Theory of Computation', 'Software Engineering', 'Software development life cycle', 'Software testing'] },
];

const BTECH_BRANCH_SEM: Record<
  string,
  Record<number, { name: string; domain: TopicDomain; unit: string; topics: string[] }[]>
> = {
  CSE: {
    3: BTECH_CORE_CS_S3,
    4: BTECH_CORE_CS_S4,
    5: [
      { name: 'Compiler Design', domain: 'computer', unit: 'Translation Phases', topics: ['Lexical analysis', 'Parsing', 'Syntax directed translation', 'Code generation'] },
      { name: 'Artificial Intelligence', domain: 'ai-ml', unit: 'Search & Reasoning', topics: ['Search algorithms', 'Knowledge representation', 'Heuristic search', 'Constraint satisfaction'] },
      { name: 'Web Development', domain: 'computer', unit: 'Full-Stack Web', topics: ['HTML', 'CSS', 'JavaScript', 'Frontend development', 'Backend development', 'APIs'] },
      { name: 'Computer Graphics', domain: 'computer', unit: 'Rendering Pipeline', topics: ['Computer graphics', '2D transformations', '3D projections', 'Rendering'] },
    ],
    6: [
      { name: 'Machine Learning', domain: 'ai-ml', unit: 'Models & Evaluation', topics: ['Machine learning models', 'Regression', 'Classification', 'Clustering', 'Decision trees', 'Neural networks', 'Deep learning fundamentals'] },
      { name: 'Cloud & Distributed Systems', domain: 'computer', unit: 'Scalable Architecture', topics: ['Cloud architecture', 'Virtualisation', 'Distributed computing', 'Data Warehousing', 'Mobile Application Development'] },
      { name: 'Information Security', domain: 'cybersecurity', unit: 'Crypto & Auth', topics: ['Encryption', 'Authentication', 'Authorisation', 'Network security'] },
      { name: 'Advanced Database Systems', domain: 'data-science', unit: 'NoSQL & Warehousing', topics: ['NoSQL databases', 'Query optimisation', 'Distributed databases', 'Data lakes'] },
    ],
    7: [
      { name: 'Advanced AI & ML', domain: 'ai-ml', unit: 'Frontier Intelligence', topics: ['Advanced AI', 'Advanced Machine Learning', 'Blockchain', 'Advanced Cloud Computing'] },
      { name: 'Big Data & IoT', domain: 'data-science', unit: 'Connected Scale', topics: ['Big Data Engineering', 'Advanced Cybersecurity', 'Internet of Things', 'Software Architecture'] },
    ],
    8: [
      { name: 'Major Project & Research', domain: 'engineering-general', unit: 'Capstone Engineering', topics: ['Project planning', 'Research methodology', 'Problem identification', 'System design', 'Technical documentation', 'Presentation skills', 'Industry case studies'] },
    ],
  },
  IT: {
    3: BTECH_CORE_CS_S3,
    4: BTECH_CORE_CS_S4,
    5: [
      { name: 'Web Technologies', domain: 'computer', unit: 'Frontend & APIs', topics: ['HTML', 'CSS', 'JavaScript', 'Frontend development', 'Backend development', 'APIs'] },
      { name: 'Artificial Intelligence', domain: 'ai-ml', unit: 'AI Essentials', topics: ['Search algorithms', 'Knowledge representation', 'Expert systems'] },
      { name: 'Data Warehousing', domain: 'data-science', unit: 'BI & ETL', topics: ['Data Warehousing', 'ETL pipelines', 'OLAP cubes', 'Dimensional modelling'] },
      { name: 'Compiler Design', domain: 'computer', unit: 'Compilers', topics: ['Lexical analysis', 'Parsing', 'Code generation'] },
    ],
    6: [
      { name: 'Machine Learning', domain: 'ai-ml', unit: 'Predictive Models', topics: ['Regression', 'Classification', 'Clustering', 'Decision trees', 'Neural networks'] },
      { name: 'Cloud Computing', domain: 'computer', unit: 'Cloud Platforms', topics: ['Cloud architecture', 'Virtualisation', 'Distributed computing', 'Mobile Application Development'] },
      { name: 'Information Security', domain: 'cybersecurity', unit: 'Security Engineering', topics: ['Encryption', 'Authentication', 'Authorisation', 'Network security'] },
    ],
    7: [
      { name: 'Enterprise Architecture', domain: 'computer', unit: 'Modern IT Systems', topics: ['Software Architecture', 'Advanced Cloud Computing', 'Big Data Engineering', 'Blockchain', 'Internet of Things'] },
    ],
    8: [
      { name: 'Major Project & Industry Prep', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Presentation skills', 'Industry case studies'] },
    ],
  },
  'AI&ML': {
    3: BTECH_CORE_CS_S3,
    4: BTECH_CORE_CS_S4,
    5: [
      { name: 'Machine Learning', domain: 'ai-ml', unit: 'Core Learning Paradigms', topics: ['Supervised learning', 'Unsupervised learning', 'Regression', 'Classification', 'Clustering', 'Feature engineering', 'Model evaluation'] },
      { name: 'Artificial Intelligence', domain: 'ai-ml', unit: 'Search & Agents', topics: ['Search algorithms', 'Knowledge representation', 'Intelligent agents', 'Constraint logic'] },
      { name: 'Data Mining', domain: 'data-science', unit: 'Patterns & Rules', topics: ['Association rules', 'Anomaly detection', 'Data preprocessing', 'Dimensionality reduction'] },
    ],
    6: [
      { name: 'Deep Learning & Neural Networks', domain: 'ai-ml', unit: 'Neural Architectures', topics: ['Neural networks', 'CNN', 'RNN', 'Transformers', 'Model optimisation'] },
      { name: 'NLP & Computer Vision', domain: 'ai-ml', unit: 'Perception & Language', topics: ['Natural language processing', 'Image recognition', 'Object detection', 'Reinforcement learning'] },
    ],
    7: [
      { name: 'Generative AI & MLOps', domain: 'ai-ml', unit: 'Production AI', topics: ['Generative AI', 'Large Language Models', 'Advanced Deep Learning', 'AI Ethics', 'MLOps', 'Intelligent Systems'] },
    ],
    8: [
      { name: 'AI Capstone Project', domain: 'engineering-general', unit: 'Research & Deployment', topics: ['Project planning', 'Research methodology', 'Problem identification', 'System design', 'Technical documentation', 'Presentation skills'] },
    ],
  },
  'Data Science': {
    3: BTECH_CORE_CS_S3,
    4: [
      ...BTECH_CORE_CS_S4,
      { name: 'Probability and Statistics', domain: 'math', unit: 'Statistical Foundations', topics: ['Probability', 'Statistical inference', 'Random variables', 'Hypothesis testing'] },
    ],
    5: [
      { name: 'Data Analytics & Visualisation', domain: 'data-science', unit: 'Insight Pipelines', topics: ['Data collection', 'Data cleaning', 'Exploratory data analysis', 'Visualisation', 'Data pipelines'] },
      { name: 'Statistical Learning', domain: 'data-science', unit: 'Inference & Models', topics: ['Regression', 'Classification', 'Clustering', 'Data Mining'] },
    ],
    6: [
      { name: 'Big Data & Predictive Analytics', domain: 'data-science', unit: 'Distributed Data', topics: ['Big data processing', 'Predictive analytics', 'Machine Learning', 'Database Systems'] },
    ],
    7: [
      { name: 'Advanced Data Engineering', domain: 'data-science', unit: 'Enterprise Data', topics: ['Advanced Analytics', 'Big Data Engineering', 'Data Engineering', 'Predictive Modelling', 'Business Intelligence'] },
    ],
    8: [
      { name: 'Data Science Capstone', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Industry case studies'] },
    ],
  },
  Cybersecurity: {
    3: BTECH_CORE_CS_S3,
    4: BTECH_CORE_CS_S4,
    5: [
      { name: 'Cryptography', domain: 'cybersecurity', unit: 'Ciphers & Signatures', topics: ['Encryption', 'Decryption', 'Hashing', 'Digital signatures', 'Authentication'] },
      { name: 'Network Security', domain: 'cybersecurity', unit: 'Defending Networks', topics: ['Network protocols', 'Security principles', 'Access control', 'Risk management'] },
    ],
    6: [
      { name: 'Ethical Hacking & Forensics', domain: 'cybersecurity', unit: 'Testing & Evidence', topics: ['Vulnerability assessment', 'Secure coding', 'Digital evidence', 'Information Assurance'] },
    ],
    7: [
      { name: 'Cloud Security & Operations', domain: 'cybersecurity', unit: 'Advanced Defense', topics: ['Advanced Penetration Testing', 'Cloud Security', 'Security Operations', 'Incident Response', 'Malware Analysis', 'Digital Forensics'] },
    ],
    8: [
      { name: 'Security Capstone Project', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Industry case studies'] },
    ],
  },
  ECE: {
    3: [
      { name: 'Electronic Devices', domain: 'ece', unit: 'Semiconductors & Transistors', topics: ['Semiconductor devices', 'Diodes', 'Transistors', 'Amplifiers', 'Oscillators'] },
      { name: 'Digital Electronics', domain: 'ece', unit: 'Logic & Counters', topics: ['Boolean algebra', 'Logic gates', 'Flip-flops', 'Counters'] },
      { name: 'Network Analysis', domain: 'eee', unit: 'Circuit Theorems', topics: ['Network theorems', 'Transient response', 'Two-port networks'] },
    ],
    4: [
      { name: 'Signals and Systems', domain: 'ece', unit: 'Transforms & Convolution', topics: ['Signals', 'Systems', 'Convolution', 'Fourier transforms', 'Laplace transforms'] },
      { name: 'Control & Communication', domain: 'ece', unit: 'Feedback & Modulation', topics: ['Feedback', 'Modulation', 'Electromagnetic Fields', 'Analog Circuits'] },
    ],
    5: [
      { name: 'Digital Signal Processing', domain: 'ece', unit: 'Sampling & Filters', topics: ['Sampling', 'Quantisation', 'Digital filters', 'FFT fundamentals'] },
      { name: 'Microprocessors & Microcontrollers', domain: 'ece', unit: 'Architecture & Assembly', topics: ['Microprocessor architecture', 'Assembly language', 'Interfacing timers'] },
    ],
    6: [
      { name: 'VLSI & Embedded Systems', domain: 'ece', unit: 'Silicon & Firmware', topics: ['VLSI fabrication', 'CMOS', 'Communication systems', 'Embedded programming', 'Antenna parameters'] },
    ],
    7: [
      { name: 'Advanced Communication & IoT', domain: 'ece', unit: 'Wireless & Edge', topics: ['Wireless Communication', 'Satellite Communication', 'Advanced VLSI', 'Robotics', 'IoT', 'Advanced Embedded Systems'] },
    ],
    8: [
      { name: 'ECE Capstone Project', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Presentation skills'] },
    ],
  },
  EEE: {
    3: [
      { name: 'Electrical Machines', domain: 'eee', unit: 'Transformers & Machines', topics: ['Transformers', 'DC machines', 'AC machines'] },
      { name: 'Network Theory', domain: 'eee', unit: 'Polyphase Circuits', topics: ['Three-phase circuits', 'Circuit analysis', 'Analog Electronics', 'Digital Electronics'] },
    ],
    4: [
      { name: 'Power Systems I', domain: 'eee', unit: 'Generation & Transmission', topics: ['Power generation', 'Transmission', 'Distribution', 'Electromagnetic Fields'] },
      { name: 'Control Systems', domain: 'eee', unit: 'Feedback Control', topics: ['Feedback control', 'Power electronics', 'Stability analysis'] },
    ],
    5: [
      { name: 'Power Electronics & Drives', domain: 'eee', unit: 'Converters & Drives', topics: ['Rectifiers', 'Inverters', 'Converters', 'Motor drives'] },
      { name: 'Electrical Measurements', domain: 'eee', unit: 'Instruments & Bridges', topics: ['Electrical measurements', 'Control of electrical machines'] },
    ],
    6: [
      { name: 'Renewable Energy & Protection', domain: 'eee', unit: 'Clean Energy', topics: ['Power system protection', 'Solar energy', 'Wind energy', 'Microprocessors and Microcontrollers'] },
    ],
    7: [
      { name: 'Smart Grids & EVs', domain: 'eee', unit: 'Modern Power Systems', topics: ['Smart Grids', 'Electric Vehicles', 'Renewable Energy Systems', 'Advanced Power Electronics', 'Power System Protection'] },
    ],
    8: [
      { name: 'EEE Capstone Project', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Industry case studies'] },
    ],
  },
  Mechanical: {
    3: [
      { name: 'Engineering Thermodynamics', domain: 'mechanical', unit: 'Laws & Heat', topics: ['Thermodynamic laws', 'Heat transfer', 'Entropy and cycles'] },
      { name: 'Fluid Mechanics', domain: 'mechanical', unit: 'Statics & Dynamics', topics: ['Fluid properties', 'Fluid statics', 'Fluid dynamics'] },
      { name: 'Material Science', domain: 'mechanical', unit: 'Engineering Materials', topics: ['Crystal structures', 'Phase diagrams', 'Engineering Mechanics'] },
    ],
    4: [
      { name: 'Strength of Materials', domain: 'mechanical', unit: 'Stress & Bending', topics: ['Stress and strain', 'Bending', 'Torsion', 'Machine components'] },
      { name: 'Manufacturing Processes', domain: 'mechanical', unit: 'Forming & Joining', topics: ['Manufacturing methods', 'Casting', 'Welding', 'Machining', 'Kinematics of Machines'] },
    ],
    5: [
      { name: 'Heat Transfer & Machine Design', domain: 'mechanical', unit: 'Thermal & Mechanical Design', topics: ['Conduction', 'Convection', 'Radiation', 'Gear design', 'Bearings', 'Shafts'] },
    ],
    6: [
      { name: 'Dynamics, CNC & RAC', domain: 'mechanical', unit: 'Automation & HVAC', topics: ['Machine dynamics', 'CNC machining', 'Refrigeration cycles', 'Production planning'] },
    ],
    7: [
      { name: 'Robotics & Automation', domain: 'mechanical', unit: 'Advanced Manufacturing', topics: ['Robotics', 'Mechatronics', 'Advanced Manufacturing', 'Automobile Engineering', 'Computational Fluid Dynamics', 'Industrial Automation'] },
    ],
    8: [
      { name: 'Mechanical Capstone Project', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Industry case studies'] },
    ],
  },
  Civil: {
    3: [
      { name: 'Surveying & Geology', domain: 'civil', unit: 'Field Measurement', topics: ['Levelling', 'Theodolite', 'Surveying methods', 'Engineering Geology'] },
      { name: 'Building Materials & Concrete', domain: 'civil', unit: 'Materials', topics: ['Cement', 'Concrete', 'Building materials', 'Soil properties'] },
    ],
    4: [
      { name: 'Structural Analysis & SOM', domain: 'civil', unit: 'Loads, Beams & Trusses', topics: ['Stress and strain', 'Structural loads', 'Beams', 'Trusses', 'Fluid flow'] },
    ],
    5: [
      { name: 'Geotechnical & Transportation', domain: 'civil', unit: 'Foundations & Highways', topics: ['Soil mechanics', 'Foundation design', 'Highway engineering', 'Traffic engineering'] },
    ],
    6: [
      { name: 'Environmental & Concrete Design', domain: 'civil', unit: 'Water & RCC', topics: ['Water treatment', 'Wastewater treatment', 'Reinforced concrete', 'Structural design', 'Hydrology', 'Hydraulic structures'] },
    ],
    7: [
      { name: 'Smart Cities & Structures', domain: 'civil', unit: 'Resilient Infrastructure', topics: ['Advanced Structural Engineering', 'Earthquake Engineering', 'Sustainable Construction', 'Smart Cities', 'Advanced Transportation Systems', 'Construction Management'] },
    ],
    8: [
      { name: 'Civil Capstone Project', domain: 'engineering-general', unit: 'Capstone', topics: ['Project planning', 'Research methodology', 'System design', 'Technical documentation', 'Industry case studies'] },
    ],
  },
};

function buildAllTopics(): CurriculumTopic[] {
  const out: CurriculumTopic[] = [];

  // 1. School Classes 1–10
  for (const cls of SCHOOL_DATA) {
    const band = schoolBand(cls.classNum);
    for (const subj of cls.subjects) {
      out.push(
        ...makeTopicGroup({
          prefix: `school-c${cls.classNum}`,
          category: 'school',
          levelLabel: `Class ${cls.classNum}`,
          subject: subj.name,
          unit: subj.unit,
          domain: subj.domain,
          gradeBand: band,
          boards: [...SCHOOL_BOARDS],
          topics: subj.topics,
          classNum: cls.classNum,
        }),
      );
    }
  }

  // 2. Intermediate Years 1–2 × Streams MPC, BiPC, MEC, CEC
  for (const stream of INTER_STREAMS) {
    for (const year of [1, 2] as const) {
      const subjects = INTER_STREAM_SUBJECTS[stream][year];
      for (const subj of subjects) {
        out.push(
          ...makeTopicGroup({
            prefix: `inter-${stream.toLowerCase()}-y${year}`,
            category: 'intermediate',
            levelLabel: `Inter ${year === 1 ? '1st' : '2nd'} Year · ${stream}`,
            subject: subj.name,
            unit: subj.unit,
            domain: subj.domain,
            gradeBand: year === 1 ? 5 : 6,
            boards: [...INTER_BOARDS],
            topics: subj.topics,
            interYear: year,
            interStream: stream,
          }),
        );
      }
    }
  }

  // 3. B.Tech Branches × Semesters 1–8
  for (const branch of BTECH_BRANCHES) {
    for (let sem = 1; sem <= 8; sem++) {
      const subjects =
        sem === 1
          ? BTECH_SEM_1
          : sem === 2
            ? BTECH_SEM_2
            : BTECH_BRANCH_SEM[branch]?.[sem] || [];
      for (const subj of subjects) {
        out.push(
          ...makeTopicGroup({
            prefix: `btech-${slugify(branch)}-s${sem}`,
            category: 'btech',
            levelLabel: `B.Tech ${branch} · Sem ${sem}`,
            subject: subj.name,
            unit: subj.unit,
            domain: subj.domain,
            gradeBand: 7,
            boards: [...BTECH_UNIVERSITIES],
            topics: subj.topics,
            btechBranch: branch,
            btechSemester: sem,
          }),
        );
      }
    }
  }

  return out;
}

export const ALL_CURRICULUM_TOPICS: CurriculumTopic[] = buildAllTopics();

export const TOPIC_BY_ID: Record<string, CurriculumTopic> = Object.fromEntries(
  ALL_CURRICULUM_TOPICS.map((t) => [t.id, t]),
);

export function getTopicById(id?: string | null): CurriculumTopic | null {
  if (!id) return null;
  return TOPIC_BY_ID[id] || null;
}

export function getSchoolSubjects(classNum: number): string[] {
  const seen = new Set<string>();
  for (const t of ALL_CURRICULUM_TOPICS) {
    if (t.category === 'school' && t.classNum === classNum) seen.add(t.subject);
  }
  return Array.from(seen);
}

export function getInterSubjects(stream: 'MPC' | 'BiPC' | 'MEC' | 'CEC', year: 1 | 2): string[] {
  const seen = new Set<string>();
  for (const t of ALL_CURRICULUM_TOPICS) {
    if (t.category === 'intermediate' && t.interStream === stream && t.interYear === year) {
      seen.add(t.subject);
    }
  }
  return Array.from(seen);
}

export function getBtechSubjects(branch: string, semester: number): string[] {
  const seen = new Set<string>();
  for (const t of ALL_CURRICULUM_TOPICS) {
    if (t.category === 'btech' && t.btechBranch === branch && t.btechSemester === semester) {
      seen.add(t.subject);
    }
  }
  return Array.from(seen);
}

export interface TopicFilterOptions {
  category?: EducationCategory | 'all';
  classNum?: number;
  interYear?: 1 | 2;
  interStream?: 'MPC' | 'BiPC' | 'MEC' | 'CEC';
  btechBranch?: string;
  btechSemester?: number;
  subject?: string;
  search?: string;
}

export function filterTopics(opts: TopicFilterOptions): CurriculumTopic[] {
  const q = opts.search?.trim().toLowerCase() || '';
  return ALL_CURRICULUM_TOPICS.filter((t) => {
    if (q) {
      const hay = `${t.title} ${t.subject} ${t.unit} ${t.levelLabel} ${t.keywords.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
      // When searching globally inside a category or across all, honor category filter only if explicitly selected
      if (opts.category && opts.category !== 'all' && t.category !== opts.category) return false;
      if (opts.subject && opts.subject !== 'all' && t.subject !== opts.subject) return false;
      return true;
    }

    if (opts.category && opts.category !== 'all' && t.category !== opts.category) return false;
    if (opts.category === 'school' && opts.classNum && t.classNum !== opts.classNum) return false;
    if (opts.category === 'intermediate') {
      if (opts.interStream && t.interStream !== opts.interStream) return false;
      if (opts.interYear && t.interYear !== opts.interYear) return false;
    }
    if (opts.category === 'btech') {
      if (opts.btechBranch && t.btechBranch !== opts.btechBranch) return false;
      if (opts.btechSemester && t.btechSemester !== opts.btechSemester) return false;
    }
    if (opts.subject && opts.subject !== 'all' && t.subject !== opts.subject) return false;
    return true;
  });
}

export function getCurriculumStats() {
  const schoolCount = ALL_CURRICULUM_TOPICS.filter((t) => t.category === 'school').length;
  const interCount = ALL_CURRICULUM_TOPICS.filter((t) => t.category === 'intermediate').length;
  const btechCount = ALL_CURRICULUM_TOPICS.filter((t) => t.category === 'btech').length;
  const subjects = new Set(ALL_CURRICULUM_TOPICS.map((t) => t.subject)).size;
  return {
    totalTopics: ALL_CURRICULUM_TOPICS.length,
    schoolCount,
    interCount,
    btechCount,
    totalSubjects: subjects,
    gamesPerTopic: ALL_GAME_IDS.length,
  };
}

export const DOMAIN_GAME_SUMMARIES: Record<GameId, (topicTitle: string) => string> = {
  'math-master': (title) => `Timed numericals & formula calculations for ${title}`,
  'memory-match': (title) => `Match key terms, formulas & definitions in ${title}`,
  'logic-quest': (title) => `Pattern sequences & reasoning puzzles on ${title}`,
  'word-wizard': (title) => `Unscramble, spell & define core terms of ${title}`,
  'code-breaker': (title) => `Trace logic, spot bugs & order steps for ${title}`,
  'science-explorer': (title) => `Fast concept challenges with explanations on ${title}`,
};
