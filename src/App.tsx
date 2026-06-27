import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  GraduationCap,
  MessageSquare,
  Mic,
  BookOpen,
  PenTool,
  TrendingUp,
  Award,
  Users,
  ShieldCheck,
  Search,
  Plus,
  BookMarked,
  Volume2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
  RefreshCw,
  Sliders,
  ChevronRight,
  Database,
  ArrowRight,
  User,
  Heart,
  Settings,
  Flame,
  Zap,
  Check,
  Languages,
  X,
  FileText,
  PieChart,
  Terminal,
  Grid,
  Gamepad2,
} from 'lucide-react';
import {
  generateStudents,
  generateTeachers,
  generateVocabularyWords,
  INTEGRATED_LESSONS,
  getReadingPassages,
  getWritingTasks,
  getSpeakingTasks,
  PARENT_KIDS,
  GENERAL_BADGES,
  RECENT_SYSTEM_LOGS,
  SUPPORTED_LANGUAGES,
  Teacher
} from './data/mockData';
import {
  StudentProfile,
  Badge,
  Lesson,
  ChatMessage,
  PronunciationScore,
  VocabWord,
  WritingSubmission,
  AIAnalysisOutput,
  GrammarCorrection,
  TeacherStudent,
  ParentKid
} from './types';
import {
  StudentSkillChart,
  StudentStudyTimeChart,
  TeacherClassChart,
  ParentProgressChart,
  AdminRequestsChart,
  GamifiedWeeklyProgressChart
} from './components/DashboardCharts';
import { GamifiedDashboard } from './components/GamifiedDashboard';
import { usePersistentState } from './hooks/usePersistentState';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';

// Play synthesized sound feedback using the Web Audio API (extremely robust and works offline/sandbox)
const playSound = (type: 'correct' | 'wrong' | 'victory' | 'click') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      osc.start();
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); // E5
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime); // A3
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      osc.start();
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.25); // A2
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.stop(ctx.currentTime + 0.25);
    } else if (type === 'victory') {
      osc.type = 'triangle';
      osc.start();
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C major arpeggio
      notes.forEach((freq, idx) => {
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.1 - idx * 0.015, ctx.currentTime + idx * 0.08);
      });
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch (e) {
    // Ignore context blocked or disabled warning
  }
};

const SORTER_POOLS = {
  junior: [
    { word: "cat", category: "noun", explanation: "A 'cat' is a pet animal (noun)." },
    { word: "run", category: "verb", explanation: "'Run' is an action word representing movement (verb)." },
    { word: "happy", category: "adjective", explanation: "'Happy' is a word that describes how someone feels (adjective)." },
    { word: "school", category: "noun", explanation: "'School' is a place where you learn (noun)." },
    { word: "jump", category: "verb", explanation: "'Jump' is an action of leaping into the air (verb)." },
    { word: "bright", category: "adjective", explanation: "'Bright' describes how shiny or light something is (adjective)." },
    { word: "apple", category: "noun", explanation: "An 'apple' is a round fruit (noun)." },
    { word: "sleep", category: "verb", explanation: "'Sleep' is the action of resting at night (verb)." },
    { word: "tiny", category: "adjective", explanation: "'Tiny' describes something very small (adjective)." },
    { word: "sing", category: "verb", explanation: "'Sing' is the action of making music with your voice (verb)." }
  ],
  middle: [
    { word: "beautifully", category: "adverb", explanation: "Ends in '-ly' and describes how an action is performed (adverb)." },
    { word: "during", category: "preposition", explanation: "'During' shows the time relation of an event (preposition)." },
    { word: "ourselves", category: "pronoun", explanation: "A reflexive pronoun referring back to a plural subject." },
    { word: "ancient", category: "adjective", explanation: "An adjective that describes how old a noun is." },
    { word: "underneath", category: "preposition", explanation: "Shows the spatial location relative to an object (preposition)." },
    { word: "extremely", category: "adverb", explanation: "An adverb of degree describing an adjective or adverb." },
    { word: "negotiation", category: "noun", explanation: "An abstract concept (thing) describing a discussion." },
    { word: "pronounce", category: "verb", explanation: "An action word meaning to produce sounds." },
    { word: "them", category: "pronoun", explanation: "An objective personal pronoun." },
    { word: "against", category: "preposition", explanation: "A preposition showing position or opposition." }
  ],
  senior: [
    { word: "nevertheless", category: "conjunction", explanation: "A conjunctive adverb used to connect contrasting ideas." },
    { word: "although", category: "conjunction", explanation: "A subordinating conjunction introducing a concession clause." },
    { word: "exhilarated", category: "adjective", explanation: "A participial adjective describing an intense emotional state." },
    { word: "unpredictably", category: "adverb", explanation: "An adverb describing the manner of an action." },
    { word: "whoever", category: "pronoun", explanation: "A relative or compound pronoun referring to persons." },
    { word: "beneath", category: "preposition", explanation: "A preposition denoting spatial placement." },
    { word: "substantiate", category: "verb", explanation: "A sophisticated verb meaning to provide evidence." },
    { word: "biodiversity", category: "noun", explanation: "An abstract scientific noun representing variety of life." },
    { word: "whereas", category: "conjunction", explanation: "A subordinating conjunction comparing or contrasting items." },
    { word: "upon", category: "preposition", explanation: "A preposition equivalent to 'on'." }
  ]
};

const DETECTIVE_POOLS = {
  junior: [
    {
      sentence: "The quick brown fox jumps over the lazy dog.",
      targetPOS: "adjective",
      targets: ["quick", "brown", "lazy"],
      prompt: "Find all 3 ADJECTIVES describing the animals.",
      explanation: "Adjectives describe nouns! 'Quick', 'brown', and 'lazy' describe the fox and the dog."
    },
    {
      sentence: "We eat sweet apples and ripe bananas.",
      targetPOS: "noun",
      targets: ["apples", "bananas"],
      prompt: "Find all 2 NOUNS representing foods.",
      explanation: "Nouns are naming words! 'Apples' and 'bananas' name specific fruits."
    },
    {
      sentence: "The children play happily outside.",
      targetPOS: "verb",
      targets: ["play"],
      prompt: "Find the 1 ACTION VERB in the sentence.",
      explanation: "Verbs describe actions! 'Play' represents what the children are doing."
    }
  ],
  middle: [
    {
      sentence: "The elegant swans swam gracefully across the deep lake.",
      targetPOS: "adverb",
      targets: ["gracefully"],
      prompt: "Find the ADVERB describing how the swans swam.",
      explanation: "Adverbs modify verbs! 'Gracefully' tells us HOW they swam."
    },
    {
      sentence: "She placed her keys inside the leather bag and walked upstairs.",
      targetPOS: "preposition",
      targets: ["inside"],
      prompt: "Find the PREPOSITION showing location.",
      explanation: "Prepositions show relationship! 'Inside' shows where the keys are relative to the bag."
    },
    {
      sentence: "Successful students prepare consistently for exams.",
      targetPOS: "adjective",
      targets: ["Successful"],
      prompt: "Find the ADJECTIVE describing the students.",
      explanation: "Adjectives describe nouns. 'Successful' describes what kind of students they are."
    }
  ],
  senior: [
    {
      sentence: "Although the weather was harsh, they bravely conquered the steep summit.",
      targetPOS: "conjunction",
      targets: ["Although"],
      prompt: "Find the SUBORDINATING CONJUNCTION.",
      explanation: "'Although' is a subordinating conjunction used to connect the contrasting clauses."
    },
    {
      sentence: "A remarkably clever scientist solved the enigmatic puzzle immediately.",
      targetPOS: "adverb",
      targets: ["remarkably", "immediately"],
      prompt: "Find the 2 ADVERBS.",
      explanation: "'Remarkably' modifies the adjective 'clever', and 'immediately' modifies the verb 'solved'."
    },
    {
      sentence: "The historic decision, which surprised the citizens, was announced yesterday.",
      targetPOS: "pronoun",
      targets: ["which"],
      prompt: "Find the RELATIVE PRONOUN.",
      explanation: "'Which' is a relative pronoun initiating a non-defining relative clause."
    }
  ]
};

const MADLIBS_POOLS = {
  junior: [
    {
      title: "🐣 Playground Expedition",
      prompts: ["noun", "verb", "adjective"],
      story: "Today at school, I saw a giant [noun] sliding down the slide. It was extremely [adjective] to watch! I decided to [verb] all the way home because I was so excited."
    }
  ],
  middle: [
    {
      title: "Space Academy Mission",
      prompts: ["noun", "adjective", "adverb", "verb"],
      story: "Captain Aarav stepped onto the rocket ship holding a high-tech [noun]. The control panel glowed with a [adjective] light. Aarav [verb] pushed the launch lever and flew [adverb] toward Mars!"
    }
  ],
  senior: [
    {
      title: "⚔️ Castle of Grammatica",
      prompts: ["noun", "verb", "adjective", "conjunction", "preposition"],
      story: "The heroic knight defended the ancient [noun] of grammar. He had to [verb] a fire-breathing dragon [preposition] the dark bridge, [conjunction] his magic shield was shattered. It was an incredibly [adjective] victory for the kingdom!"
    }
  ]
};

// Helper to map weaknesses to learning categories
const getWeakestSkillConfig = (weaknesses: string[]): { category: string; focusArea: string } => {
  if (!weaknesses || weaknesses.length === 0) {
    return { category: 'grammar', focusArea: 'Grammar and sentence patterns' };
  }
  // Pick a random weakness
  const randomWeakness = weaknesses[Math.floor(Math.random() * weaknesses.length)];
  let category = 'grammar';
  const lower = randomWeakness.toLowerCase();
  if (lower.includes('pronun') || lower.includes('phoneme') || lower.includes('accent') || lower.includes('sound') || lower.includes('stress') || lower.includes('speaking') || lower.includes('voice') || lower.includes('conversation') || lower.includes('hesitation')) {
    category = 'speaking';
  } else if (lower.includes('vocab') || lower.includes('idiom') || lower.includes('phrasal') || lower.includes('word') || lower.includes('meaning')) {
    category = 'vocabulary';
  } else if (lower.includes('writ') || lower.includes('essay') || lower.includes('connector') || lower.includes('email') || lower.includes('spell') || lower.includes('formal transition')) {
    category = 'writing';
  } else if (lower.includes('read') || lower.includes('comprehend') || lower.includes('passage')) {
    category = 'reading';
  }
  return { category, focusArea: randomWeakness };
};

// Premium responsive visual design themes
const THEMES = {
  tokyo: {
    id: 'tokyo' as const,
    name: 'Ocean Breeze',
    emoji: '🌊',
    description: 'Calming ocean-inspired theme with soothing blues and mint greens',
    body: 'bg-slate-950 text-slate-100 selection:bg-teal-400',
    header: 'bg-slate-900/95 border-sky-950 text-slate-100',
    headerLogo: 'bg-sky-400 text-slate-950 shadow-md shadow-sky-400/25',
    badge: 'bg-sky-950 text-sky-300 border-sky-900/60',
    card: 'bg-slate-900/70 border-sky-950/60 shadow-sm',
    cardSub: 'bg-slate-950/50 border-slate-900',
    textMuted: 'text-slate-400',
    accentText: 'text-sky-400 font-sans tracking-wide',
    accentBg: 'bg-sky-500 text-slate-950 hover:bg-sky-400 font-bold',
    accentBorder: 'border-sky-500/30',
    secondaryBtn: 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-800',
    pill: 'bg-teal-950/40 text-teal-300 border-teal-900/40',
    iconColor: 'bg-sky-500/10 text-sky-400',
    chartGrid: '#1e293b',
    chartTooltip: { bg: '#0f172a', border: '#38bdf8', text: '#f8fafc' },
    chartAccent: '#38bdf8', // soft sky blue
    chartSecondary: '#2dd4bf' // soothing mint/teal
  },
  scientist: {
    id: 'scientist' as const,
    name: 'Young Scientist',
    emoji: '🔬',
    description: 'Vibrant scientific green-to-blue gradient of young explorers',
    body: 'bg-gradient-to-r from-green-500 via-teal-500 to-blue-500 bg-fixed text-white selection:bg-white/30',
    header: 'bg-gradient-to-r from-green-600/90 to-blue-600/90 border-white/20 text-white',
    headerLogo: 'bg-white text-green-600 shadow-md shadow-green-900/20',
    badge: 'bg-white/20 text-white border-white/30',
    card: 'bg-white/15 border-white/25 shadow-sm backdrop-blur-md',
    cardSub: 'bg-white/10 border-white/20',
    textMuted: 'text-white/80',
    accentText: 'text-white font-bold tracking-wide',
    accentBg: 'bg-white text-green-600 hover:bg-green-50 font-bold',
    accentBorder: 'border-white/30',
    secondaryBtn: 'bg-white/15 hover:bg-white/25 text-white border-white/25',
    pill: 'bg-white/15 text-white border-white/25',
    iconColor: 'bg-white/20 text-white',
    chartGrid: 'rgba(255,255,255,0.2)',
    chartTooltip: { bg: '#ffffff', border: '#22c55e', text: '#0f172a' },
    chartAccent: '#ffffff', // white lines pop on the gradient
    chartSecondary: '#fde68a' // soft amber for contrast
  }
};

// Student learning workspace tabs (rendered in the header when a student is logged in)
const STUDENT_TABS = [
  { id: 'dashboard', label: 'Dashboard & Stats', icon: TrendingUp },
  { id: 'lessons', label: 'AI Lessons', icon: BookOpen },
  { id: 'conversation', label: 'Conversation Coach', icon: MessageSquare },
  { id: 'pronunciation', label: 'Pronunciation Lab', icon: Mic },
  { id: 'grammar', label: 'Grammar Coach', icon: PenTool },
  { id: 'vocab', label: 'Vocabulary Vault', icon: BookMarked },
  { id: 'reading', label: 'Reading & Writing', icon: FileText },
  { id: 'games', label: 'Grammar Games', icon: Gamepad2 },
  { id: 'specs', label: 'Specs', icon: Terminal }
] as const;

