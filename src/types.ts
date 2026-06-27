export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface StudentProfile {
  name: string;
  age: number;
  grade: string;
  country: string;
  nativeLanguage: string;
  timeZone: string;
  currentLevel: 'Beginner' | 'Elementary' | 'Intermediate' | 'Upper Intermediate' | 'Advanced';
  goals: string[];
  goalsCustom?: string;
  dailyStudyGoal: number; // in minutes
  weeklyStudyGoal: number; // in hours
  preferredStyle: 'interactive' | 'visual' | 'auditory' | 'structured';
  preferredTime: 'morning' | 'afternoon' | 'evening';
  xp: number;
  level: number;
  streak: number;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface AIAnalysisOutput {
  learnerProfile: string;
  strengths: string[];
  weaknesses: string[];
  roadmap: string[];
  cefrMapping: string;
}

export interface Lesson {
  id: string;
  title: string;
  category: 'grammar' | 'vocabulary' | 'reading' | 'speaking' | 'writing';
  difficulty: 'Beginner' | 'Elementary' | 'Intermediate' | 'Upper Intermediate' | 'Advanced';
  description: string;
  xpValue: number;
  completed?: boolean;
  content: {
    dialogue?: Array<{ speaker: string; text: string; translation?: string }>;
    vocabulary?: Array<{ word: string; meaning: string; phonetic: string; partOfSpeech: string; example: string; translation?: string }>;
    grammarRules?: string[];
    passage?: string;
    exercises: Array<{
      id: string;
      type: 'multiple-choice' | 'fill-in-the-blank' | 'pronounce' | 'write';
      question: string;
      options?: string[];
      correctAnswer: string;
      hint?: string;
    }>;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  audioUrl?: string;
  timestamp: string;
  corrections?: {
    original: string;
    corrected: string;
    explanation: string;
  }[];
}

export interface PronunciationScore {
  pronunciation: number; // 0-100
  fluency: number;
  confidence: number;
  intonation: number;
  stress: number;
  speed: number; // WPM
  words: {
    word: string;
    score: number;
    phonemes?: { text: string; score: number }[];
  }[];
  improvementTip: string;
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  errorCategory: string; // Tenses, Articles, Prepositions, etc.
  explanation: string;
  ruleExplained: string;
  practiceExercise: {
    prompt: string;
    choices: string[];
    answer: string;
  };
}

export interface VocabWord {
  word: string;
  partOfSpeech: string;
  meaning: string;
  phonetic: string;
  synonyms: string[];
  antonyms: string[];
  examples: string[];
  illustrationPrompt?: string;
  spacedRepetitionDate?: string;
  masteryScore: number; // 0-100
  level: 'Beginner' | 'Elementary' | 'Intermediate' | 'Upper Intermediate' | 'Advanced';
  translation?: string;
}

export interface WritingSubmission {
  id: string;
  title: string;
  type: 'essay' | 'email' | 'report' | 'creative';
  text: string;
  scores: {
    grammar: number;
    vocabulary: number;
    coherence: number;
    clarity: number;
    structure: number;
    tone: number;
    overall: number;
  };
  suggestions: string[];
  rewrittenSample: string;
  improvementPlan: string[];
}

export interface ReadingProgress {
  passageId: string;
  title: string;
  wordCount: number;
  timeSpent: number; // seconds
  wpm: number;
  accuracy: number;
  comprehensionScore: number;
  submittedAnswers: Record<string, string>;
}

export interface TeacherStudent {
  id: string;
  name: string;
  level: string;
  xp: number;
  completedLessonsCount: number;
  writingSubmissionsCount: number;
  speakingTimeMins: number;
  averageScores: {
    pronunciation: number;
    grammar: number;
    vocabulary: number;
    writing: number;
  };
  streak: number;
  recentActivity: string;
}

export interface ParentKid {
  id: string;
  name: string;
  studyTimeToday: number; // mins
  attendance: string; // "100%" or similar
  goalsStatus: string;
  strengths: string[];
  recentScores: { date: string; score: number; label: string }[];
  weeklyXP: number;
  nextActivityRecommended: string;
}

export interface PlatformSystemLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  role: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
}