export default function App() {
  // Global States
  const [currentRole, setCurrentRole] = useState<'student' | 'teacher' | 'parent' | 'admin' | 'architecture'>('student');
  const [themeMode, setThemeMode] = useState<keyof typeof THEMES>('scientist');
  // Collapse the header's secondary context strip once the user scrolls
  const [headerCompact, setHeaderCompact] = useState(false);
  const [selectedStudentTab, setSelectedStudentTab] = useState<'dashboard' | 'lessons' | 'conversation' | 'pronunciation' | 'grammar' | 'vocab' | 'reading' | 'games' | 'specs'>('dashboard');
  const currentTheme = THEMES[themeMode] || THEMES.tokyo;
  
  // Student Context & Profile State
  const [studentProfile, setStudentProfile] = usePersistentState<StudentProfile>('studentProfile', {
    name: "Aarav Sharma",
    age: 12,
    grade: "Grade 7",
    country: "India",
    nativeLanguage: "Hindi",
    timeZone: "IST (UTC+5:30)",
    currentLevel: "Intermediate",
    goals: ["Spoken English", "Pronunciation", "School Curriculum"],
    dailyStudyGoal: 20,
    weeklyStudyGoal: 2.5,
    preferredStyle: "interactive",
    preferredTime: "evening",
    xp: 2450,
    level: 12,
    streak: 8,
    badges: [
      GENERAL_BADGES[0],
      GENERAL_BADGES[1],
      GENERAL_BADGES[2]
    ]
  });

  // Gamified Parts of Speech states (Adapts based on studentProfile.age and grade)
  const getAutoDifficulty = (age: number) => {
    if (age < 10) return 'junior';
    if (age <= 14) return 'middle';
    return 'senior';
  };
  const [gameDifficulty, setGameDifficulty] = useState<'junior' | 'middle' | 'senior'>(getAutoDifficulty(studentProfile.age));
  const [selectedGame, setSelectedGame] = useState<'sorter' | 'detective' | 'madlibs'>('sorter');

  // Word Sorter state
  const [sorterIndex, setSorterIndex] = useState(0);
  const [sorterScore, setSorterScore] = useState(0);
  const [sorterLives, setSorterLives] = useState(3);
  const [sorterFeedback, setSorterFeedback] = useState<{ text: string; correct: boolean } | null>(null);
  const [sorterStreak, setSorterStreak] = useState(0);
  const [sorterComplete, setSorterComplete] = useState(false);

  // Sentence Detective state
  const [detectiveIndex, setDetectiveIndex] = useState(0);
  const [detectiveSelected, setDetectiveSelected] = useState<string[]>([]);
  const [detectiveScore, setDetectiveScore] = useState(0);
  const [detectiveLives, setDetectiveLives] = useState(3);
  const [detectiveFeedback, setDetectiveFeedback] = useState<{ text: string; correct: boolean } | null>(null);
  const [detectiveComplete, setDetectiveComplete] = useState(false);

  // Mad Libs state
  const [madlibsAnswers, setMadlibsAnswers] = useState<Record<string, string>>({});
  const [madlibsSubmitted, setMadlibsSubmitted] = useState(false);
  const [madlibsSelectedStory, setMadlibsSelectedStory] = useState(0);

  // Onboarding workflow state
  const [isOnboarded, setIsOnboarded] = usePersistentState<boolean>('isOnboarded', true);
  const [onboardingForm, setOnboardingForm] = useState({
    name: "Aarav Sharma",
    age: 12,
    grade: "Grade 7",
    country: "India",
    nativeLanguage: "Hindi",
    timeZone: "IST (UTC+5:30)",
    currentLevel: "Intermediate" as any,
    goals: ["Spoken English", "Vocabulary"],
    goalsCustom: "",
    dailyStudyGoal: 20,
    weeklyStudyGoal: 2.5,
    preferredStyle: "interactive" as any,
    preferredTime: "evening" as any
  });
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [onboardingAnalysis, setOnboardingAnalysis] = usePersistentState<AIAnalysisOutput | null>('onboardingAnalysis', {
    learnerProfile: "EnglishAI diagnostic indicates Aarav exhibits an active, feedback-driven learning posture. Given Hindi as his native language, he may experience minor phonological transfers, particularly involving dental consonants (like thin vs tin) and vowel length duration. His study schedule supports robust English immersion.",
    strengths: [
      "Consistent 20-minute daily practice block.",
      "High intrinsic auditory retention suited for accent mimicry.",
      "Receptive spelling skills."
    ],
    weaknesses: [
      "Slight hesitation when formulating indirect questions in conversation.",
      "Phoneme stress inconsistencies on multi-syllable nouns.",
      "Limited usage of formal transition connectors (nevertheless, furthermore)."
    ],
    roadmap: [
      "Mastery of Present Perfect vs Past Simple",
      "Dynamic Voice Scenarios: Cafe & Travel Talks",
      "Sound Lab: Consonant Blends & Multi-syllable Stress",
      "B1 Fluency Capstone: Impromptu Storytelling"
    ],
    cefrMapping: "B1 - Threshold Level"
  });

  // Chat Engine States
  const [chatMessages, setChatMessages] = usePersistentState<ChatMessage[]>('chatMessages', [
    {
      id: "init_1",
      sender: "ai",
      text: "Hello! I am your AI Conversation Coach. Today we are doing an Airport Check-in scenario. How can I help you today?",
      timestamp: new Date(Date.now() - 300000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [activeScenario, setActiveScenario] = useState("Airport Check-In and Custom clearance");
  const [recording, setRecording] = useState(false);
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const [ttsSpeechEnabled, setTtsSpeechEnabled] = useState(true);

  // Pronunciation Evaluation State
  const [targetPronounceText, setTargetPronounceText] = useState("I have only one piece of carry-on luggage.");
  const [customSpeakInput, setCustomSpeakInput] = useState("");
  const [pronounceResult, setPronounceResult] = useState<PronunciationScore | null>({
    pronunciation: 88,
    fluency: 92,
    confidence: 85,
    intonation: 80,
    stress: 86,
    speed: 125,
    words: [
      { word: "I", score: 95 },
      { word: "have", score: 90 },
      { word: "only", score: 81 },
      { word: "one", score: 94 },
      { word: "piece", score: 88 },
      { word: "of", score: 95 },
      { word: "carry-on", score: 72 },
      { word: "luggage.", score: 92 }
    ],
    improvementTip: "Exemplary performance! Pay closer attention to spelling-sound correlation on the hyphenated word 'carry-on'. Focus on holding the vowels short."
  });
  const [pronounceLoading, setPronounceLoading] = useState(false);

  // Grammar Coach States
  const [grammarInput, setGrammarInput] = useState("I don't has any money with me because I am agree that Cash is more bad than cards.");
  const [grammarResult, setGrammarResult] = useState<GrammarCorrection | null>({
    original: "I don't has any money with me because I am agree that Cash is more bad than cards.",
    corrected: "I don't have any money with me because I agree that cash is worse than cards.",
    errorCategory: "Subject-Verb Agreement & Adjective Comparatives",
    explanation: "Detected multiple structural errors: (1) 'don't has' should be 'don't have' since 'I' takes plural verb forms in present tense. (2) 'I am agree' is wrong because 'agree' is already a verb; do not pre-modify with 'am'. (3) 'more bad' is an incorrect comparative form; use the irregular adjective comparative 'worse'.",
    ruleExplained: "Subject-Verb Agreement: In English, 'I', 'we', 'you', and 'they' require 'have'. Comparatives: Irregular adjectives like 'bad' become 'worse', and 'good' becomes 'better'. Never use 'more worse' or 'more bad'.",
    practiceExercise: {
      prompt: "Identify the grammatically perfect statement below:",
      choices: [
        "This network option is more bad than yesterday.",
        "This network option is worse than yesterday.",
        "This network option am worse yesterday."
      ],
      answer: "This network option is worse than yesterday."
    }
  });
  const [grammarLoading, setGrammarLoading] = useState(false);
  const [grammarQuizAnswer, setGrammarQuizAnswer] = useState<string | null>(null);
  const [grammarQuizSuccess, setGrammarQuizSuccess] = useState<boolean | null>(null);

  // Vocabulary Agent States
  const [vocabSearch, setVocabSearch] = useState("");
  const [vocabGlossary, setVocabGlossary] = useState<VocabWord[]>([]);
  const [selectedVocab, setSelectedVocab] = useState<VocabWord | null>(null);
  const [spacedRepetitionList, setSpacedRepetitionList] = usePersistentState<VocabWord[]>('spacedRepetitionList', []);
  const [showVocabTranslation, setShowVocabTranslation] = useState(true);

  // Reading Module States
  const [readingPassages, setReadingPassages] = useState<any[]>([]);
  const [selectedReadingPassage, setSelectedReadingPassage] = useState<any>(null);
  const [readTimerActive, setReadTimerActive] = useState(false);
  const [readSeconds, setReadSeconds] = useState(0);
  const [readAnswers, setReadAnswers] = useState<Record<string, string>>({});
  const [readingReport, setReadingReport] = useState<any>(null);

  // Writing Tutor States
  const [writingTasks, setWritingTasks] = useState<any[]>([]);
  const [selectedWritingTask, setSelectedWritingTask] = useState<any>(null);
  const [writingInput, setWritingInput] = useState("");
  const [writingLoading, setWritingLoading] = useState(false);
  const [writingSubmissionScore, setWritingSubmissionScore] = useState<WritingSubmission | null>(null);

  // AI Dynamic Custom Lesson Generator
  const [lessonGeneratorForm, setLessonGeneratorForm] = useState({
    category: 'grammar' as any,
    difficulty: 'Intermediate' as any,
    focusArea: 'Conditional sentences if-clauses'
  });
  const [generatedLesson, setGeneratedLesson] = useState<Lesson | null>(null);
  const [lessonGenerating, setLessonGenerating] = useState(false);
  const [activeLessons, setActiveLessons] = usePersistentState<Lesson[]>('activeLessons', INTEGRATED_LESSONS);
  const [activeLessonToStudy, setActiveLessonToStudy] = useState<Lesson | null>(INTEGRATED_LESSONS[0]);
  const [studyAnswers, setStudyAnswers] = useState<Record<string, string>>({});
  const [studyFeedback, setStudyFeedback] = useState<string | null>(null);
  const [studyScore, setStudyScore] = useState<{ correct: number; total: number } | null>(null);

  // Teacher Dashboard States
  const [teachersList, setTeachersList] = useState<Teacher[]>([]);
  const [studentsList, setStudentsList] = useState<TeacherStudent[]>([]);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherSelectedStudent, setTeacherSelectedStudent] = useState<TeacherStudent | null>(null);
  const [assignedLessonsCount, setAssignedLessonsCount] = useState<Record<string, string[]>>({});
  const [pendingReviewCount, setPendingReviewCount] = useState(3);

  // Parent Dashboard States
  const [parentActiveKid, setParentActiveKid] = useState<ParentKid>(PARENT_KIDS[0]);
  const [parentReportAlert, setParentReportAlert] = useState(true);

  // Admin Dashboard States
  const [adminStats, setAdminStats] = useState({
    totalUsers: 1450,
    activeLessons: 200,
    aiRequestsToday: 1845,
    platformUptime: "99.98%"
  });
  const [selectedSystemUser, setSelectedSystemUser] = useState<any>(null);
  const [aiHyperparameters, setAiHyperparameters] = useState({
    model: "gemini-3.5-flash",
    temperature: 0.7,
    maxOutputTokens: 2048,
    interruptionSensitivity: "High",
    nativeGuidanceIntensity: "Medium"
  });

  // Global Search State
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");

  // AI service status: surfaces when responses are mock data or when a call fails.
  const [aiOnMockData, setAiOnMockData] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Live speech recognition (Web Speech API) with graceful fallback when unsupported.
  const speech = useSpeechRecognition();

  // POST JSON to an /api/ai/* endpoint, throwing on HTTP errors and flagging
  // when the server fell back to mock data (`_isMock`).
  const postAI = async <T,>(url: string, body: unknown): Promise<T> => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`AI request failed (${response.status} ${response.statusText})`);
    }
    const data = await response.json();
    setAiOnMockData(Boolean(data && data._isMock));
    setAiError(null);
    return data as T;
  };

  // Human-friendly message for a failed AI call.
  const reportAiError = (err: unknown, context: string) => {
    console.error(`${context}:`, err);
    setAiError(`${context}. Please check your connection and try again.`);
  };

  // Speech & Waveform simulator
  useEffect(() => {
    let intervalId: any;
    if (recording) {
      intervalId = setInterval(() => {
        const dummyWave = Array.from({ length: 15 }, () => Math.floor(Math.random() * 80) + 15);
        setWaveformData(dummyWave);
      }, 120);
    } else {
      setWaveformData([]);
    }
    return () => clearInterval(intervalId);
  }, [recording]);

  // Collapse header secondary strip after a small scroll threshold
  useEffect(() => {
    const onScroll = () => setHeaderCompact(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Loading Initial Datasets on mount
  useEffect(() => {
    setStudentsList(generateStudents());
    setTeachersList(generateTeachers());
    const vocab = generateVocabularyWords();
    setVocabGlossary(vocab);
    // Seed 5 default spaced repetition tags only when nothing was restored from storage.
    setSpacedRepetitionList(prev => (prev.length > 0 ? prev : vocab.slice(0, 5)));
    // Select first vocab word
    setSelectedVocab(vocab[0]);
    setReadingPassages(getReadingPassages());
    setWritingTasks(getWritingTasks());
  }, []);

  // Reading Module Timer
  useEffect(() => {
    let interval: any;
    if (readTimerActive) {
      interval = setInterval(() => {
        setReadSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [readTimerActive]);

  // Onboarding Assessment Submit
  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardingLoading(true);
    try {
      const data = await postAI<AIAnalysisOutput>('/api/ai/onboarding', onboardingForm);
      setOnboardingAnalysis(data);
      setStudentProfile(prev => ({
        ...prev,
        ...onboardingForm,
        currentLevel: onboardingForm.currentLevel
      }));
      setIsOnboarded(true);
    } catch (err) {
      reportAiError(err, "Onboarding analysis failed");
    } finally {
      setOnboardingLoading(false);
    }
  };

  // Submit chat text
  const handleChatSend = async (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setChatInput("");
    setChatLoading(true);

    try {
      const data = await postAI<{ replyText: string; corrections?: GrammarCorrection[] }>('/api/ai/chat', {
        messages: updatedMessages,
        scenario: activeScenario,
        level: studentProfile.currentLevel,
        nativeLanguage: studentProfile.nativeLanguage
      });

      let textReply = data.replyText;
      let correctedArray = data.corrections || [];

      const aiMsg: ChatMessage = {
        id: "ai_" + Math.random().toString(36).substr(2, 9),
        sender: "ai",
        text: textReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        corrections: correctedArray
      };

      setChatMessages(prev => [...prev, aiMsg]);

      // If user corrected grammar was received, make an XP highlight
      if (correctedArray.length > 0) {
        awardXP(15, "Grammar checked while chatting");
      } else {
        awardXP(10, "English roleplay reply completed");
      }

    } catch (err) {
      reportAiError(err, "Chat tutor is unavailable");
    } finally {
      setChatLoading(false);
    }
  };

  // Text-to-speech playback, guarded by feature detection.
  const triggerVoiceSpeak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && ttsSpeechEnabled) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = studentProfile.currentLevel === "Beginner" ? 0.8 : 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Start/stop real microphone capture for the chat coach. Falls back to a
  // notice when the browser has no Web Speech API; users can still type.
  const handleSpeechToChat = () => {
    if (!speech.supported) {
      setAiError("Voice input isn't supported in this browser. Please type your reply instead.");
      return;
    }
    if (recording || speech.listening) {
      // User tapped to stop: send whatever was transcribed.
      speech.stop();
      setRecording(false);
      const finalText = speech.transcript.trim();
      if (finalText) {
        handleChatSend(finalText);
      }
      return;
    }
    setRecording(true);
    speech.start('en-US');
  };

  // When a chat recognition session ends on its own, send the transcript.
  useEffect(() => {
    if (recording && !speech.listening) {
      setRecording(false);
      const finalText = speech.transcript.trim();
      if (finalText) {
        handleChatSend(finalText);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speech.listening]);

  // Pronunciation lab: mirror the live transcript into the practice input,
  // except while the chat coach is actively recording.
  useEffect(() => {
    if (!recording && speech.transcript) {
      setCustomSpeakInput(speech.transcript);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speech.transcript]);

  // Start/stop microphone capture in the pronunciation lab.
  const handleSpeechToPronounce = () => {
    if (!speech.supported) {
      setAiError("Voice input isn't supported in this browser. Please type your attempt instead.");
      return;
    }
    if (speech.listening) {
      speech.stop();
    } else {
      setCustomSpeakInput("");
      speech.start('en-US');
    }
  };

  // Pronunciation analyzer
  const handlePronounceCheck = async () => {
    setPronounceLoading(true);
    try {
      const spokenText = customSpeakInput || speech.transcript || targetPronounceText;
      const data = await postAI<PronunciationScore>('/api/ai/pronunciation', {
        targetText: targetPronounceText,
        speechTranscription: spokenText
      });
      setPronounceResult(data);
      awardXP(30, "Pronunciation coach evaluation completed");
    } catch (err) {
      reportAiError(err, "Pronunciation analysis failed");
    } finally {
      setPronounceLoading(false);
    }
  };

  // Grammar evaluator
  const handleGrammarEvaluate = async () => {
    setGrammarLoading(true);
    setGrammarQuizAnswer(null);
    setGrammarQuizSuccess(null);
    try {
      const data = await postAI<GrammarCorrection>('/api/ai/grammar', {
        text: grammarInput,
        category: "General Grammar Rules"
      });
      setGrammarResult(data);
      awardXP(25, "Grammar Coach sentence evaluation");
    } catch (err) {
      reportAiError(err, "Grammar check failed");
    } finally {
      setGrammarLoading(false);
    }
  };

  // Writing evaluator
  const handleWritingEvaluate = async () => {
    if (!writingInput.trim() || !selectedWritingTask) return;
    setWritingLoading(true);
    try {
      const data = await postAI<WritingSubmission>('/api/ai/writing', {
        title: selectedWritingTask.title,
        text: writingInput,
        type: selectedWritingTask.category.toLowerCase()
      });
      setWritingSubmissionScore(data);
      awardXP(75, "Essay / Writing assessment task completed");
    } catch (err) {
      reportAiError(err, "Writing evaluation failed");
    } finally {
      setWritingLoading(false);
    }
  };

  // Custom AI Lesson generator
  const handleGenerateOnDemandLesson = async () => {
    setLessonGenerating(true);
    try {
      const data = await postAI<Lesson>('/api/ai/lessons/generate', lessonGeneratorForm);
      setGeneratedLesson(data);

      // Prepend to active study lessons
      setActiveLessons(prev => [data, ...prev]);
      setActiveLessonToStudy(data);
      // Reset quiz solutions
      setStudyAnswers({});
      setStudyFeedback(null);
      setStudyScore(null);
      awardXP(50, "Dynamic lesson generation requested");
    } catch (err) {
      reportAiError(err, "Lesson generation failed");
    } finally {
      setLessonGenerating(false);
    }
  };

  // Quick Study Lesson Generator based on weakest skill
  const handleQuickStudy = async () => {
    if (!onboardingAnalysis || !onboardingAnalysis.weaknesses || onboardingAnalysis.weaknesses.length === 0) {
      return;
    }
    setLessonGenerating(true);
    try {
      const config = getWeakestSkillConfig(onboardingAnalysis.weaknesses);
      const payload = {
        category: config.category,
        difficulty: studentProfile.currentLevel || 'Intermediate',
        focusArea: config.focusArea
      };

      const data = await postAI<Lesson>('/api/ai/lessons/generate', payload);
      setGeneratedLesson(data);

      // Prepend to active study lessons
      setActiveLessons(prev => [data, ...prev]);
      setActiveLessonToStudy(data);

      // Reset quiz solutions
      setStudyAnswers({});
      setStudyFeedback(null);
      setStudyScore(null);

      // Switch to active lesson workspace tab
      setSelectedStudentTab('lessons');
      awardXP(60, `Quick Study Lesson: ${config.focusArea}`);
    } catch (err) {
      reportAiError(err, "Quick study lesson failed");
    } finally {
      setLessonGenerating(false);
    }
  };

  // Word Sorter game actions
  const handleSorterChoice = (chosenCategory: string) => {
    if (sorterComplete || sorterLives <= 0) return;
    
    const pool = SORTER_POOLS[gameDifficulty];
    const currentItem = pool[sorterIndex];
    const isCorrect = currentItem.category === chosenCategory;

    if (isCorrect) {
      playSound('correct');
      setSorterScore(prev => prev + 10);
      setSorterStreak(prev => prev + 1);
      setSorterFeedback({
        correct: true,
        text: `Correct! ${currentItem.explanation}`
      });
      awardXP(10, `Parts of Speech Game: Sorted '${currentItem.word}' correctly`);
    } else {
      playSound('wrong');
      setSorterLives(prev => {
        const nextLives = prev - 1;
        if (nextLives <= 0) {
          setSorterComplete(true);
        }
        return nextLives;
      });
      setSorterStreak(0);
      setSorterFeedback({
        correct: false,
        text: `Oops! '${currentItem.word}' is a ${currentItem.category.toUpperCase()}. ${currentItem.explanation}`
      });
    }
  };

  const handleNextSorter = () => {
    playSound('click');
    setSorterFeedback(null);
    const pool = SORTER_POOLS[gameDifficulty];
    if (sorterIndex + 1 < pool.length) {
      setSorterIndex(prev => prev + 1);
    } else {
      setSorterComplete(true);
      playSound('victory');
      if (sorterLives > 0) {
        awardXP(50, `POS Game Word Sorter Completed (Score: ${sorterScore})`);
      }
    }
  };

  const handleResetSorter = () => {
    playSound('click');
    setSorterIndex(0);
    setSorterScore(0);
    setSorterLives(3);
    setSorterFeedback(null);
    setSorterStreak(0);
    setSorterComplete(false);
  };

  // Sentence Detective game actions
  const handleDetectiveWordClick = (word: string) => {
    if (detectiveComplete || detectiveLives <= 0) return;
    
    // Clean word from punctuation
    const clean = word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
    
    const pool = DETECTIVE_POOLS[gameDifficulty];
    const currentItem = pool[detectiveIndex];
    
    const cleanTargets = currentItem.targets.map(t => t.toLowerCase());
    const isCorrectTarget = cleanTargets.includes(clean);

    if (isCorrectTarget) {
      if (detectiveSelected.includes(clean)) return; // already selected
      
      const newSelected = [...detectiveSelected, clean];
      setDetectiveSelected(newSelected);
      setDetectiveScore(prev => prev + 15);
      awardXP(15, `POS Sentence Detective: Found '${word}'`);

      if (newSelected.length === currentItem.targets.length) {
        playSound('correct');
        setDetectiveFeedback({
          correct: true,
          text: `Fantastic! You found all the targets: ${currentItem.targets.join(', ')}. ${currentItem.explanation}`
        });
      } else {
        playSound('click');
      }
    } else {
      playSound('wrong');
      setDetectiveLives(prev => {
        const nextLives = prev - 1;
        if (nextLives <= 0) {
          setDetectiveComplete(true);
        }
        return nextLives;
      });
      setDetectiveFeedback({
        correct: false,
        text: `No, '${word}' is not a ${currentItem.targetPOS.toUpperCase()} in this context. Keep looking!`
      });
    }
  };

  const handleNextDetective = () => {
    playSound('click');
    setDetectiveFeedback(null);
    setDetectiveSelected([]);
    const pool = DETECTIVE_POOLS[gameDifficulty];
    if (detectiveIndex + 1 < pool.length) {
      setDetectiveIndex(prev => prev + 1);
    } else {
      setDetectiveComplete(true);
      playSound('victory');
      if (detectiveLives > 0) {
        awardXP(50, `POS Sentence Detective Completed (Score: ${detectiveScore})`);
      }
    }
  };

  const handleResetDetective = () => {
    playSound('click');
    setDetectiveIndex(0);
    setDetectiveSelected([]);
    setDetectiveScore(0);
    setDetectiveLives(3);
    setDetectiveFeedback(null);
    setDetectiveComplete(false);
  };

  // Mad Libs game actions
  const handleMadlibsChange = (prompt: string, val: string) => {
    setMadlibsAnswers(prev => ({
      ...prev,
      [prompt]: val
    }));
  };

  const handleMadlibsSubmit = () => {
    playSound('victory');
    setMadlibsSubmitted(true);
    awardXP(40, `Mad Libs Story Completed!`);
  };

  const handleResetMadlibs = () => {
    playSound('click');
    setMadlibsAnswers({});
    setMadlibsSubmitted(false);
  };

  const renderMadlibsStory = () => {
    const storyObj = MADLIBS_POOLS[gameDifficulty]?.[madlibsSelectedStory] || MADLIBS_POOLS[gameDifficulty]?.[0];
    if (!storyObj) return "";
    let fullText = storyObj.story;
    storyObj.prompts.forEach(p => {
      const val = madlibsAnswers[p] || `___(${p.toUpperCase()})___`;
      fullText = fullText.replace(`[${p}]`, `##SPLIT##${val}##SPLIT##`);
    });
    
    const segments = fullText.split('##SPLIT##');
    return (
      <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
        {segments.map((seg, idx) => {
          const isAnswer = idx % 2 === 1;
          return isAnswer ? (
            <span key={idx} className="px-1.5 py-0.5 mx-1 font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30 rounded inline-block animate-pulse">
              {seg}
            </span>
          ) : (
            seg
          );
        })}
      </p>
    );
  };

  // Award XP utility
  const awardXP = (amount: number, reason: string) => {
    setStudentProfile(prev => {
      const nextXp = prev.xp + amount;
      const nextLvl = Math.floor(nextXp / 500) + 1;
      const streakIncrease = prev.streak + (prev.streak % 8 === 0 ? 1 : 0);

      // Trigger potential award badges
      let currentBadges = [...prev.badges];
      if (nextLvl >= 13 && !currentBadges.some(b => b.id === "b_streak_7")) {
        currentBadges.push(GENERAL_BADGES[0]);
      }

      return {
        ...prev,
        xp: nextXp,
        level: nextLvl,
        badges: currentBadges
      };
    });
  };

  // Evaluate interactive lesson quiz
  const handleEvaluateLessonQuiz = () => {
    if (!activeLessonToStudy) return;
    const exercises = activeLessonToStudy.content.exercises;
    let correctSum = 0;
    exercises.forEach(ex => {
      if (studyAnswers[ex.id]?.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase()) {
        correctSum += 1;
      }
    });

    setStudyScore({ correct: correctSum, total: exercises.length });
    if (correctSum === exercises.length) {
      setStudyFeedback("Flawless! You answered all comprehension checks with absolute precision. Gold star level!");
      awardXP(40, "Interactive lesson completed");
    } else {
      setStudyFeedback(`You answered ${correctSum}/${exercises.length} correctly. Review the grammar rules or hints and try again!`);
      awardXP(15, "Completed practice exercises");
    }
  };

  // Evaluate reading quiz
  const handleEvaluateReading = () => {
    if (!selectedReadingPassage) return;
    const speedWPM = Math.round((selectedReadingPassage.wordCount / Math.max(15, readSeconds)) * 60);

    // simple grading
    setReadingReport({
      speedWPM,
      accuracy: 100,
      comprehension: 100,
      timeSpent: readSeconds
    });
    setReadTimerActive(false);
    awardXP(50, "Completed speed reading quiz");
  };

  const handleStudyRecommendLesson = (roadmapTitle: string) => {
    // Generate a quick custom lesson mirroring the roadmap
    setLessonGeneratorForm({
      category: 'speaking',
      difficulty: studentProfile.currentLevel,
      focusArea: roadmapTitle
    });
    setSelectedStudentTab('lessons');
    // Scroll automatically or trigger button action
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${currentTheme.body} theme-override-${themeMode}`}>
      {/* Non-blocking AI status notices */}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 w-[min(92vw,640px)] pointer-events-none">
        {aiError && (
          <div className="pointer-events-auto w-full flex items-center justify-between gap-3 bg-red-950/90 border border-red-700/60 text-red-100 text-xs px-4 py-2.5 rounded-xl shadow-lg backdrop-blur">
            <span className="flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /> {aiError}</span>
            <button onClick={() => setAiError(null)} className="shrink-0 hover:text-white" aria-label="Dismiss">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        {aiOnMockData && (
          <div className="pointer-events-auto w-full flex items-center justify-between gap-3 bg-amber-950/90 border border-amber-600/60 text-amber-100 text-xs px-4 py-2.5 rounded-xl shadow-lg backdrop-blur">
            <span className="flex items-center gap-2">
              <Database className="w-4 h-4 shrink-0" /> Showing sample data — the AI service is unavailable (check your GEMINI_API_KEY).
            </span>
            <button onClick={() => setAiOnMockData(false)} className="shrink-0 hover:text-white" aria-label="Dismiss">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      <style>{`
        /* Green-Blue (Verdant Lagoon) Theme Overrides to align full dashboard */
        .theme-override-greenBlue .bg-slate-950,
        .theme-override-greenBlue .bg-slate-900/50,
        .theme-override-greenBlue .bg-slate-900/60,
        .theme-override-greenBlue .bg-slate-900/70,
        .theme-override-greenBlue .bg-slate-900/80,
        .theme-override-greenBlue .bg-slate-900 {
          background-color: #05242b !important;
        }
        .theme-override-greenBlue .bg-slate-950/40,
        .theme-override-greenBlue .bg-slate-950/50,
        .theme-override-greenBlue .bg-slate-950/60,
        .theme-override-greenBlue .bg-slate-950/70,
        .theme-override-greenBlue .bg-slate-950/80,
        .theme-override-greenBlue .bg-slate-950/85,
        .theme-override-greenBlue .bg-slate-950 {
          background-color: #02181e !important;
        }
        .theme-override-greenBlue .bg-slate-800/40,
        .theme-override-greenBlue .bg-slate-800/70,
        .theme-override-greenBlue .bg-slate-800 {
          background-color: #09343e !important;
        }
        .theme-override-greenBlue .bg-black/15,
        .theme-override-greenBlue .bg-black/20,
        .theme-override-greenBlue .bg-black/40 {
          background-color: rgba(2, 24, 30, 0.45) !important;
        }
        .theme-override-greenBlue .border-slate-950,
        .theme-override-greenBlue .border-slate-900,
        .theme-override-greenBlue .border-slate-900/60,
        .theme-override-greenBlue .border-slate-850,
        .theme-override-greenBlue .border-slate-800,
        .theme-override-greenBlue .border-slate-800/60,
        .theme-override-greenBlue .border-slate-700,
        .theme-override-greenBlue .border-slate-700/40 {
          border-color: rgba(45, 212, 191, 0.2) !important;
        }
        .theme-override-greenBlue .text-teal-400,
        .theme-override-greenBlue .text-teal-300,
        .theme-override-greenBlue .text-emerald-400 {
          color: #2dd4bf !important;
        }
        .theme-override-greenBlue .bg-teal-500 {
          background-color: #2dd4bf !important;
          color: #02181e !important;
        }
        .theme-override-greenBlue .bg-teal-500/10 {
          background-color: rgba(45, 212, 191, 0.1) !important;
        }
        .theme-override-greenBlue .text-slate-100 {
          color: #e2f1f4 !important;
        }
        .theme-override-greenBlue .text-slate-400,
        .theme-override-greenBlue .text-slate-300 {
          color: #8bb2b9 !important;
        }
        .theme-override-greenBlue .bg-indigo-950/20 {
          background-color: rgba(14, 116, 144, 0.15) !important;
        }
        .theme-override-greenBlue .border-indigo-900/30 {
          border-color: rgba(14, 116, 144, 0.3) !important;
        }
        .theme-override-greenBlue .text-indigo-300 {
          color: #38bdf8 !important;
        }

        /* Orange-Green (Citrus Grove) Theme Overrides to align full dashboard */
        .theme-override-orangeGreen .bg-slate-950,
        .theme-override-orangeGreen .bg-slate-900/50,
        .theme-override-orangeGreen .bg-slate-900/60,
        .theme-override-orangeGreen .bg-slate-900/70,
        .theme-override-orangeGreen .bg-slate-900/80,
        .theme-override-orangeGreen .bg-slate-900 {
          background-color: #052e1a !important;
        }
        .theme-override-orangeGreen .bg-slate-950/40,
        .theme-override-orangeGreen .bg-slate-950/50,
        .theme-override-orangeGreen .bg-slate-950/60,
        .theme-override-orangeGreen .bg-slate-950/70,
        .theme-override-orangeGreen .bg-slate-950/80,
        .theme-override-orangeGreen .bg-slate-950/85,
        .theme-override-orangeGreen .bg-slate-950 {
          background-color: #021a0f !important;
        }
        .theme-override-orangeGreen .bg-slate-800/40,
        .theme-override-orangeGreen .bg-slate-800/70,
        .theme-override-orangeGreen .bg-slate-800 {
          background-color: #093f24 !important;
        }
        .theme-override-orangeGreen .bg-black/15,
        .theme-override-orangeGreen .bg-black/20,
        .theme-override-orangeGreen .bg-black/40 {
          background-color: rgba(2, 26, 15, 0.45) !important;
        }
        .theme-override-orangeGreen .border-slate-950,
        .theme-override-orangeGreen .border-slate-900,
        .theme-override-orangeGreen .border-slate-900/60,
        .theme-override-orangeGreen .border-slate-850,
        .theme-override-orangeGreen .border-slate-800,
        .theme-override-orangeGreen .border-slate-800/60,
        .theme-override-orangeGreen .border-slate-700,
        .theme-override-orangeGreen .border-slate-700/40 {
          border-color: rgba(251, 146, 60, 0.2) !important;
        }
        .theme-override-orangeGreen .text-teal-400,
        .theme-override-orangeGreen .text-teal-300,
        .theme-override-orangeGreen .text-emerald-400 {
          color: #fb923c !important;
        }
        .theme-override-orangeGreen .bg-teal-500 {
          background-color: #f97316 !important;
          color: #021a0f !important;
        }
        .theme-override-orangeGreen .bg-teal-500/10 {
          background-color: rgba(251, 146, 60, 0.1) !important;
        }
        .theme-override-orangeGreen .text-slate-100 {
          color: #fdf5f0 !important;
        }
        .theme-override-orangeGreen .text-slate-400,
        .theme-override-orangeGreen .text-slate-300 {
          color: #9cbda8 !important;
        }
        .theme-override-orangeGreen .bg-indigo-950/20 {
          background-color: rgba(34, 197, 94, 0.15) !important;
        }
        .theme-override-orangeGreen .border-indigo-900/30 {
          border-color: rgba(34, 197, 94, 0.3) !important;
        }
        .theme-override-orangeGreen .text-indigo-300 {
          color: #4ade80 !important;
        }

        /* Young Scientist (LIGHT green-to-blue gradient) Theme Overrides.
           Unlike the other themes this is a light theme on a bright gradient,
           so dark dashboard surfaces become translucent white "glass" and
           dark text becomes white to match the attached banner. */
        .theme-override-scientist .bg-slate-950,
        .theme-override-scientist .bg-slate-900/50,
        .theme-override-scientist .bg-slate-900/60,
        .theme-override-scientist .bg-slate-900/70,
        .theme-override-scientist .bg-slate-900/80,
        .theme-override-scientist .bg-slate-900,
        .theme-override-scientist .bg-slate-800/40,
        .theme-override-scientist .bg-slate-800/70,
        .theme-override-scientist .bg-slate-800 {
          background-color: rgba(255, 255, 255, 0.15) !important;
          backdrop-filter: blur(6px);
        }
        .theme-override-scientist .bg-slate-950/40,
        .theme-override-scientist .bg-slate-950/50,
        .theme-override-scientist .bg-slate-950/60,
        .theme-override-scientist .bg-slate-950/70,
        .theme-override-scientist .bg-slate-950/80,
        .theme-override-scientist .bg-slate-950/85,
        .theme-override-scientist .bg-slate-900/40,
        .theme-override-scientist .bg-slate-800/30 {
          background-color: rgba(255, 255, 255, 0.1) !important;
        }
        .theme-override-scientist .bg-black/15,
        .theme-override-scientist .bg-black/20,
        .theme-override-scientist .bg-black/40 {
          background-color: rgba(255, 255, 255, 0.12) !important;
        }
        .theme-override-scientist .border-slate-950,
        .theme-override-scientist .border-slate-900,
        .theme-override-scientist .border-slate-900/60,
        .theme-override-scientist .border-slate-850,
        .theme-override-scientist .border-slate-800,
        .theme-override-scientist .border-slate-800/60,
        .theme-override-scientist .border-slate-700,
        .theme-override-scientist .border-slate-700/40,
        .theme-override-scientist .border-slate-700/30,
        .theme-override-scientist .border-slate-700/50 {
          border-color: rgba(255, 255, 255, 0.25) !important;
        }
        /* Text: dark greys become white / translucent white */
        .theme-override-scientist .text-slate-100,
        .theme-override-scientist .text-slate-200 {
          color: #ffffff !important;
        }
        .theme-override-scientist .text-slate-300,
        .theme-override-scientist .text-slate-400,
        .theme-override-scientist .text-zinc-400 {
          color: rgba(255, 255, 255, 0.8) !important;
        }
        /* Accent text (teal/emerald/indigo) becomes white to stay legible on the gradient */
        .theme-override-scientist .text-teal-400,
        .theme-override-scientist .text-teal-300,
        .theme-override-scientist .text-emerald-400,
        .theme-override-scientist .text-emerald-300,
        .theme-override-scientist .text-indigo-300,
        .theme-override-scientist .text-indigo-400,
        .theme-override-scientist .text-sky-400 {
          color: #ffffff !important;
        }
        /* Solid accent chips become a frosted white pill */
        .theme-override-scientist .bg-teal-500,
        .theme-override-scientist .bg-indigo-600 {
          background-color: rgba(255, 255, 255, 0.9) !important;
          color: #16a34a !important;
        }
        .theme-override-scientist .bg-teal-500/10,
        .theme-override-scientist .bg-teal-500/15,
        .theme-override-scientist .bg-indigo-950/40,
        .theme-override-scientist .bg-indigo-950/20,
        .theme-override-scientist .bg-emerald-900/30 {
          background-color: rgba(255, 255, 255, 0.15) !important;
        }
        .theme-override-scientist .border-teal-500\/30,
        .theme-override-scientist .border-indigo-700,
        .theme-override-scientist .border-indigo-900\/30,
        .theme-override-scientist .border-indigo-700\/30,
        .theme-override-scientist .border-emerald-500 {
          border-color: rgba(255, 255, 255, 0.4) !important;
        }
        .theme-override-scientist .bg-indigo-600:hover,
        .theme-override-scientist .hover\:bg-indigo-500:hover {
          background-color: #ffffff !important;
        }
      `}</style>
      
      {/* SaaS Global Header */}
      <header className={`border-b sticky top-0 z-40 backdrop-blur-md ${currentTheme.header}`}>
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 space-y-3">

          {/* ---------------------------------------------------------------- */}
          {/* TIER 1: Fixed product title + theme + role switcher (login sim)  */}
          {/* ---------------------------------------------------------------- */}
          {/* Desktop: title + tabs + view controls all in the same header row */}
          <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-start lg:items-center gap-4">
            {/* Title */}
            <div className="flex items-center gap-3 self-start lg:self-auto">
              <div className={`p-2.5 rounded-xl transition-all ${currentTheme.iconColor} border ${currentTheme.accentBorder || 'border-transparent'}`}>
                <GraduationCap className="h-6 w-6 animate-pulse" id="header_icon" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight flex items-center gap-2 font-display">
                  EnglishAI Tutor
                  <span className={`text-xs px-2 py-0.5 rounded-full uppercase font-mono ${currentTheme.badge}`}>
                    {themeMode === 'scientist' ? 'Young Scientist Lab' : 'Ocean Breeze Core'}
                  </span>
                </h1>
                <p className="text-xs opacity-75">Your 24/7 Personal AI Speech & Grammar Coach</p>
              </div>
            </div>

            {/* Student Tabs (same row as title on lg) */}
            {currentRole === 'student' ? (
              <div className="w-full lg:mx-2">
                <div className="flex w-full gap-1 bg-black/20 p-1 rounded-2xl border border-slate-900/40 overflow-x-auto">
                  {STUDENT_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = selectedStudentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSelectedStudentTab(tab.id as any)}
                        title={tab.label}
                        className={`relative flex-1 min-w-[110px] px-2 py-2 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                          isActive ? `${currentTheme.accentBg} shadow-md` : 'opacity-75 hover:opacity-100 hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 text-inherit" />
                        <span className="hidden lg:inline truncate">{tab.label}</span>
                        <span className="lg:hidden">{tab.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div />
            )}

              {/* Theme + Role controls */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {/* Theme selector toggle (no label) */}
                <div className="flex items-center gap-2 bg-black/15 dark:bg-white/5 px-3 py-1.5 rounded-full text-xs border border-transparent hover:border-slate-700/20 transition-all">
                  <button
                    type="button"
                    onClick={() => {
                      const themeIds = Object.values(THEMES).map(t => t.id);
                      const idx = themeIds.indexOf(themeMode);
                      const next = themeIds[(idx + 1) % themeIds.length];
                      setThemeMode(next as any);
                    }}
                    className="relative inline-flex items-center h-4 w-10 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                    aria-label="Toggle theme"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 h-4 w-10 rounded-full transition-colors duration-200 ${themeMode === 'scientist' ? 'bg-teal-500/60' : 'bg-sky-500/60'}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute left-[2px] top-[2px] h-3 w-3 rounded-full bg-slate-950 shadow transition-transform duration-200 ${themeMode === 'scientist' ? 'translate-x-6' : 'translate-x-0'}`}
                    />
                  </button>
                  <span className="text-[10px] font-mono opacity-75" aria-hidden="true">
                    {themeMode === 'scientist' ? '🔬' : '🌊'}
                  </span>
                </div>

              {/* Role switcher = the logged-in user selector (dropdown, Student default) */}
              <div className="flex items-center gap-1.5 bg-black/15 px-3 py-1.5 rounded-full text-xs border border-transparent hover:border-slate-700/20 transition-all">
                <span className="opacity-75 font-semibold text-[10px] uppercase font-mono">View as:</span>
                <select
                  id="role_select"
                  value={currentRole === 'architecture' ? ('student' as any) : currentRole}
                  onChange={(e) => setCurrentRole(e.target.value as any)}
                  className="bg-transparent border-none text-xs font-bold focus:outline-none cursor-pointer p-0 text-inherit pr-1"
                >
                  <option value="student" className="bg-slate-900 text-slate-100">🎓 Student</option>
                  <option value="teacher" className="bg-slate-900 text-slate-100">🏫 Teacher</option>
                  <option value="parent" className="bg-slate-900 text-slate-100">❤️ Parent</option>
                  <option value="admin" className="bg-slate-900 text-slate-100">⚙️ Admin</option>
                </select>
              </div>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* TIER 2: Role-specific navigation & context for the logged-in user */}
          {/* Collapses on scroll — students keep their tabs, other roles hide. */}
          {/* ---------------------------------------------------------------- */}
          {(currentRole === 'student' || !headerCompact) && (
            <div className={`border-t border-white/10 transition-all ${headerCompact ? 'pt-2' : 'pt-3'}`}>

              {/* TEACHER */}
              {currentRole === 'teacher' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-bold"><Users className="w-4 h-4" /> Teacher Console</span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span>👨‍🎓 <strong>{studentsList.length}</strong> Students</span>
                    <div className="w-px h-3 bg-white/20"></div>
                    <span>📝 <strong>{pendingReviewCount}</strong> Pending Reviews</span>
                  </div>
                </div>
              )}

              {/* PARENT */}
              {currentRole === 'parent' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-bold"><Heart className="w-4 h-4" /> Parent Portal</span>
                  <span>Viewing child: <strong>{parentActiveKid.name}</strong> • {parentActiveKid.studyTimeToday} mins today</span>
                </div>
              )}

              {/* ADMIN */}
              {currentRole === 'admin' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-bold"><Settings className="w-4 h-4" /> Admin Control Center</span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span>👥 <strong>{adminStats.totalUsers}</strong> Users</span>
                    <div className="w-px h-3 bg-white/20"></div>
                    <span>⚡ <strong>{adminStats.aiRequestsToday}</strong> AI Requests</span>
                    <div className="w-px h-3 bg-white/20"></div>
                    <span>🟢 {adminStats.platformUptime} Uptime</span>
                  </div>
                </div>
              )}

              {/* ARCHITECTURE */}
              {currentRole === 'architecture' && (
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Terminal className="w-4 h-4" /> Technical Architecture &amp; Platform Specifications
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main SaaS Platform Wrapper */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Onboarding Trigger Banner */}
        {!isOnboarded && (
          <div className="bg-gradient-to-r from-red-900 to-indigo-900 border border-indigo-700 p-6 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-teal-300 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" /> Complete Level Diagnostic Placement Assessment
              </h3>
              <p className="text-sm text-slate-200">
                Generate an optimal AI learning roadmap and CEFR target matching based on age, native language, and custom goals.
              </p>
            </div>
            <button
              onClick={() => setIsOnboarded(true)}
              className="px-5 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold rounded-xl whitespace-nowrap text-sm"
            >
              Start Diagnostic Test
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">

        {/* ====================================================================== */}
        {/* VIEW 1: STUDENT DASHBOARD                                             */}
        {/* ====================================================================== */}
        {currentRole === 'student' && (
          <motion.div
            key="student"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-8"
          >
            
            {/* Lightweight workspace heading (tabs moved inline into the header) */}
            <div className="flex items-center border-b border-slate-800/60 pb-3">
              <div className="space-y-0.5">
                <h2 className="text-md font-bold tracking-tight text-slate-100 flex items-center gap-2 font-display">
                  <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
                  {STUDENT_TABS.find(t => t.id === selectedStudentTab)?.label || 'Student Learning Workspace'}
                </h2>
              </div>
            </div>

            {selectedStudentTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                <GamifiedDashboard
                  studentProfile={studentProfile}
                  onboardingAnalysis={onboardingAnalysis}
                  isOnboarded={isOnboarded}
                  setIsOnboarded={setIsOnboarded}
                  onboardingForm={onboardingForm}
                  setOnboardingForm={setOnboardingForm}
                  onboardingLoading={onboardingLoading}
                  handleOnboardingSubmit={handleOnboardingSubmit}
                  setSelectedStudentTab={setSelectedStudentTab}
                  handleStudyRecommendLesson={handleStudyRecommendLesson}
                  currentTheme={currentTheme}
                />
              </motion.div>
            )}

            {selectedStudentTab === 'lessons' && (
              <motion.div
                key="tab-lessons"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* Center layout: Dedicated AI Lesson Player */}
                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-md font-bold text-slate-100">Dynamic AI Lesson Player</h3>
                  </div>
                  
                  {/* Category choices */}
                  <div className="flex items-center gap-1.5">
                    <select
                      value={lessonGeneratorForm.category}
                      onChange={e => setLessonGeneratorForm(prev => ({ ...prev, category: e.target.value as any }))}
                      className="bg-slate-900 border border-slate-700 text-[11px] rounded px-1.5 py-0.5 text-slate-300 focus:outline-none"
                    >
                      <option value="grammar">Grammar</option>
                      <option value="vocabulary">Vocabulary</option>
                      <option value="reading">Reading</option>
                      <option value="speaking">Speaking</option>
                      <option value="writing">Writing</option>
                    </select>

                    <button
                      onClick={handleGenerateOnDemandLesson}
                      disabled={lessonGenerating}
                      className="px-2 py-0.5 bg-indigo-600 rounded text-[10px] text-white hover:bg-indigo-500 flex items-center gap-1"
                    >
                      {lessonGenerating ? "..." : <Sparkles className="w-2.5 h-2.5" />} Compile New
                    </button>
                  </div>
                </div>

                {/* Lesson selectors */}
                <div className="grid grid-cols-2 gap-2">
                  {activeLessons.map((les) => (
                    <button
                      key={les.id}
                      onClick={() => {
                        setActiveLessonToStudy(les);
                        // Reset quiz solutions
                        setStudyAnswers({});
                        setStudyFeedback(null);
                        setStudyScore(null);
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-all text-xs flex flex-col justify-between h-24 ${
                        activeLessonToStudy?.id === les.id
                          ? 'bg-indigo-950/40 border-indigo-700 text-slate-100'
                          : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div className="min-w-0 w-full">
                        <span className="uppercase text-[9px] tracking-widest font-mono text-indigo-400 block font-bold mb-1">{les.category}</span>
                        <p className="font-semibold truncate w-full">{les.title}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-2 block">{les.difficulty} • {les.xpValue} XP</span>
                    </button>
                  ))}
                </div>

                {/* Main lesson detail */}
                {activeLessonToStudy && (
                  <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 space-y-4">
                    <div>
                      <h4 className="text-md font-bold text-teal-300">{activeLessonToStudy.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">{activeLessonToStudy.description}</p>
                    </div>

                    {/* Content Details */}
                    {activeLessonToStudy.content.grammarRules && (
                      <div className="bg-slate-800/60 p-3.5 rounded-lg text-xs border border-slate-700/30 space-y-2">
                        <span className="font-bold text-indigo-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Grammar Rules Core Sheet
                        </span>
                        <ul className="space-y-1.5 font-sans pl-4 list-disc text-slate-300">
                          {activeLessonToStudy.content.grammarRules.map((rule, index) => (
                            <li key={index}>{rule}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {activeLessonToStudy.content.vocabulary && (
                      <div className="p-3 bg-slate-800/60 rounded-lg text-xs space-y-2.5">
                        <span className="font-bold text-indigo-300 flex items-center gap-1">
                          <BookMarked className="w-3.5 h-3.5" /> Key Lexicon Targets
                        </span>
                        <div className="space-y-2">
                          {activeLessonToStudy.content.vocabulary.map((voc, idx) => (
                            <div key={idx} className="border-b border-slate-700/40 pb-2 last:border-0 last:pb-0">
                              <p className="font-semibold text-slate-200">
                                <span className="text-yellow-400">{voc.word}</span> ({voc.partOfSpeech}) <span className="text-slate-400 text-[10px] font-mono">{voc.phonetic}</span>
                              </p>
                              <p className="text-[11px] text-slate-300 mt-0.5">{voc.meaning}</p>
                              <p className="text-[10px] text-slate-400 italic">Example: "{voc.example}"</p>
                              {voc.translation && (
                                <p className="text-[10.5px] text-teal-400 font-sans">Translation: {voc.translation}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeLessonToStudy.content.dialogue && (
                      <div className="p-3 bg-slate-800/60 rounded-lg space-y-2 text-xs">
                        <span className="font-bold text-indigo-300 block">Immersion Conversation Script</span>
                        <div className="space-y-2 font-mono">
                          {activeLessonToStudy.content.dialogue.map((dial, i) => (
                            <div key={i} className="border-l-2 border-indigo-700/50 pl-2">
                              <p className="font-bold text-slate-200">{dial.speaker}:</p>
                              <p className="text-slate-300 select-all font-sans leading-relaxed">"{dial.text}"</p>
                              {dial.translation && (
                                <p className="text-[10px] text-teal-400 font-sans italic opacity-90">{dial.translation}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Comprehension Quiz section */}
                    <div className="border-t border-slate-800 pt-3.5 space-y-4">
                      <span className="text-xs font-bold text-slate-200 block">Comprehension Checks & Exercises</span>
                      <div className="space-y-4">
                        {activeLessonToStudy.content.exercises.map((ex) => (
                          <div key={ex.id} className="bg-slate-800/30 p-3 rounded-lg space-y-2 text-xs border border-slate-700/30">
                            <p className="font-medium text-slate-200">{ex.question}</p>
                            
                            {ex.options ? (
                              <div className="grid grid-cols-1 gap-2 pt-1">
                                {ex.options.map((option, oIdx) => (
                                  <button
                                    key={oIdx}
                                    onClick={() => setStudyAnswers(prev => ({ ...prev, [ex.id]: option }))}
                                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-all ${
                                      studyAnswers[ex.id] === option
                                        ? 'bg-emerald-900/30 border-emerald-500 text-emerald-300'
                                        : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                                    }`}
                                  >
                                    {option}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <textarea
                                value={studyAnswers[ex.id] || ""}
                                onChange={e => setStudyAnswers(prev => ({ ...prev, [ex.id]: e.target.value }))}
                                placeholder="Write your phrasing here..."
                                rows={2}
                                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:ring-1 focus:ring-teal-500"
                              />
                            )}

                            {ex.hint && (
                              <p className="text-[10px] text-slate-400 italic">💡 Hint: {ex.hint}</p>
                            )}
                          </div>
                        ))}
                      </div>

                      {studyFeedback && (
                        <div className="p-3 bg-indigo-950/40 rounded-lg border border-indigo-700/30 text-xs text-indigo-300">
                          {studyFeedback}
                        </div>
                      )}

                      <button
                        onClick={handleEvaluateLessonQuiz}
                        className="w-full py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 text-slate-950 text-xs font-bold rounded-xl shadow-lg hover:opacity-90 flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> Save Answers & Score XP
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
            )}

            {selectedStudentTab === 'conversation' && (
              <motion.div
                key="tab-conversation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* 1. Voice & Text Agent Chat sandbox */}
                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></div>
                        <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                          <MessageSquare className="w-5 h-5 text-teal-400" /> AI Conversation Coach
                        </h3>
                      </div>
                      <p className="text-xs text-slate-400">Contextual Adaptive roleplays translating your speech automatically.</p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-full border border-slate-800">
                      <span className="text-[10px] text-slate-400 font-mono">Scenario:</span>
                      <select
                        value={activeScenario}
                        onChange={e => {
                          const val = e.target.value;
                          setActiveScenario(val);
                          setChatMessages([
                            {
                              id: "init_rand",
                              sender: "ai",
                              text: `Hi Aarav! Let's enter the '${val}' scene. How can I assist you with your spoken goals here? Try asking me anything.`,
                              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            }
                          ]);
                        }}
                        className="bg-transparent text-[11px] font-semibold text-teal-300 focus:outline-none focus:ring-0"
                      >
                        <option value="Airport Check-In and Baggage boarding">Airport Gate</option>
                        <option value="Ordering Breakfast at corner Café">Corner Boutique Café</option>
                        <option value="High Stakes tech company Job Interview">Job Interview</option>
                        <option value="Hospital emergency assistance">Emergency Clinic Room</option>
                        <option value="Casual dining in a premium London restaurant">Premium Restaurant</option>
                      </select>
                    </div>
                  </div>

                  {/* Chat logs render */}
                  <div className="bg-slate-950/70 rounded-xl border border-slate-800/80 p-4 h-96 overflow-y-auto space-y-4 font-sans">
                    {chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] ${
                          msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                        }`}
                      >
                        <div
                          className={`p-3 rounded-2xl text-xs space-y-1 ${
                            msg.sender === 'user'
                              ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/20 border border-teal-500/40 text-slate-100'
                              : 'bg-indigo-950/30 border border-indigo-800/40 text-slate-200'
                          }`}
                        >
                          <p>{msg.text}</p>
                          
                          {/* If corrections present (Grammar Agent acting on user voice/text) */}
                          {msg.corrections && msg.corrections.length > 0 && (
                            <div className="mt-2.5 p-2.5 bg-red-950/30 border border-red-900/40 rounded-lg text-[10px] space-y-1 animate-fade-in text-slate-300">
                              <span className="text-red-400 font-bold block mb-0.5 font-sans">💡 AI Grammatical Correction:</span>
                              {msg.corrections.map((corr, idx) => (
                                <div key={idx} className="space-y-1">
                                  <p className="line-through text-slate-400">"{corr.original}"</p>
                                  <p className="text-emerald-400 font-bold">"{corr.corrected}"</p>
                                  <p className="opacity-90">{corr.explanation}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Speech Synthesis Trigger */}
                        {msg.sender === 'ai' && (
                          <button
                            onClick={() => triggerVoiceSpeak(msg.text)}
                            className="mt-1 flex items-center gap-1 text-[9px] text-slate-400 hover:text-teal-300 transition-all bg-slate-900 px-2 py-0.5 rounded-full"
                          >
                            <Volume2 className="w-2.5 h-2.5" /> Pronounce out loud
                          </button>
                        )}

                        <span className="text-[9px] text-slate-500 mt-1">{msg.timestamp}</span>
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="flex items-center gap-2 text-xs text-slate-400 bg-indigo-950/20 p-2.5 rounded-xl border border-indigo-900/30 w-52">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                        <span>AI Tutor formulating reply...</span>
                      </div>
                    )}
                  </div>

                  {/* Input controls & Voice simulation button */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleChatSend()}
                      placeholder="Discuss here or click speak simulation..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:ring-1 focus:ring-teal-500"
                    />

                    {/* Microphone Button — live speech recognition (tap to start, tap to send) */}
                    <button
                      onClick={handleSpeechToChat}
                      className={`p-2.5 rounded-xl transition-all ${
                        recording
                          ? 'bg-red-600 animate-pulse text-white'
                          : speech.supported
                            ? 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                            : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                      }`}
                      title={speech.supported ? (recording ? "Tap to stop and send" : "Tap to speak") : "Voice input not supported — please type"}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleChatSend()}
                      className="px-4 py-2 bg-slate-800 text-slate-100 text-xs font-bold rounded-xl hover:bg-slate-700"
                    >
                      Send
                    </button>
                  </div>

                  {recording && (
                    <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl flex items-center justify-between animate-pulse">
                      <div className="flex items-center gap-2 text-xs text-red-300 flex-1 min-w-0">
                        <div className="w-2 h-2 rounded-full bg-red-500 shrink-0"></div>
                        <span className="truncate">{speech.transcript ? `"${speech.transcript}"` : 'Listening… speak now, tap mic to send.'}</span>
                      </div>
                      
                      {/* Interactive Visual Waveform Heatmap */}
                      <div className="flex items-end gap-1 h-6">
                        {waveformData.map((val, idx) => (
                          <div
                            key={idx}
                            style={{ height: `${val}%` }}
                            className="w-1 bg-gradient-to-t from-red-500 to-pink-500 rounded-full transition-all duration-100"
                          ></div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {selectedStudentTab === 'pronunciation' && (
              <motion.div
                key="tab-pronunciation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* 2. Interactive Pronunciation Lab */}
                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                      <Mic className="w-5 h-5 text-indigo-400" /> Phoneme & Intonation Pronunciation Lab
                    </h3>
                    <p className="text-xs text-slate-400">Read the target sentence. Our AI counts stress patterns and checks correct phonetic representation.</p>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Target Phrase:</span>
                    <p className="text-sm font-semibold text-teal-300 font-sans">"{targetPronounceText}"</p>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => triggerVoiceSpeak(targetPronounceText)}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded-lg flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Replay Example Accent
                      </button>

                      <div className="flex-1 flex items-center gap-1.5">
                        <input
                          type="text"
                          value={customSpeakInput}
                          onChange={e => setCustomSpeakInput(e.target.value)}
                          placeholder={speech.supported ? "Tap mic and speak, or type your attempt..." : "Type your attempt..."}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs"
                        />
                        <button
                          onClick={handleSpeechToPronounce}
                          className={`p-1.5 rounded-lg transition-all shrink-0 ${
                            speech.listening
                              ? 'bg-red-600 animate-pulse text-white'
                              : speech.supported
                                ? 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                          }`}
                          title={speech.supported ? (speech.listening ? "Tap to stop" : "Tap to speak") : "Voice input not supported"}
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {pronounceLoading ? (
                    <div className="p-6 bg-slate-950/40 rounded-xl text-center space-y-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-teal-400 mx-auto" />
                      <p className="text-xs text-slate-400">Deconstructing audio waveform file to match target stress phonemes...</p>
                    </div>
                  ) : pronounceResult ? (
                    <div className="space-y-4 animate-fade-in">
                      
                      {/* Visual Pronunciation heatmap cards */}
                      <div className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-800 text-xs">
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest block mb-2">Word-by-Word Heatmap Breakdown:</span>
                        <div className="flex flex-wrap gap-2.5">
                          {pronounceResult.words.map((w, idx) => {
                            let bg = 'bg-green-950/40 text-green-300 border-green-800/40';
                            if (w.score < 80) bg = 'bg-yellow-950/40 text-yellow-300 border-yellow-800/40';
                            if (w.score < 60) bg = 'bg-red-950/40 text-red-300 border-red-800/40';

                            return (
                              <div key={idx} className={`p-2 rounded-xl border text-center min-w-16 ${bg}`}>
                                <p className="font-bold">{w.word}</p>
                                <strong className="text-xs block mt-0.5">{w.score}%</strong>
                                <span className="text-[8px] font-mono opacity-80 block">{w.score >= 90 ? "Perfect" : w.score >= 70 ? "Unfocused" : "Misplaced"}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Score metrics dials */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900 p-3 rounded-xl text-center">
                          <span className="text-slate-400 text-[10px] uppercase">Fluency Score</span>
                          <strong className="text-teal-300 text-lg block">{pronounceResult.fluency}%</strong>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl text-center">
                          <span className="text-slate-400 text-[10px] uppercase">Pitch Intonation</span>
                          <strong className="text-indigo-400 text-lg block">{pronounceResult.intonation}%</strong>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl text-center">
                          <span className="text-slate-400 text-[10px] uppercase">Stress accuracy</span>
                          <strong className="text-sky-400 text-lg block">{pronounceResult.stress}%</strong>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl text-center">
                          <span className="text-slate-400 text-[10px] uppercase">Pacing Speed</span>
                          <strong className="text-yellow-400 text-lg block">{pronounceResult.speed} WPM</strong>
                        </div>
                      </div>

                      <div className="bg-blue-950/30 border border-blue-900/40 p-3 rounded-xl text-xs text-slate-300 space-y-1">
                        <strong className="text-teal-300 flex items-center gap-1">Coach Tip:</strong>
                        <p>{pronounceResult.improvementTip}</p>
                      </div>

                    </div>
                  ) : null}

                  <button
                    onClick={handlePronounceCheck}
                    className="w-full py-2 bg-gradient-to-r from-teal-500 to-indigo-600 font-bold text-xs text-slate-950 rounded-xl"
                  >
                    Solve Phonetic Audio Stress Test
                  </button>
                </div>
              </motion.div>
            )}

            {selectedStudentTab === 'grammar' && (
              <motion.div
                key="tab-grammar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="max-w-4xl mx-auto space-y-8"
              >
                {/* 3. Grammar Checker Box */}
                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                      <PenTool className="w-5 h-5 text-teal-400" /> AI Grammar Coach Agent
                    </h3>
                    <p className="text-xs text-slate-400">Submit some chaotic English writing. The grammar checker categorizes mistakes and creates customized practices.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-400">Your practice block:</label>
                    <textarea
                      value={grammarInput}
                      onChange={e => setGrammarInput(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-teal-500"
                      placeholder="Paste irregular writing sample..."
                    />
                  </div>

                  {grammarLoading ? (
                    <div className="p-4 bg-slate-900 text-center text-xs text-slate-400">
                      Scanning syntax triggers, tense concord, and comparative constraints...
                    </div>
                  ) : grammarResult ? (
                    <div className="space-y-4 animate-fade-in bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-red-400 text-[10px] uppercase font-bold block mb-1">Your sentence with errors:</span>
                          <p className="text-xs bg-red-950/10 border border-red-900/20 text-slate-300 p-2.5 rounded-lg font-mono">
                            "{grammarResult.original}"
                          </p>
                        </div>
                        <div>
                          <span className="text-emerald-400 text-[10px] uppercase font-bold block mb-1">Perfected Phrasing (AI Correction):</span>
                          <p className="text-xs bg-emerald-950/10 border border-emerald-900/20 text-slate-200 p-2.5 rounded-lg font-bold">
                            "{grammarResult.corrected}"
                          </p>
                        </div>
                      </div>

                      <div className="text-xs space-y-2">
                        <span className="text-indigo-400 font-bold block">Syntactic & Accent Interferences:</span>
                        <p className="text-slate-300 font-sans leading-relaxed">{grammarResult.explanation}</p>
                      </div>

                      {grammarResult.ruleExplained && (
                        <div className="text-xs bg-slate-950 p-3 rounded-lg border border-slate-800 text-slate-400">
                          <strong className="text-teal-300 font-sans block mb-1">Grammar Rule Sheet:</strong>
                          {grammarResult.ruleExplained}
                        </div>
                      )}

                      {/* Custom Generated Practice Quiz */}
                      {grammarResult.practiceExercise && (
                        <div className="border-t border-slate-800/80 pt-3 space-y-2.5">
                          <span className="text-[11px] font-bold text-slate-200 block uppercase tracking-wider text-yellow-400">Custom Generated Grammar Exercise</span>
                          <p className="text-xs font-semibold text-slate-200">{grammarResult.practiceExercise.prompt}</p>
                          
                          <div className="grid grid-cols-1 gap-2">
                            {grammarResult.practiceExercise.choices.map((choice, cIndex) => (
                              <button
                                key={cIndex}
                                onClick={() => {
                                  setGrammarQuizAnswer(choice);
                                  const perfect = choice === grammarResult.practiceExercise.answer;
                                  setGrammarQuizSuccess(perfect);
                                  if (perfect) {
                                    awardXP(25, "Grammar quiz correct answer");
                                  }
                                }}
                                className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                                  grammarQuizAnswer === choice
                                    ? choice === grammarResult.practiceExercise.answer
                                      ? 'bg-emerald-950/30 border-emerald-500 text-emerald-300'
                                      : 'bg-red-950/30 border-red-500 text-red-300'
                                    : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-300'
                                }`}
                              >
                                {choice}
                              </button>
                            ))}
                          </div>

                          {grammarQuizSuccess !== null && (
                            <p className="text-xs font-semibold">
                              {grammarQuizSuccess 
                                ? "✨ Correct Answer! You earned 25 XP." 
                                : "❌ Incorrect. Attempt another answer or review grammar explanation."}
                            </p>
                          )}
                        </div>
                      )}

                    </div>
                  ) : null}

                  <button
                    onClick={handleGrammarEvaluate}
                    className="w-full py-2 bg-gradient-to-r from-teal-500 to-indigo-600 font-bold text-xs text-slate-950 rounded-xl"
                  >
                    Assess Grammar Performance & Generate Custom Quiz
                  </button>
                </div>
              </motion.div>
            )}

          {selectedStudentTab === 'vocab' && (
            <motion.div
              key="tab-vocab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >

              {/* Vocabulary & Spaced Repetition Flashcards module */}
              <section className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                    <Award className="w-5 h-5 text-yellow-400" /> Active Vocabulary Vault & Spaced-Repetition System
                  </h3>
                  <p className="text-xs text-slate-400">Flashcards optimized using Leitner retention scoring. Click translation for regional native assistance.</p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={vocabSearch}
                      onChange={e => setVocabSearch(e.target.value)}
                      placeholder="Search 500+ vocabulary words..."
                      className="bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-xs w-56"
                    />
                  </div>

                  <button
                    onClick={() => setShowVocabTranslation(!showVocabTranslation)}
                    className="p-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs flex items-center gap-1"
                  >
                    <Languages className="w-3.5 h-3.5" /> {showVocabTranslation ? "Hide" : "Show"} Translations
                  </button>
                </div>
              </div>

              {/* Leitner Spaced-Repetition Active Queue */}
              <div className="space-y-3">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold block">Spaced Repetition Review Queue (Due Today)</span>
                
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {spacedRepetitionList.map((voc, i) => (
                    <div 
                      key={i}
                      onClick={() => setSelectedVocab(voc)}
                      className={`p-4 rounded-xl border text-center cursor-pointer transition-all ${
                        selectedVocab?.word === voc.word
                          ? 'bg-amber-950/30 border-amber-500'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700/50'
                      }`}
                    >
                      <span className="text-[9px] bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded-full uppercase block mx-auto w-fit mb-2">Mastery {voc.masteryScore}%</span>
                      <strong className="text-sm text-slate-100 block">{voc.word}</strong>
                      <span className="text-[10px] text-slate-400 block mt-1 font-mono italic">{voc.partOfSpeech}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Vocab card focus */}
              {selectedVocab && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
                  
                  <div className="space-y-3">
                    <div>
                      <span className="text-[9px] bg-teal-900 text-teal-300 px-2 py-0.5 rounded-full uppercase font-mono font-bold">Lexical Card ID</span>
                      <h4 className="text-xl font-bold text-slate-100 mt-1">{selectedVocab.word}</h4>
                      <p className="text-xs text-slate-400 italic mt-0.5">{selectedVocab.partOfSpeech} • {selectedVocab.phonetic}</p>
                    </div>

                    <div className="space-y-1 bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase block font-mono">Native Translation ({studentProfile.nativeLanguage})</span>
                      <p className="text-md font-bold text-teal-300">{selectedVocab.translation || "భాషా పదం"}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs text-slate-400 font-mono">CEFR target:</span>
                      <strong className="text-xs block text-slate-200">{selectedVocab.level} Proficiency</strong>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block mb-1">Definitions & Meanings</span>
                      <p className="text-xs text-slate-200 leading-relaxed bg-slate-950 text-slate-300 p-3.5 rounded-xl border border-slate-800">
                        {selectedVocab.meaning}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block mb-1">Contextual Examples</span>
                      <ul className="space-y-1 list-disc pl-4 text-xs text-slate-300 font-sans">
                        {selectedVocab.examples.map((ex, exIdx) => (
                          <li key={exIdx}>"{ex}"</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Synonyms & Interactive Leitner adjustment */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block mb-1">Synonyms</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedVocab.synonyms.map((syn, synIdx) => (
                            <span key={synIdx} className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">{syn}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block mb-1">Antonyms</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedVocab.antonyms.map((ant, antIdx) => (
                            <span key={antIdx} className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">{ant}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800 space-y-2">
                      <span className="text-[10px] text-slate-400 uppercase font-mono font-bold">Adjust spaced repetition difficulty:</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setSelectedVocab(prev => prev ? { ...prev, masteryScore: Math.max(10, prev.masteryScore - 15) } : null);
                            awardXP(5, "Learnt Leitner flashcard card difficulty - Weakness flagged");
                          }}
                          className="flex-1 py-1 bg-red-950/20 text-red-400 hover:bg-red-900/10 border border-red-900/30 rounded text-[10px] font-bold"
                        >
                          Hard (Again)
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedVocab(prev => prev ? { ...prev, masteryScore: Math.min(100, prev.masteryScore + 10) } : null);
                            awardXP(10, "Learnt Leitner flashcard card difficulty - Medium flagged");
                          }}
                          className="flex-1 py-1 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded text-[10px] font-bold"
                        >
                          Good
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedVocab(prev => prev ? { ...prev, masteryScore: Math.min(100, prev.masteryScore + 20) } : null);
                            awardXP(20, "Learnt Leitner flashcard card difficulty - Mastered flagged");
                          }}
                          className="flex-1 py-1 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-900/10 border border-emerald-900/30 rounded text-[10px] font-bold"
                        >
                          Easy (Pass)
                        </button>
                      </div>
                    </div>

                  </div>

                </div>
              )}
            </section>
          </motion.div>
          )}

          {selectedStudentTab === 'reading' && (
            <motion.div
              key="tab-reading"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >

              {/* Reading Comprehension Module & Writing Evaluation submission logs */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Reading Speed with actual countdown timer and WPM analysis */}
              <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-sky-400" /> Professional Reading Speed Assessment
                    </h3>
                    <p className="text-xs text-slate-400">Launch reading timer, review passage, and solve questions to score accuracy.</p>
                  </div>
                </div>

                {/* Selection */}
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <select
                      onChange={e => {
                        const passId = e.target.value;
                        const matched = readingPassages.find(p => p.id === passId);
                        setSelectedReadingPassage(matched);
                        // Reset timer
                        setReadSeconds(0);
                        setReadTimerActive(false);
                        setReadingReport(null);
                        setReadAnswers({});
                      }}
                      className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 flex-1"
                    >
                      <option value="">-- Choose Reading Passage (100 Available) --</option>
                      {readingPassages.map((p) => (
                        <option key={p.id} value={p.id}>{p.title} ({p.wordCount} words - {p.level})</option>
                      ))}
                    </select>

                    {selectedReadingPassage && (
                      <button
                        onClick={() => setReadTimerActive(!readTimerActive)}
                        className={`px-4 text-xs font-bold rounded-lg transition-all ${
                          readTimerActive ? 'bg-red-600 text-white animate-pulse' : 'bg-teal-500 text-slate-950'
                        }`}
                      >
                        {readTimerActive ? "Stop Timer" : "Start Reading Timer"}
                      </button>
                    )}
                  </div>

                  {selectedReadingPassage && (
                    <div className="space-y-4 animate-fade-in bg-slate-900 border border-slate-800/65 rounded-xl p-4">
                      
                      {/* Timer details */}
                      <div className="flex items-center justify-between text-xs text-slate-300 bg-slate-950 p-2.5 rounded-lg">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-yellow-400" /> Time Spent: <strong>{readSeconds} Seconds</strong>
                        </span>
                        <span>Estimated Word Count: <strong>{selectedReadingPassage.wordCount} words</strong></span>
                      </div>

                      <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-800 text-sm leading-relaxed font-sans tracking-wide text-slate-200">
                        <p>{selectedReadingPassage.title} starts here: Copenhagen is pioneer in visual carbon-neutral metrics by connecting bicycling highways, while Singapore's vertical gardens load rainwater systems. These eco-cities mitigate modern density pressures gracefully, proving sustainability and financial viability go hand-in-hand.</p>
                      </div>

                      {/* Mock Reading quiz question */}
                      <div className="space-y-3 pt-2">
                        <span className="text-xs font-bold text-slate-200 block">Comprehension Verification Check:</span>
                        <p className="text-xs text-slate-300">"Which urban assets are mentioned for Singapore?"</p>
                        
                        <div className="grid grid-cols-1 gap-2">
                          {["Vertical gardens & rainwater harvesting", "Bicycling highways and green lines", "Wind turbines"].map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              onClick={() => setReadAnswers(prev => ({ ...prev, compCheck: opt }))}
                              className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                                readAnswers['compCheck'] === opt
                                  ? 'bg-emerald-950/30 border-emerald-500 text-emerald-300'
                                  : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-300'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={handleEvaluateReading}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold"
                      >
                        Finish Reading & Score Comprehension
                      </button>

                      {/* Score Result display */}
                      {readingReport && (
                        <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl space-y-2 text-xs">
                          <h5 className="font-bold text-emerald-400">Excellent Reading Comprehension completed!</h5>
                          <div className="grid grid-cols-3 gap-2 text-center text-[11px] pt-1">
                            <div>
                              <span className="text-slate-400 block pb-0.5">Speed</span>
                              <strong className="text-slate-200">{readingReport.speedWPM} WPM</strong>
                            </div>
                            <div>
                              <span className="text-slate-400 block pb-0.5">Comprehension</span>
                              <strong className="text-slate-200">{readingReport.comprehension}% Passed</strong>
                            </div>
                            <div>
                              <span className="text-slate-400 block pb-0.5">Accuracy Class</span>
                              <strong className="text-slate-200">Excellent</strong>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  )}
                </div>
              </div>

              {/* Writing Tutor Submission Agent */}
              <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-4 shadow-sm">
                <div className="space-y-0.5">
                  <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                    <PenTool className="w-5 h-5 text-emerald-400" /> AI Writing Lab & Draft Evaluator
                  </h3>
                  <p className="text-xs text-slate-400">Compose and evaluate essays or professional emails across multiple coherence frameworks.</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex gap-2">
                    <select
                      onChange={e => {
                        const matched = writingTasks.find(t => t.id === e.target.value);
                        setSelectedWritingTask(matched);
                        setWritingSubmissionScore(null);
                      }}
                      className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-slate-100 flex-1"
                    >
                      <option value="">-- Choose Essay/Email Topic (100 Available) --</option>
                      {writingTasks.slice(0, 15).map((t) => (
                        <option key={t.id} value={t.id}>{t.title} ({t.category} - {t.level})</option>
                      ))}
                    </select>
                  </div>

                  {selectedWritingTask && (
                    <div className="space-y-3 animate-fade-in">
                      <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Write Draft Here (Recommended {selectedWritingTask.wordLimit} Words):</span>
                      
                      <textarea
                        value={writingInput}
                        onChange={e => setWritingInput(e.target.value)}
                        rows={5}
                        placeholder="Once finished, submit the draft for comprehensive grammatical and formatting advice..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-100"
                      />

                      {writingLoading ? (
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg text-center text-slate-400 animate-pulse">
                          Deep writing synthesis algorithm rating coherence, lexicon density, and sentence structures...
                        </div>
                      ) : writingSubmissionScore ? (
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                          <h4 className="font-bold text-teal-300">Grade Report: "{writingSubmissionScore.title}"</h4>
                          
                          {/* Radial metrics simulators */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center text-[10px]">
                            <div className="bg-slate-950 p-2 rounded-lg">
                              <span className="text-slate-400 block">Grammar</span>
                              <strong className="text-yellow-400 text-sm block">{writingSubmissionScore.scores.grammar}%</strong>
                            </div>
                            <div className="bg-slate-950 p-2 rounded-lg">
                              <span className="text-slate-400 block">Lexicon Density</span>
                              <strong className="text-sky-400 text-sm block">{writingSubmissionScore.scores.vocabulary}%</strong>
                            </div>
                            <div className="bg-slate-950 p-2 rounded-lg">
                              <span className="text-slate-400 block">Coherence</span>
                              <strong className="text-emerald-400 text-sm block">{writingSubmissionScore.scores.coherence}%</strong>
                            </div>
                            <div className="bg-slate-950 p-2 rounded-lg">
                              <span className="text-slate-400 block">Overall Score</span>
                              <strong className="text-teal-400 text-sm block">{writingSubmissionScore.scores.overall}%</strong>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-slate-400 block font-bold font-mono text-[9px] uppercase">Critique feedback points</span>
                            <ul className="space-y-1.5 text-[11px] leading-relaxed text-slate-300 pl-4 list-disc">
                              {writingSubmissionScore.suggestions.map((sug, i) => (
                                <li key={i}>{sug}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-indigo-950/30 p-3 rounded-lg border border-indigo-900/40 text-[11px]">
                            <span className="text-teal-300 font-bold block mb-1">🔥 Top Upgraded Sample Phrasing:</span>
                            <p className="whitespace-pre-line text-slate-200 leading-relaxed font-sans italic">{writingSubmissionScore.rewrittenSample}</p>
                          </div>
                        </div>
                      ) : null}

                      <button
                        onClick={handleWritingEvaluate}
                        className="w-full py-2 bg-gradient-to-r from-teal-500 to-indigo-600 font-bold text-slate-150 rounded-xl"
                      >
                        Submit Writing to Grading Agent
                      </button>
                    </div>
                  )}

                </div>
              </div>

            </section>
          </motion.div>
          )}

          {selectedStudentTab === 'games' && (
            <motion.div
              key="tab-games"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* Game Hub Header & Profile Adaptation Status */}
              <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-850 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                      <Gamepad2 className="w-5 h-5 animate-pulse" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 font-display">
                        Grammar Arcade & Parts of Speech Lab
                      </h3>
                      <p className="text-xs text-slate-400">Master word types and sentence structure through fun interactive arcade challenges.</p>
                    </div>
                  </div>
                </div>

                {/* Profile Adaptability Tag */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2 lg:max-w-md">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Sliders className="w-3.5 h-3.5 text-teal-400" />
                    <span>Logged-in Learner: <strong className="text-teal-300">{studentProfile.name}</strong> (Age {studentProfile.age}, {studentProfile.grade})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono font-bold block">Selected Arcade Difficulty:</span>
                    <div className="flex gap-1.5">
                      {[
                        { id: 'junior', label: '🐣 Junior (Ages 6-9)' },
                        { id: 'middle', label: '🔍 POS Detective (Ages 10-14)' },
                        { id: 'senior', label: '⚔️ Grammar Knight (Ages 15+)' }
                      ].map(d => (
                        <button
                          key={d.id}
                          onClick={() => {
                            playSound('click');
                            setGameDifficulty(d.id as any);
                            // Also reset all active game modes to prevent indices crossing
                            setSorterIndex(0);
                            setSorterScore(0);
                            setSorterLives(3);
                            setSorterFeedback(null);
                            setSorterStreak(0);
                            setSorterComplete(false);
                            setDetectiveIndex(0);
                            setDetectiveSelected([]);
                            setDetectiveScore(0);
                            setDetectiveLives(3);
                            setDetectiveFeedback(null);
                            setDetectiveComplete(false);
                            setMadlibsAnswers({});
                            setMadlibsSubmitted(false);
                          }}
                          className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                            gameDifficulty === d.id
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {d.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Game Mode Selector Tabs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: 'sorter',
                    title: 'Word Sorter Arena',
                    desc: 'Sort words into categories. Rack up correct streaks!',
                    icon: Grid,
                    badge: 'Streaks & Multipliers'
                  },
                  {
                    id: 'detective',
                    title: 'Sentence Detective',
                    desc: 'Search for target Parts of Speech hidden in sentences.',
                    icon: Search,
                    badge: 'Visual Click-to-Find'
                  },
                  {
                    id: 'madlibs',
                    title: 'Mad Libs Master',
                    desc: 'Supply grammatical parts of speech to complete hilarious stories.',
                    icon: BookOpen,
                    badge: 'AI Story Playground'
                  }
                ].map(game => {
                  const Icon = game.icon;
                  const isActive = selectedGame === game.id;
                  return (
                    <div
                      key={game.id}
                      onClick={() => {
                        playSound('click');
                        setSelectedGame(game.id as any);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all hover:scale-[1.02] flex items-center justify-between gap-4 ${
                        isActive
                          ? 'bg-teal-950/20 border-teal-500/50 text-teal-300'
                          : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold uppercase tracking-widest font-mono text-amber-400/80">{game.badge}</span>
                        <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                          <Icon className="w-4 h-4 text-inherit" /> {game.title}
                        </h4>
                        <p className="text-[10.5px] leading-relaxed text-slate-400">{game.desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 opacity-50 shrink-0" />
                    </div>
                  );
                })}
              </div>

              {/* ACTIVE GAME PLAYGROUND STAGE */}
              <section className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 min-h-[350px] relative flex flex-col justify-between shadow-sm">
                
                {/* GAME A: WORD SORTER ARENA */}
                {selectedGame === 'sorter' && (
                  <div className="space-y-6">
                    {/* Game stats bar */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-300 font-mono">
                          Score: <strong className="text-amber-400 text-sm">{sorterScore}</strong>
                        </span>
                        <span className="text-xs text-slate-300 font-mono">
                          Streak: <strong className="text-teal-400 text-sm">🔥 {sorterStreak}</strong>
                        </span>
                      </div>
                      
                      {/* Hearts container */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 uppercase font-mono mr-1">Lives:</span>
                        {[1, 2, 3].map(heartId => (
                          <Heart
                            key={heartId}
                            className={`w-4 h-4 ${
                              heartId <= sorterLives
                                ? 'text-rose-500 fill-rose-500 animate-pulse'
                                : 'text-slate-600 fill-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {sorterComplete ? (
                      <div className="py-8 text-center space-y-4 max-w-md mx-auto">
                        <div className="inline-block p-4 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
                          <Award className="w-10 h-10 animate-bounce" />
                        </div>
                        <h4 className="text-md font-bold text-slate-100">Sorter Arena Completed!</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Great job playing! You achieved a final score of <strong className="text-amber-300">{sorterScore} points</strong>. You earned bonus experience points for testing your parts of speech mastery.
                        </p>
                        <div className="pt-2">
                          <button
                            onClick={handleResetSorter}
                            className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all cursor-pointer"
                          >
                            Play Word Sorter Again
                          </button>
                        </div>
                      </div>
                    ) : sorterLives <= 0 ? (
                      <div className="py-8 text-center space-y-4 max-w-md mx-auto">
                        <div className="inline-block p-4 rounded-full bg-rose-500/10 text-rose-400 mb-2">
                          <AlertCircle className="w-10 h-10" />
                        </div>
                        <h4 className="text-md font-bold text-slate-100">Out of Lives!</h4>
                        <p className="text-xs text-slate-400">
                          Do not worry! Learning takes practice and mistakes are just stepping stones. Give it another try to beat your score.
                        </p>
                        <div className="pt-2">
                          <button
                            onClick={handleResetSorter}
                            className="px-5 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl transition-all border border-slate-700 cursor-pointer"
                          >
                            Try Again
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Word Presentation Card */}
                        <div className="text-center py-8 bg-slate-950/60 rounded-xl border border-slate-850 relative overflow-hidden">
                          <div className="absolute top-2 right-3 text-[10px] font-mono text-slate-500">
                            Word {sorterIndex + 1} of {SORTER_POOLS[gameDifficulty].length}
                          </div>
                          
                          {/* Beautiful central floating word */}
                          <motion.h2
                            key={sorterIndex}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-amber-300 to-emerald-400 tracking-wide select-none py-2"
                          >
                            {SORTER_POOLS[gameDifficulty][sorterIndex]?.word}
                          </motion.h2>
                          <p className="text-xs text-slate-400 mt-1">Determine the Part of Speech category of the word above.</p>
                        </div>

                        {/* Interactive Categories Choice Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {(() => {
                            // Render category options based on difficulty
                            const categories = gameDifficulty === 'junior'
                              ? ['noun', 'verb', 'adjective']
                              : gameDifficulty === 'middle'
                              ? ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition']
                              : ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction'];

                            return categories.map(cat => {
                              const isCurrentSelected = sorterFeedback !== null;
                              return (
                                <button
                                  key={cat}
                                  disabled={isCurrentSelected}
                                  onClick={() => handleSorterChoice(cat)}
                                  className={`p-3 rounded-xl border font-bold text-xs capitalize transition-all flex flex-col items-center justify-center gap-1 cursor-pointer select-none ${
                                    isCurrentSelected
                                      ? SORTER_POOLS[gameDifficulty][sorterIndex]?.category === cat
                                        ? 'bg-emerald-500/20 border-emerald-500/80 text-emerald-300 scale-105'
                                        : 'bg-slate-900/40 border-slate-850 text-slate-500 opacity-60'
                                      : 'bg-slate-950/60 hover:bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600 active:scale-95'
                                  }`}
                                >
                                  {cat}
                                </button>
                              );
                            });
                          })()}
                        </div>

                        {/* Feedback Banner with detailed explanation */}
                        {sorterFeedback && (
                          <div className={`p-4 rounded-xl border animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            sorterFeedback.correct
                              ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                              : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                          }`}>
                            <div className="flex gap-2.5 items-start">
                              <span className="text-base mt-0.5">{sorterFeedback.correct ? "✅" : "❌"}</span>
                              <div className="space-y-0.5">
                                <h5 className="text-xs font-bold">{sorterFeedback.correct ? "Excellent Job!" : "Learning Opportunity!"}</h5>
                                <p className="text-[11px] leading-relaxed opacity-90">{sorterFeedback.text}</p>
                              </div>
                            </div>
                            <button
                              onClick={handleNextSorter}
                              className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              Next Word <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* GAME B: SENTENCE DETECTIVE */}
                {selectedGame === 'detective' && (
                  <div className="space-y-6">
                    {/* Game stats bar */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-300 font-mono">
                          Score: <strong className="text-amber-400 text-sm">{detectiveScore}</strong>
                        </span>
                        <span className="text-xs text-slate-300 font-mono">
                          Sentence: <strong className="text-teal-400 text-xs">{detectiveIndex + 1} of {DETECTIVE_POOLS[gameDifficulty].length}</strong>
                        </span>
                      </div>
                      
                      {/* Hearts container */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 uppercase font-mono mr-1">Lives:</span>
                        {[1, 2, 3].map(heartId => (
                          <Heart
                            key={heartId}
                            className={`w-4 h-4 ${
                              heartId <= detectiveLives
                                ? 'text-rose-500 fill-rose-500 animate-pulse'
                                : 'text-slate-600 fill-transparent'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {detectiveComplete ? (
                      <div className="py-8 text-center space-y-4 max-w-md mx-auto">
                        <div className="inline-block p-4 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
                          <Award className="w-10 h-10 animate-bounce" />
                        </div>
                        <h4 className="text-md font-bold text-slate-100">Sentence Detective Completed!</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Great tracking! You achieved an overall score of <strong className="text-amber-300">{detectiveScore} points</strong>. Your grammatical eye is incredibly sharp!
                        </p>
                        <div className="pt-2">
                          <button
                            onClick={handleResetDetective}
                            className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all cursor-pointer"
                          >
                            Play Detective Again
                          </button>
                        </div>
                      </div>
                    ) : detectiveLives <= 0 ? (
                      <div className="py-8 text-center space-y-4 max-w-md mx-auto">
                        <div className="inline-block p-4 rounded-full bg-rose-500/10 text-rose-400 mb-2">
                          <AlertCircle className="w-10 h-10" />
                        </div>
                        <h4 className="text-md font-bold text-slate-100">Game Over!</h4>
                        <p className="text-xs text-slate-400">
                          You ran out of magnifying lenses! Review parts of speech and try again to improve your score.
                        </p>
                        <div className="pt-2">
                          <button
                            onClick={handleResetDetective}
                            className="px-5 py-2 bg-slate-850 hover:bg-slate-800 text-slate-200 font-bold text-xs rounded-xl transition-all border border-slate-700 cursor-pointer"
                          >
                            Try Again
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Prompt and Instructions */}
                        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-850 text-center space-y-1.5">
                          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block font-mono">MISSION PARAMETERS</span>
                          <h4 className="text-sm font-bold text-slate-100">
                            {DETECTIVE_POOLS[gameDifficulty][detectiveIndex]?.prompt}
                          </h4>
                          <p className="text-[10.5px] text-slate-400">
                            Click on the words inside the sentence that match the target Part of Speech.
                          </p>
                        </div>

                        {/* Clickable Words Display sentence */}
                        <div className="p-6 bg-slate-950/40 rounded-xl border border-slate-850/60 text-center">
                          {(() => {
                            const currentItem = DETECTIVE_POOLS[gameDifficulty][detectiveIndex];
                            if (!currentItem) return null;
                            const words = currentItem.sentence.split(' ');
                            return (
                              <div className="flex flex-wrap gap-2 justify-center py-4">
                                {words.map((word, wordIdx) => {
                                  // Clean word for comparison
                                  const clean = word.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
                                  const isSelected = detectiveSelected.includes(clean);
                                  return (
                                    <button
                                      key={wordIdx}
                                      onClick={() => handleDetectiveWordClick(word)}
                                      className={`px-3 py-1.5 text-xs sm:text-sm font-bold rounded-xl border transition-all cursor-pointer ${
                                        isSelected
                                          ? 'bg-teal-500 text-slate-950 border-teal-400 shadow-md scale-105 font-black'
                                          : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-600 hover:bg-slate-800/80'
                                      }`}
                                    >
                                      {word}
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Goal progress indicator */}
                        {(() => {
                          const currentItem = DETECTIVE_POOLS[gameDifficulty][detectiveIndex];
                          if (!currentItem) return null;
                          return (
                            <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                              <span>Target: <strong className="text-teal-400 capitalize">{currentItem.targetPOS}</strong></span>
                              <span>Found: <strong className="text-amber-400">{detectiveSelected.length} / {currentItem.targets.length}</strong></span>
                            </div>
                          );
                        })()}

                        {/* Interactive Feedback Box */}
                        {detectiveFeedback && (
                          <div className={`p-4 rounded-xl border animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            detectiveFeedback.correct
                              ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                              : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                          }`}>
                            <div className="flex gap-2.5 items-start">
                              <span className="text-base mt-0.5">{detectiveFeedback.correct ? "🎉" : "💡"}</span>
                              <div className="space-y-0.5">
                                <h5 className="text-xs font-bold">{detectiveFeedback.correct ? "Correct - Mission Completed!" : "Helper Hint"}</h5>
                                <p className="text-[11px] leading-relaxed opacity-90">{detectiveFeedback.text}</p>
                              </div>
                            </div>
                            {detectiveFeedback.correct && (
                              <button
                                onClick={handleNextDetective}
                                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer shrink-0"
                              >
                                Next Sentence <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* GAME C: MAD LIBS MASTER */}
                {selectedGame === 'madlibs' && (
                  <div className="space-y-6">
                    {(() => {
                      const storyObj = MADLIBS_POOLS[gameDifficulty]?.[madlibsSelectedStory] || MADLIBS_POOLS[gameDifficulty]?.[0];
                      if (!storyObj) return <p className="text-xs text-slate-400">Loading story...</p>;
                      
                      return (
                        <div className="space-y-6">
                          <div className="border-b border-slate-800 pb-3">
                            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block font-bold">Active Story Mode</span>
                            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                              📖 {storyObj.title}
                            </h4>
                          </div>

                          {madlibsSubmitted ? (
                            <div className="space-y-6">
                              <div className="p-6 bg-slate-950/50 rounded-xl border border-slate-800/60 leading-relaxed">
                                {renderMadlibsStory()}
                              </div>
                              
                              <div className="flex items-center justify-between bg-emerald-950/20 p-4 rounded-xl border border-emerald-800/40">
                                <p className="text-[11.5px] text-emerald-300">
                                  🎉 Great storytelling! You earned <strong className="text-amber-300">+40 XP</strong> for completing this grammar challenge.
                                </p>
                                <button
                                  onClick={handleResetMadlibs}
                                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-slate-200 cursor-pointer whitespace-nowrap"
                                >
                                  Write Another Story
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-5">
                              <div className="bg-slate-950/40 p-3.5 rounded-lg border border-slate-850">
                                <p className="text-[11.5px] text-slate-300 leading-relaxed">
                                  Fill in the required parts of speech below. Once all parameters are supplied, we will combine them into an original, humorous, custom AI story!
                                </p>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {storyObj.prompts.map((prompt, pIdx) => (
                                  <div key={pIdx} className="space-y-1.5">
                                    <label className="block text-xs uppercase text-slate-400 font-bold font-mono tracking-wider">
                                      Enter a {prompt}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder={`e.g. ${
                                        prompt === 'noun' ? 'robot, rocket, pizza' :
                                        prompt === 'verb' ? 'fly, devour, whisper' :
                                        prompt === 'adjective' ? 'glowing, massive, scary' :
                                        prompt === 'adverb' ? 'stealthily, wildly' :
                                        prompt === 'preposition' ? 'inside, atop' : 'although, but'
                                      }`}
                                      value={madlibsAnswers[prompt] || ''}
                                      onChange={(e) => handleMadlibsChange(prompt, e.target.value)}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500/50"
                                    />
                                  </div>
                                ))}
                              </div>

                              <div className="pt-2 flex justify-end">
                                <button
                                  onClick={handleMadlibsSubmit}
                                  disabled={storyObj.prompts.some(p => !madlibsAnswers[p]?.trim())}
                                  className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5 shadow-sm"
                                >
                                  <Sparkles className="w-3.5 h-3.5" /> Generate Completed Story
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </section>
                
                {/* Visual Rewards & Achievements Banner */}
                <div className="mt-4 p-4 bg-gradient-to-r from-amber-500/5 to-teal-500/5 rounded-xl border border-slate-850/60 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Gain up to <strong>100 XP</strong> per arcade game set completed. Keep your streak alive!</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
                    <Flame className="w-3.5 h-3.5 text-rose-500" />
                    <span>Streak multiplier: <strong className="text-rose-400">{studentProfile.streak} days</strong></span>
                  </div>
                </div>
              </motion.div>
          )}

          </motion.div>
        )}

        {/* ====================================================================== */}
        {/* VIEW 2: TEACHER DASHBOARD                                             */}
        {/* ====================================================================== */}
        {currentRole === 'teacher' && (
          <motion.div
            key="teacher"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-8 font-sans"
          >
            
            {/* Direct Visual Analytics top segment for Teachers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-slate-100">
              
              {/* Classroom Average Progress Chart */}
              <div className={`lg:col-span-2 ${currentTheme.card} p-6 rounded-2xl border ${currentTheme.accentBorder || 'border-transparent'} space-y-4`}>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <TrendingUp className={`w-4 h-4 ${currentTheme.accentText}`} /> Class-Wide English Skills Progress (Past Month Growth)
                  </h3>
                  <p className="text-xs text-slate-400">Visualizes spelling precision, spoken pronunciation accuracy, and student retention rates under AI tutor supervision.</p>
                </div>
                <div className="pt-2">
                  <TeacherClassChart theme={currentTheme} />
                </div>
              </div>

              {/* Class Diagnostics summary panel */}
              <div className={`${currentTheme.card} p-6 rounded-2xl border ${currentTheme.accentBorder || 'border-transparent'} flex flex-col justify-between space-y-4`}>
                <div className="space-y-3">
                  <span className="text-[10px] text-fuchsia-400 uppercase font-mono tracking-widest font-bold">Class Cognitive Diagnostics</span>
                  <h4 className="text-sm font-bold">Accent & Concord Trends</h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-indigo-950/25 border border-indigo-900/30 rounded-xl space-y-1">
                      <strong className="text-indigo-300 block">✓ Key Focus Area Complete</strong>
                      <p className="text-[11px] text-slate-300">Connected students showed a 12% rise in Airport Check-in spoken confidence after daily intonation tasks.</p>
                    </div>

                    <div className="p-3 bg-amber-950/25 border border-amber-900/30 rounded-xl space-y-1">
                      <strong className="text-amber-300 block">⚠ Common Interference Mistake</strong>
                      <p className="text-[11px] text-slate-300">8 students struggle with irregular past simple Concord verbs. AI recommended homework sent.</p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-black/10 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">Average Classroom Rating</span>
                  <strong className="text-md text-emerald-400">CEFR B2 Target (86%)</strong>
                </div>
              </div>

            </div>

            <div className={`bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-4`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Users className="w-6 h-6 text-indigo-400" /> Managed School Classrooms (20 Teachers Connected)
                  </h2>
                  <p className="text-xs text-slate-400">Classroom monitors, student speaking timers, grade charts, and report download links.</p>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={teacherSearch}
                    onChange={e => setTeacherSearch(e.target.value)}
                    placeholder="Search from 100 students..."
                    className="bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-xs w-64"
                  />
                </div>
              </div>

              {/* Student progress collection table */}
              <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-3.5">Student Name</th>
                      <th className="p-3.5">Assigned Class</th>
                      <th className="p-3.5">Active XP</th>
                      <th className="p-3.5">Lvl / Streak</th>
                      <th className="p-3.5">Spoken Mins</th>
                      <th className="p-3.5">Average Scores (Pron / Gram / Voc)</th>
                      <th className="p-3.5">Last Logged Action</th>
                      <th className="p-3.5 text-center">Diagnostics</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {studentsList
                      .filter(s => s.name.toLowerCase().includes(teacherSearch.toLowerCase()))
                      .slice(0, 10)
                      .map((student) => (
                        <tr key={student.id} className="hover:bg-slate-900/60 transition-colors">
                          <td className="p-3.5 font-bold text-slate-200">{student.name}</td>
                          <td className="p-3.5 font-mono text-zinc-400">{student.level} Level</td>
                          <td className="p-3.5 text-teal-300 font-bold">{student.xp} XP</td>
                          <td className="p-3.5 text-slate-200">
                            Lvl {Math.floor(student.xp / 500) + 1} / <span className="text-orange-400">🔥 {student.streak}d</span>
                          </td>
                          <td className="p-3.5 text-slate-300 font-bold">{student.speakingTimeMins} Mins</td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2">
                              <span className="bg-green-950 text-green-300 px-1.5 py-0.5 rounded text-[10px]">Pron: {student.averageScores.pronunciation}%</span>
                              <span className="bg-blue-950 text-blue-300 px-1.5 py-0.5 rounded text-[10px]">Gram: {student.averageScores.grammar}%</span>
                              <span className="bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded text-[10px]">Voc: {student.averageScores.vocabulary}%</span>
                            </div>
                          </td>
                          <td className="p-3.5 text-slate-400 italic font-mono text-[10.5px]">{student.recentActivity}</td>
                          <td className="p-3.5 text-center">
                            <button
                              onClick={() => {
                                setTeacherSelectedStudent(student);
                                // Set preset roadmap for teacher review
                              }}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-[10px] text-white font-semibold"
                            >
                              Review Submission
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {/* Selection Student Review Modal simulated */}
              {teacherSelectedStudent && (
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="text-md font-bold text-slate-100">Direct Review: {teacherSelectedStudent.name}</h4>
                      <p className="text-xs text-slate-400">CEFR Diagnostics: Upper Intermediate • Academic Goals focus</p>
                    </div>
                    <button
                      onClick={() => setTeacherSelectedStudent(null)}
                      className="p-1 text-slate-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-3">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block font-mono">Performance Metric</span>
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-xs text-slate-300 mb-1">
                            <span>Pronunciation Accuracy</span>
                            <strong>{teacherSelectedStudent.averageScores.pronunciation}%</strong>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-teal-400 h-full" style={{ width: `${teacherSelectedStudent.averageScores.pronunciation}%` }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-slate-300 mb-1">
                            <span>Grammar Mechanics</span>
                            <strong>{teacherSelectedStudent.averageScores.grammar}%</strong>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-purple-400 h-full" style={{ width: `${teacherSelectedStudent.averageScores.grammar}%` }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-slate-300 mb-1">
                            <span>Lexicon Density</span>
                            <strong>{teacherSelectedStudent.averageScores.vocabulary}%</strong>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-yellow-400 h-full" style={{ width: `${teacherSelectedStudent.averageScores.vocabulary}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-2 text-xs">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block font-mono">Teacher Assumed Homework Assignments</span>
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-950 text-teal-600 text-xs" />
                          <span>Assign Custom Reading passage check task #25</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-950 text-teal-600 text-xs" />
                          <span>Required Spoken Intonation Audio homework</span>
                        </label>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" className="rounded border-slate-700 bg-slate-950 text-teal-600 text-xs" />
                          <span>Assign Airport Airport conversation roleplay scenario</span>
                        </label>
                      </div>

                      <button
                        onClick={() => {
                          alert(`Successfully pushed updated assignments to ${teacherSelectedStudent.name}'s daily dashboard!`);
                        }}
                        className="mt-4 px-3 py-1.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-[10px] rounded-lg"
                      >
                        Push Assigned Tasks
                      </button>
                    </div>

                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 space-y-3">
                      <span className="text-xs text-slate-400 font-bold block mb-1 uppercase tracking-wider font-mono">Recent Student Submission Speech Draft</span>
                      <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded border border-slate-800 italic leading-relaxed">
                        "I would like to purchase ticket to London today. Here are my baggages. Is there some delay inside terminal?"
                      </p>
                      
                      <div className="text-xs space-y-2">
                        <span className="text-slate-400 block font-mono text-[9px] uppercase">Review feedback:</span>
                        <p className="text-yellow-400">Phonemic transcription indicates minor interference with short vowels. The student completed this with B1 accuracy.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}

        {/* ====================================================================== */}
        {/* VIEW 3: PARENT DASHBOARD                                              */}
        {/* ====================================================================== */}
        {currentRole === 'parent' && (
          <motion.div
            key="parent"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-8 font-sans"
          >
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Heart className="w-6 h-6 text-red-400" /> Parent Daily performance Tracker
                  </h2>
                  <p className="text-xs text-slate-400">Receive alerts, monitor active study goals in real-time, and download study records.</p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Select child account:</span>
                  <select
                    value={parentActiveKid.id}
                    onChange={e => {
                      const matched = PARENT_KIDS.find(k => k.id === e.target.value);
                      if (matched) setParentActiveKid(matched);
                    }}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-100"
                  >
                    <option value="std_1000">Aarav Sharma (Grade 7)</option>
                    <option value="std_1003">Sai Teja (Grade 6)</option>
                  </select>
                </div>
              </div>

              {/* Alert Notification section */}
              {parentReportAlert && (
                <div className="p-4 bg-orange-950/20 border border-orange-950 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-orange-400 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <strong className="text-orange-400 block font-sans">Parent Alert: Weekly Intonation Goal Pending</strong>
                      <p className="text-slate-300">
                        Aarav is doing perfectly in Grammar exercises, but has missed the weekly intonation spoken lab goals in the airport check-in scenario twice. Recommend speaking homework.
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setParentReportAlert(false)} className="text-slate-400 hover:text-white text-xs">Dismiss</button>
                </div>
              )}

              {/* Longitudinal Performance Growth Wave */}
              <div className={`${currentTheme.card} p-6 rounded-2xl border ${currentTheme.accentBorder || 'border-transparent'} space-y-4 text-slate-100`}>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <TrendingUp className={`w-4 h-4 ${currentTheme.accentText}`} /> Child English Mastery & Growth Trajectory {parentActiveKid ? `(${parentActiveKid.name})` : ''}
                  </h3>
                  <p className="text-xs opacity-75">Demonstrates conversational and accent score metrics gathered from the live speaking scenarios and writing assessments.</p>
                </div>
                <div className="pt-2">
                  <ParentProgressChart theme={currentTheme} studentScores={parentActiveKid?.recentScores || []} />
                </div>
              </div>

              {/* Overview progress cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Score breakdown chart */}
                <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-4">
                  <span className="text-xs text-slate-400 font-bold uppercase font-mono tracking-wider">Report Assessment Grades (This Month)</span>
                  
                  <div className="space-y-3 pt-2">
                    {parentActiveKid.recentScores.map((score, idx) => (
                      <div key={idx} className="space-y-1 text-xs">
                        <div className="flex justify-between text-slate-300">
                          <span>{score.label} ({score.date})</span>
                          <strong className="text-teal-400 font-mono">{score.score}% Marks</strong>
                        </div>
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-teal-400 h-full" style={{ width: `${score.score}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Study Time details */}
                <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-4 text-xs">
                  <span className="text-xs text-slate-400 font-bold uppercase font-mono tracking-wider">Daily Attendance & study duration</span>
                  
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="bg-slate-950 p-3 rounded-lg">
                        <span className="text-slate-400 block text-[10px] uppercase">Study Time Today</span>
                        <strong className="text-lg text-slate-200 mt-1 block">{parentActiveKid.studyTimeToday} Minutes</strong>
                      </div>
                      <div className="bg-slate-950 p-3 rounded-lg">
                        <span className="text-slate-400 block text-[10px] uppercase font-mono">Present Rate</span>
                        <strong className="text-lg text-emerald-400 mt-1 block">{parentActiveKid.attendance}</strong>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase">Goals fulfillment status</span>
                      <p className="text-slate-300 font-sans">{parentActiveKid.goalsStatus}</p>
                    </div>
                  </div>
                </div>

                {/* Strengths & Actionable recommendations */}
                <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-4 text-xs">
                  <span className="text-xs text-slate-400 font-bold uppercase font-mono tracking-wider">Language Acquisition strengths</span>
                  
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      {parentActiveKid.strengths.map((str, idx) => (
                        <div key={idx} className="flex items-start gap-1 text-slate-300">
                          <span className="text-emerald-400 mt-0.5">✓</span>
                          <span>{str}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-800 pt-3.5 space-y-1.5">
                      <span className="text-[10px] text-indigo-300 uppercase block font-bold font-mono">AI Coach Next Activity Recommended:</span>
                      <p className="text-slate-300 bg-slate-950 p-2.5 rounded italic">"{parentActiveKid.nextActivityRecommended}"</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* ====================================================================== */}
        {/* VIEW 4: ADMINISTRATOR SETTINGS                                        */}
        {/* ====================================================================== */}
        {currentRole === 'admin' && (
          <motion.div
            key="admin"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-8 font-sans"
          >
            
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Settings configuration sidebar */}
              <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-4 text-xs">
                <span className="text-xs font-bold text-teal-300 font-mono tracking-wider uppercase block">Orchestration Parameters</span>
                
                <div className="space-y-3 select-none">
                  <div>
                    <label className="block text-slate-400 mb-1">Target Generative Model API</label>
                    <select
                      value={aiHyperparameters.model}
                      onChange={e => setAiHyperparameters(prev => ({ ...prev, model: e.target.value }))}
                      className="bg-slate-950 border border-slate-700 text-slate-200 p-2 rounded w-full"
                    >
                      <option value="gemini-3.5-flash">Gemini 3.5 Flash (Optimized Speed)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Extreme Syntactic analysis)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">STT Interruption Sensitivity</label>
                    <select
                      value={aiHyperparameters.interruptionSensitivity}
                      onChange={e => setAiHyperparameters(prev => ({ ...prev, interruptionSensitivity: e.target.value }))}
                      className="bg-slate-950 border border-slate-700 text-slate-200 p-2 rounded w-full"
                    >
                      <option value="Low">Low - Strict terminal pauses</option>
                      <option value="Medium">Medium - Standard flow</option>
                      <option value="High">High - Immediate speech interrupt trigger</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Native Language explanatory guidance intensity</label>
                    <select
                      value={aiHyperparameters.nativeGuidanceIntensity}
                      onChange={e => setAiHyperparameters(prev => ({ ...prev, nativeGuidanceIntensity: e.target.value }))}
                      className="bg-slate-950 border border-slate-700 text-slate-200 p-2 rounded w-full"
                    >
                      <option value="Low">Low - Pure English immersion</option>
                      <option value="Medium">Medium - Explain rules in native language on mistake</option>
                      <option value="High">High - Complete dual-language translations on all paragraphs</option>
                    </select>
                  </div>

                  <button
                    onClick={() => {
                      alert("Successfully redeployed AI hyperparameter changes to active student containers!");
                    }}
                    className="w-full py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:opacity-90 font-bold rounded text-slate-950"
                  >
                    Assess & Save Parameters
                  </button>
                </div>
              </div>

              {/* System Stats monitor */}
              <div className="lg:col-span-2 bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-6">
                <div>
                  <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-400" /> Platform Infrastructure Logs & Health
                  </h3>
                  <p className="text-xs text-slate-400">Live platform requests audit trails, memory consumption rate, and database synchronization state.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block">Connected Students</span>
                    <strong className="text-lg text-slate-200 block mt-1">{adminStats.totalUsers} Students</strong>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block">Dynamic Lessons Count</span>
                    <strong className="text-lg text-indigo-400 block mt-1">{adminStats.activeLessons} Lessons</strong>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block">AI Requests (24h)</span>
                    <strong className="text-lg text-teal-300 block mt-1">{adminStats.aiRequestsToday} Queries</strong>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono block">System SLA Uptime</span>
                    <strong className="text-lg text-emerald-400 block mt-1">{adminStats.platformUptime}</strong>
                  </div>
                </div>

                {/* Traffic Load Visual Graph */}
                <div className="space-y-2 border-t border-slate-850/80 pt-4 text-slate-100">
                  <span className="text-xs font-bold text-slate-300 block flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-teal-400 font-bold" /> System Traffic Intensity & Concurrent Session Volatility
                  </span>
                  <p className="text-[11px] text-slate-400">Live request concurrency and token usage telemetry mapped hour-by-hour across production nodes.</p>
                  <div className="py-2 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
                    <AdminRequestsChart theme={currentTheme} />
                  </div>
                </div>

                {/* Audit trail list */}
                <div className="space-y-3">
                  <span className="text-xs block font-bold text-slate-300">Live request audit checks:</span>
                  
                  <div className="space-y-2 bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[11px] h-44 overflow-y-auto">
                    {RECENT_SYSTEM_LOGS.map((log) => (
                      <div key={log.id} className="flex justify-between border-b border-slate-900 pb-2 last:border-0 last:pb-0">
                        <span className="text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <strong className="text-teal-400 font-sans">{log.action}</strong>
                        <span className="text-slate-300">{log.user} ({log.role})</span>
                        <span className="bg-emerald-950 text-emerald-300 font-bold rounded px-1 text-[9px]">{log.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </section>

          </motion.div>
        )}

        {/* ====================================================================== */}
        {/* VIEW 5: ARCHITECTURE & DETAILED TECH SPECS                             */}
        {/* ====================================================================== */}
        {currentRole === 'architecture' && (
          <motion.div
            key="architecture"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-8 text-xs font-sans"
          >
            
            {/* Top overview of complex micro-service patterns */}
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-4">
              <h2 className="text-lg font-bold text-teal-300 flex items-center gap-2">
                <Database className="w-6 h-6 text-indigo-400" /> Platform Architecture & Multi-Agent Framework
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                EnglishAI Tutor utilizes a decoupled, real-time microservice architecture designed to execute on Google Cloud, combining Node/Express backend layers with specialized, state-coupled LLM agents using the @google/genai SDK wrapper.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-indigo-400 font-bold block">1. Decoupled Context orchestration</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Rather than stateless API calls, user inputs pass through a central context orchestration memory pool containing the student's historical lexical performance, accent parameters, and CEFR roadmap checklists.
                  </p>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-indigo-400 font-bold block">2. Phonemical Speech Verification</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Spoken recordings are mapped phonetic-by-phonetic against the target script by a Pronunciation Coach Agent, scoring stresses, stops, and intonations dynamically.
                  </p>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-indigo-400 font-bold block">3. Leitner Retention Algorithms</span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Flashcard scheduling leverages spaced-repetition logic where mastery vectors adjust on-demand depending on immediate feedback, preventing lexical decay.
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Diagrams representation in text */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* ER DIAGRAM & SCHEMA DATA WRAPPER */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <h3 className="text-md font-bold text-yellow-400 font-mono">1. RELATIONAL DATABASE ER SCHEMA</h3>
                
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 h-96 overflow-y-auto">
                  <pre className="text-[11px] text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
{`-- Relational PostgreSQL Schema design for EnglishAI Tutor SaaS platform
-- Designed with optimal spatial index structures

CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  email VARCHAR(128) UNIQUE NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_profile (
  user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
  age INTEGER NOT NULL,
  grade_class VARCHAR(64),
  country VARCHAR(64),
  native_language VARCHAR(64) NOT NULL,
  target_level VARCHAR(32) NOT NULL DEFAULT 'Intermediate',
  study_goal_minutes INTEGER DEFAULT 20,
  xp_cumulative INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id)
);

CREATE TABLE active_lessons (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(128) NOT NULL,
  category VARCHAR(32) NOT NULL, -- 'grammar','speaking',etc.
  difficulty VARCHAR(32) NOT NULL,
  rules_sheet TEXT[],
  lesson_content JSONB
);

CREATE TABLE student_completed_lessons (
  student_id VARCHAR(64) REFERENCES users(id),
  lesson_id VARCHAR(64) REFERENCES active_lessons(id),
  score INTEGER,
  xp_earned INTEGER,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, lesson_id)
);

CREATE TABLE conversations (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) REFERENCES users(id),
  scenario_tag VARCHAR(128) NOT NULL,
  audio_url TEXT,
  transcription TEXT,
  corrections JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pronunciation_records (
  id VARCHAR(64) PRIMARY KEY,
  student_id VARCHAR(64) REFERENCES users(id),
  target_text TEXT NOT NULL,
  pron_score INTEGER,
  fluency_score INTEGER,
  intonation_score INTEGER,
  speed_wpm INTEGER,
  word_breakdown JSONB,
  improvement_feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vocabulary_mastery (
  student_id VARCHAR(64) REFERENCES users(id),
  word VARCHAR(128) NOT NULL,
  mastery_percentage INTEGER DEFAULT 0,
  repetition_due DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, word)
);

-- CREATE INDEX ON FOREIGN KEYS FOR QUERY SPEED
CREATE INDEX idx_conversations_student ON conversations(student_id);
CREATE INDEX idx_pron_student ON pronunciation_records(student_id);
CREATE INDEX idx_vocab_due ON vocabulary_mastery(repetition_due);`}
                  </pre>
                </div>
              </div>

              {/* MULTI-AGENT ORCHESTRATION ARCHITECTURE DIAGRAM */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <h3 className="text-md font-bold text-teal-300 font-mono">2. MULTI-AGENT FLOW DIAGRAM & SPEC</h3>
                
                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-slate-350 leading-relaxed font-mono text-[10.5px] space-y-4">
                  <div className="p-3 bg-slate-900 rounded border border-slate-800 text-[10px]">
                    <span className="text-teal-400 block mb-1">CENTRAL ORCHESTRATION MEMORY LAYER</span>
                    The Orchestrator maintains state: (CEFR Level Target, Native phonetic traits, Spaced repetition due tags).
                  </div>

                  <div className="space-y-2 pl-4 border-l-2 border-indigo-700">
                    <p>
                      <strong className="text-indigo-300">1. Student Coach Agent:</strong> Inspects login frequency, calculated progress scores, maps gamification metrics, and updates streaks.
                    </p>
                    <p>
                      <strong className="text-indigo-300">2. Pronunciation Agent:</strong> Analyzes audio inputs phoneme-by-phoneme. Computes speech pauses to isolate accent traits.
                    </p>
                    <p>
                      <strong className="text-indigo-300">3. Grammar Agent:</strong> Triggers on chat/essay input. Detects subject-verb concord, tense mistakes, and formats a corrected equivalent.
                    </p>
                    <p>
                      <strong className="text-indigo-300">4. Vocabulary Agent:</strong> Leverages Spaced Repetition card dates; suggests synonyms, antonyms, and translates regional target vernacular (e.g. Hindi, Telugu).
                    </p>
                    <p>
                      <strong className="text-indigo-300">5. Assessment Agent:</strong> Generates dynamic placement quizzes on-the-fly and scores student comprehension answers.
                    </p>
                  </div>

                  <div className="p-3 bg-indigo-950/20 rounded border border-indigo-900/40 text-[10px]">
                    <span className="text-indigo-300 font-bold block mb-1">DEVOPS STACK:</span>
                    Dockerized microservices running on Google Cloud Run containers. Cloud persistent storage handles audio audio uploads. Redis coordinates ephemeral Leitner queues.
                  </div>
                </div>
              </div>

            </div>

            {/* Quick Developer Guide */}
            <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700/40 space-y-4">
              <span className="text-xs font-bold text-yellow-400 uppercase font-mono tracking-wider">Platform Installation & Scaling Guide</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[11px] leading-relaxed text-slate-300">
                <div className="space-y-2">
                  <strong className="text-slate-100 block">How to run local developer setup:</strong>
                  <pre className="bg-slate-950 p-2.5 rounded font-mono text-[10px] text-teal-300">
{`# 1. Clone matching project files and locate environment credentials
# 2. Complete install commands
npm install

# 3. Spin up express node service & local dev proxies
npm run dev

# 4. Compile optimized web distribution bundles
npm run build`}
                  </pre>
                </div>

                <div className="space-y-2">
                  <strong className="text-slate-100 block font-sans">Enterprise scale strategies on Cloud Run:</strong>
                  <ul className="space-y-1.5 pl-4 list-disc">
                    <li>Leverage autoscale thresholds setting min-instances to 1 for latency elimination.</li>
                    <li>Utilize Cloud CDN for rapid local caching of vocabulary phoneme pronunciation assets.</li>
                    <li>Employ PostgreSQL Read-Replicas to insulate classroom teachers loading massive lists from active student speech queries.</li>
                  </ul>
                </div>
              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </main>

      {/* Global CSS style transitions and decorative footer */}
      <footer className="w-full px-4 sm:px-6 lg:px-8 py-8 border-t border-slate-800/90 text-center text-xs opacity-75 space-y-2 select-none">
        <p>© 2026 EnglishAI Tutor SaaS Ecosystem Inc. All rights reserved.</p>
        <p className="font-mono text-[10px]">Built using Google AI Studio Build & React 19 Engine. Safe mock-fallbacks active.</p>
      </footer>

    </div>
  );
}
