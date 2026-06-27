import React from 'react';
import { motion } from 'motion/react';
import { 
  Award, Mic, PenTool, BookMarked, BookOpen, Sparkles, Clock, TrendingUp, User, Sliders, RefreshCw 
} from 'lucide-react';
import { StudentProfile, AIAnalysisOutput } from '../types';
import { GamifiedWeeklyProgressChart } from './DashboardCharts';

interface OnboardingForm {
  name: string;
  age: number;
  grade: string;
  country: string;
  nativeLanguage: string;
  timeZone: string;
  currentLevel: any;
  goals: string[];
  goalsCustom: string;
  dailyStudyGoal: number;
  weeklyStudyGoal: number;
  preferredStyle: any;
  preferredTime: any;
}

interface GamifiedDashboardProps {
  studentProfile: StudentProfile;
  onboardingAnalysis: AIAnalysisOutput | null;
  isOnboarded: boolean;
  setIsOnboarded: (val: boolean) => void;
  onboardingForm: OnboardingForm;
  setOnboardingForm: React.Dispatch<React.SetStateAction<OnboardingForm>>;
  onboardingLoading: boolean;
  handleOnboardingSubmit: (e: React.FormEvent) => void;
  setSelectedStudentTab: (tab: 'dashboard' | 'lessons' | 'conversation' | 'pronunciation' | 'grammar' | 'vocab' | 'reading' | 'games') => void;
  handleStudyRecommendLesson: (roadmapTitle: string) => void;
  currentTheme: any;
}

export function GamifiedDashboard({
  studentProfile,
  onboardingAnalysis,
  isOnboarded,
  setIsOnboarded,
  onboardingForm,
  setOnboardingForm,
  onboardingLoading,
  handleOnboardingSubmit,
  setSelectedStudentTab,
  handleStudyRecommendLesson,
  currentTheme,
}: GamifiedDashboardProps) {
  return (
    <div className="space-y-6">
      {/* 1. EMILY'S WELCOME BANNER (GORGEOUS GAMIFIED HEADER CARD) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-sky-400 via-sky-500 to-indigo-600 rounded-3xl p-6 text-white shadow-xl border border-sky-300/30">
        {/* Decorative clouds in background */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left: Avatar with headphones + Greeting */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            {/* Interactive CSS Avatar with Headphones */}
            <div className="relative w-20 h-20 rounded-full bg-amber-100 border-4 border-white shadow-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
              {/* Kid character representation */}
              <div className="absolute top-2 w-12 h-12 bg-amber-200 rounded-full"></div>
              {/* Eyes */}
              <div className="absolute top-6 left-6 w-2 h-2 bg-slate-800 rounded-full"></div>
              <div className="absolute top-6 right-6 w-2 h-2 bg-slate-800 rounded-full"></div>
              {/* Smile */}
              <div className="absolute top-8 left-1/2 -translate-x-1/2 w-4 h-2 border-b-2 border-slate-800 rounded-full"></div>
              {/* Hair */}
              <div className="absolute top-0 w-full h-5 bg-amber-800"></div>
              <div className="absolute top-2 -left-1 w-4 h-8 bg-amber-800 rounded-r-md"></div>
              <div className="absolute top-2 -right-1 w-4 h-8 bg-amber-800 rounded-l-md"></div>
              {/* Shiny Blue Headphones overlay */}
              <div className="absolute inset-x-2 top-1 h-3 border-t-4 border-sky-600 rounded-t-full"></div>
              <div className="absolute left-2 top-5 w-3 h-5 bg-sky-600 rounded-l-lg border border-sky-400"></div>
              <div className="absolute right-2 top-5 w-3 h-5 bg-sky-600 rounded-r-lg border border-sky-400"></div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight font-display drop-shadow-sm">
                  Welcome Back, {studentProfile.name}!
                </h2>
                <span className="bg-amber-400/90 text-amber-950 font-bold text-[10px] uppercase px-2 py-0.5 rounded-full shadow-sm animate-bounce">
                  Day {studentProfile.streak} 🔥
                </span>
              </div>
              <p className="text-sky-100 text-xs font-medium flex items-center justify-center sm:justify-start gap-1">
                <span>Level: <strong className="text-white capitalize">{studentProfile.currentLevel}</strong></span>
                <span className="opacity-50">•</span>
                <span>XP: <strong className="text-white">{studentProfile.xp}</strong></span>
              </p>
              {/* Stats mini badge */}
              <div className="flex items-center gap-3 mt-1.5 justify-center sm:justify-start">
                <span className="bg-sky-950/40 px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1">
                  🪙 {studentProfile.xp} XP
                </span>
                <span className="bg-sky-950/40 px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1">
                  📅 Day {studentProfile.streak} Streak
                </span>
              </div>
            </div>
          </div>

          {/* Right: Dialogue prompt bubble + Start button */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            {/* Character dialogue bubble */}
            <div className="relative bg-white text-slate-800 px-4 py-2.5 rounded-2xl shadow-md text-xs font-bold max-w-xs flex items-center gap-2">
              {/* Little anime buddy avatar */}
              <div className="w-7 h-7 rounded-full bg-blue-100 flex-shrink-0 relative overflow-hidden border border-blue-200">
                <div className="absolute top-1 w-5 h-5 bg-blue-200 rounded-full left-1"></div>
                {/* Cute headphones */}
                <div className="absolute top-2 left-1 w-1.5 h-3 bg-indigo-500 rounded-full"></div>
                <div className="absolute top-2 right-1 w-1.5 h-3 bg-indigo-500 rounded-full"></div>
                <div className="absolute top-1 inset-x-2 h-1 border-t-2 border-indigo-500 rounded-t-full"></div>
                <div className="absolute top-3.5 left-2 w-3 h-1.5 bg-rose-400 rounded-full"></div>
              </div>
              <div>
                <p className="leading-tight text-slate-900">Ready for our lesson?</p>
                <span className="text-[9px] text-indigo-500 font-semibold block">5-Min Focus</span>
              </div>
              {/* Triangle arrow for bubble */}
              <div className="absolute bottom-1/2 translate-y-1/2 -right-2 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[8px] border-l-white hidden sm:block"></div>
            </div>

            {/* Start Lesson Button */}
            <button
              onClick={() => setSelectedStudentTab('lessons')}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-sm rounded-2xl shadow-xl hover:shadow-amber-500/20 active:scale-95 transition-all cursor-pointer text-center whitespace-nowrap"
            >
              Start Lesson 🚀
            </button>
          </div>
        </div>
      </div>

      {/* 2. TOP TOPIC CATEGORY PROGRESS CARDS (MOCKUP INSPIRED) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: 'pronunciation',
            label: 'Speaking',
            percent: 82,
            icon: Mic,
            desc: 'Pronunciation Accent',
            colorClass: 'from-blue-500 to-indigo-600 shadow-blue-500/10 hover:shadow-blue-500/20',
            iconBg: 'bg-white/15'
          },
          {
            id: 'grammar',
            label: 'Grammar',
            percent: 76,
            icon: PenTool,
            desc: 'Syntax & Construction',
            colorClass: 'from-emerald-500 to-teal-600 shadow-emerald-500/10 hover:shadow-emerald-500/20',
            iconBg: 'bg-white/15'
          },
          {
            id: 'vocab',
            label: 'Vocabulary',
            percent: 68,
            icon: BookMarked,
            desc: 'Word Retention Vault',
            colorClass: 'from-purple-500 to-violet-600 shadow-purple-500/10 hover:shadow-purple-500/20',
            iconBg: 'bg-white/15'
          },
          {
            id: 'reading',
            label: 'Reading',
            percent: 85,
            icon: BookOpen,
            desc: 'Speed & Comprehension',
            colorClass: 'from-pink-500 to-rose-600 shadow-pink-500/10 hover:shadow-pink-500/20',
            iconBg: 'bg-white/15'
          }
        ].map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.id}
              onClick={() => setSelectedStudentTab(cat.id as any)}
              className={`relative overflow-hidden bg-gradient-to-br ${cat.colorClass} text-white p-5 rounded-2xl border border-white/10 shadow-lg hover:scale-[1.02] active:scale-95 transition-all cursor-pointer`}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">{cat.label}</span>
                  <div className="text-3xl font-black">{cat.percent}%</div>
                </div>
                <div className={`p-3 rounded-xl ${cat.iconBg} text-white shadow-inner`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              {/* Little custom progress bar */}
              <div className="mt-4 space-y-1">
                <div className="w-full h-1.5 bg-black/15 rounded-full overflow-hidden">
                  <div className="bg-white h-full rounded-full" style={{ width: `${cat.percent}%` }}></div>
                </div>
                <div className="flex items-center justify-between text-[10px] opacity-80">
                  <span>{cat.desc}</span>
                  <span>Level Up →</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. BENTO LAYOUT MAIN AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: TODAY'S GOALS & LEARNING PATHWAY MAP */}
        <div className="lg:col-span-1 space-y-6">
          {/* TODAY'S GOALS */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-100">
                <Award className="w-4 h-4 text-amber-500" /> Today's Goals
              </h3>
              <span className="text-[10px] bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-full text-slate-500 dark:text-slate-400 font-bold">
                Daily streak check
              </span>
            </div>
            
            <div className="space-y-3">
              {/* Goal 1: Speaking Practice */}
              <div 
                onClick={() => setSelectedStudentTab('pronunciation')}
                className="flex items-center justify-between p-3 bg-slate-500/5 hover:bg-slate-500/10 rounded-xl transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-500/15 flex items-center justify-center text-blue-400">
                    <Mic className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-200">Speaking Practice</p>
                    <span className="text-[10px] text-slate-400">0/2 Completed</span>
                  </div>
                </div>
                <span className="text-[10px] bg-blue-500/10 text-blue-400 font-bold px-2 py-0.5 rounded-md">
                  Practice
                </span>
              </div>

              {/* Goal 2: Grammar Exercise */}
              <div 
                onClick={() => setSelectedStudentTab('grammar')}
                className="flex items-center justify-between p-3 bg-slate-500/5 hover:bg-slate-500/10 rounded-xl transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-400">
                    <PenTool className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-200">Grammar Quiz</p>
                    <span className="text-[10px] text-slate-400">1/1 Completed</span>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-500 text-slate-950 font-bold px-2 py-0.5 rounded-md">
                  Completed
                </span>
              </div>

              {/* Goal 3: Vocabulary Quiz */}
              <div className="flex items-center justify-between p-3 bg-slate-500/5 hover:bg-slate-500/10 rounded-xl transition-all">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-400">
                    <BookMarked className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-200">Vocabulary Quiz</p>
                    <span className="text-[10px] text-slate-400">0/1 Go</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedStudentTab('vocab')}
                  className="text-[10px] bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold px-3 py-1 rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  Go
                </button>
              </div>
            </div>
          </div>

          {/* GAMIFIED LEARNING JOURNEY MAP CARD */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-4`}>
            <div className="space-y-1">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-100">
                <Sparkles className="w-4 h-4 text-yellow-400" /> Learning Journey
              </h3>
              <p className="text-[11px] text-slate-400">Complete tasks to climb levels and earn golden milestones!</p>
            </div>

            {/* Path Visualization (SVG / Map styled) */}
            <div className="relative bg-slate-950/40 p-4 rounded-xl border border-slate-900/60 overflow-hidden">
              <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-500/5 rounded-full pointer-events-none"></div>
              
              {/* Curved path road map */}
              <svg className="absolute inset-0 w-full h-full stroke-indigo-500/10" fill="none" viewBox="0 0 200 120" preserveAspectRatio="none">
                <path d="M 20 90 Q 70 20, 100 80 T 180 30" strokeDasharray="4 4" strokeWidth="2" stroke="#6366f1" />
              </svg>

              <div className="relative flex justify-between items-center h-28 px-2">
                {/* Level 11 node */}
                <div className="flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-[9px] font-bold text-slate-400 shadow">
                    11
                  </div>
                  <span className="text-[9px] text-slate-500 mt-1">Level 11</span>
                </div>

                {/* Level 12 current node (glowing) */}
                <div className="flex flex-col items-center relative -top-3">
                  <div className="absolute -top-1 right-0 w-2 h-2 rounded-full bg-red-500 animate-ping"></div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-white flex items-center justify-center text-[11px] font-black text-slate-950 shadow-md">
                    12
                  </div>
                  <span className="text-[10px] text-amber-400 font-extrabold mt-1">Current</span>
                </div>

                {/* Level 13 CEFR Flag milestone */}
                <div className="flex flex-col items-center">
                  <div className="relative">
                    {/* Orange flag marker */}
                    <div className="absolute -top-6 -right-1 bg-orange-500 text-white font-black text-[8px] px-1 rounded shadow">
                      E8%
                    </div>
                    <div className="w-6 h-6 rounded-full bg-indigo-950 border-2 border-indigo-500 flex items-center justify-center text-[9px] font-bold text-indigo-300">
                      13
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1">Level 13</span>
                </div>

                {/* Level 14 Golden Trophy Milestone */}
                <div className="flex flex-col items-center">
                  <div className="w-9 h-9 rounded-full bg-yellow-400/20 border-2 border-yellow-400 flex items-center justify-center text-yellow-400 shadow-md animate-pulse">
                    🏆
                  </div>
                  <span className="text-[9px] text-yellow-400 font-bold mt-1">Level 14</span>
                </div>
              </div>

              {/* Castle graphic indicator in BG */}
              <div className="absolute -bottom-1 -right-1 text-2xl opacity-15 select-none pointer-events-none">
                🏰
              </div>
            </div>

            {/* Active Journey Lesson Panel */}
            <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-800/80 flex items-center gap-3 justify-between">
              <div className="flex items-center gap-2.5">
                <div className="text-2xl">🍔</div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Current Lesson</span>
                  <p className="text-xs font-bold text-slate-200">Ordering Food at a Restaurant</p>
                </div>
              </div>
              <button
                onClick={() => handleStudyRecommendLesson("Ordering Food at a Restaurant")}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] rounded-lg shadow-md transition-all cursor-pointer whitespace-nowrap"
              >
                Practice Now
              </button>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: DAILY CHALLENGE & PICTURE COMPREHENSION */}
        <div className="space-y-6">
          {/* DAILY CHALLENGE CARD */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-4 h-full flex flex-col justify-between`}>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950/40 px-2.5 py-0.5 rounded-full border border-indigo-900/30">
                  Daily Challenge ✦
                </span>
                <span className="text-xs">⭐⭐⭐</span>
              </div>
              <h3 className="text-md font-bold text-slate-100 flex items-center gap-1">
                Describe the Picture
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Analyze the tropical seaside landscape and write a 3-sentence description using active verbs.
              </p>
            </div>

            {/* PURE CSS TROPICAL BEACH SCENE (IMAGE ALIGNMENT) */}
            <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 border border-slate-800/60 shadow-inner flex items-end justify-center">
              {/* Sun in the background */}
              <div className="absolute top-6 right-8 w-12 h-12 bg-amber-400 rounded-full blur-[1px] opacity-80"></div>
              
              {/* Azure Ocean wave overlay */}
              <div className="absolute bottom-6 inset-x-0 h-16 bg-gradient-to-t from-sky-400/90 to-cyan-200/50 rounded-t-[50px] skew-y-1"></div>
              <div className="absolute bottom-4 inset-x-0 h-12 bg-sky-400/80 rounded-t-[30px] -skew-y-2"></div>
              
              {/* Sandy shore beach */}
              <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-amber-200 to-amber-100"></div>

              {/* Palm Tree Left (pure CSS) */}
              <div className="absolute bottom-6 left-2 w-3 h-20 bg-amber-900 rounded-lg origin-bottom -rotate-12">
                {/* Leaves */}
                <div className="absolute -top-3 -left-6 w-10 h-3 bg-emerald-600 rounded-full -rotate-45"></div>
                <div className="absolute -top-4 -left-2 w-10 h-3 bg-emerald-500 rounded-full -rotate-12"></div>
                <div className="absolute -top-4 right-1 w-10 h-3 bg-emerald-600 rounded-full rotate-45"></div>
              </div>

              {/* Beach Lounger / Sunbed center (pure CSS) */}
              <div className="absolute bottom-2 left-1/3 -translate-x-1/2 w-14 h-6 bg-blue-600 rounded-t-sm shadow-md flex items-center justify-center border-b-4 border-slate-700">
                {/* Umbrella / Parasol next to it */}
                <div className="absolute -top-12 left-4 w-1 h-14 bg-slate-300">
                  <div className="absolute top-0 -left-6 w-14 h-4 bg-orange-400 rounded-t-full"></div>
                </div>
              </div>

              {/* Floating elements / clouds */}
              <div className="absolute top-4 left-6 bg-white/65 px-2.5 py-1 rounded-full text-[9px] text-slate-800 font-semibold shadow-sm animate-pulse">
                Describe the Picture
              </div>

              {/* Tiny sparkles */}
              <div className="absolute top-12 left-1/3 text-xs text-yellow-300">✦</div>
              <div className="absolute top-24 right-1/4 text-xs text-yellow-200">✦</div>
            </div>

            {/* Begin Challenge Action */}
            <button
              onClick={() => {
                handleStudyRecommendLesson("Seaside Vacation and Descriptive Adjectives");
              }}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all hover:scale-105"
            >
              Begin Challenge
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: ACHIEVEMENTS, RECENT ACTIVITY & WEEKLY PROGRESS */}
        <div className="space-y-6">
          {/* ACHIEVEMENTS / BADGES */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-100">
                <Award className="w-4 h-4 text-yellow-500 animate-pulse" /> Achievements
              </h3>
              <div className="text-xs text-yellow-400">⭐⭐⭐</div>
            </div>

            {/* High fidelity badges grid matching image */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {/* Badge 1 */}
              <div className="flex flex-col items-center space-y-1.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-xl shadow-md border-2 border-white/25">
                  🏆
                </div>
                <span className="text-[9px] font-bold text-slate-200 leading-tight block">Grammar Guru</span>
              </div>

              {/* Badge 2 */}
              <div className="flex flex-col items-center space-y-1.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-xl shadow-md border-2 border-white/25">
                  🎖️
                </div>
                <span className="text-[9px] font-bold text-slate-200 leading-tight block">Word Master</span>
              </div>

              {/* Badge 3 */}
              <div className="flex flex-col items-center space-y-1.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-teal-600 flex items-center justify-center text-xl shadow-md border-2 border-white/25">
                  🌟
                </div>
                <span className="text-[9px] font-bold text-slate-200 leading-tight block">Reading Star</span>
              </div>

              {/* Badge 4 with streak count label */}
              <div className="flex flex-col items-center space-y-1.5">
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-xl shadow-md border-2 border-white/25">
                  🔥
                  <span className="absolute -bottom-1 -right-1 bg-red-600 text-white text-[8px] px-1 rounded-full font-black scale-90 border border-white">
                    112
                  </span>
                </div>
                <span className="text-[9px] font-bold text-slate-200 leading-tight block">10d Streak</span>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-3`}>
            <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-100">
              <Clock className="w-4 h-4 text-orange-500" /> Recent Activity
            </h3>

            <div className="space-y-2.5">
              <div className="flex items-start gap-2 text-xs">
                <span className="text-orange-400 mt-0.5">📌</span>
                <div className="flex-1">
                  <p className="font-bold text-slate-200">Finished a Reading Exercise</p>
                  <span className="text-[10px] text-slate-500">2h ago</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs">
                <span className="text-emerald-400 mt-0.5">⭐</span>
                <div className="flex-1">
                  <p className="font-bold text-slate-200">Completed a Grammar Quiz</p>
                  <span className="text-[10px] text-slate-500">5h ago</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs">
                <span className="text-yellow-400 mt-0.5">⭐</span>
                <div className="flex-1">
                  <p className="font-bold text-slate-200">Learned 5 New Words</p>
                  <span className="text-[10px] text-slate-500">1d ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* WEEKLY PROGRESS AREA CHART CARD */}
          <div className={`${currentTheme.card} p-5 rounded-2xl border ${currentTheme.accentBorder} space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-slate-100">
                <TrendingUp className="w-4 h-4 text-sky-400" /> Weekly Progress
              </h3>
              <span className="text-[9px] text-slate-400 font-bold uppercase">Activity Curve</span>
            </div>

            {/* Progress grid metrics */}
            <div className="grid grid-cols-2 gap-2 text-xs pb-1 border-b border-slate-800/60">
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                <span className="text-[9px] text-slate-500 block uppercase font-bold">Study Time</span>
                <strong className="text-sky-300 font-black">4h 20m</strong>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                <span className="text-[9px] text-slate-500 block uppercase font-bold">Completed</span>
                <strong className="text-sky-300 font-black">8 Lessons</strong>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                <span className="text-[9px] text-slate-500 block uppercase font-bold">Fluency Score</span>
                <strong className="text-orange-400 font-black">79/100</strong>
              </div>
              <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900">
                <span className="text-[9px] text-slate-500 block uppercase font-bold">New Words</span>
                <strong className="text-emerald-400 font-black">25 Vocab</strong>
              </div>
            </div>

            {/* Render Gamified Progress Area Chart */}
            <div className="mt-2">
              <GamifiedWeeklyProgressChart theme={currentTheme} />
            </div>
          </div>

        </div>

      </div>

      {/* EXPANDABLE DIAGNOSTIC SECTION (STILL FULLY ACCESSIBLE SO WE DO NOT BREAK EXISTING SYSTEM COHESION) */}
      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-slate-200">AI Diagnostic Syllabus Placement & Calibration</h4>
          <p className="text-[10px] text-slate-400">View semantic bottlenecks, native language transfers, and core CEFR advantages mapped dynamically against milestones.</p>
        </div>
        <button
          onClick={() => setIsOnboarded(!isOnboarded)}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg shadow transition-all cursor-pointer whitespace-nowrap"
        >
          {!isOnboarded ? "View Custom Dashboard" : "Calibrate Placement Metrics ⚙"}
        </button>
      </div>

      {!isOnboarded && (
        <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/60 space-y-4">
          <h3 className="text-sm font-bold text-slate-100">Recalibrate Placement Diagnostics</h3>
          <form onSubmit={handleOnboardingSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] uppercase text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  value={onboardingForm.name}
                  onChange={e => setOnboardingForm((prev: OnboardingForm) => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 px-2.5 text-xs focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-slate-400 mb-1">Age</label>
                <input
                  type="number"
                  value={onboardingForm.age}
                  onChange={e => setOnboardingForm((prev: OnboardingForm) => ({ ...prev, age: parseInt(e.target.value) || 12 }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 px-2.5 text-xs focus:ring-1 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-slate-400 mb-1">Native Language</label>
                <input
                  type="text"
                  value={onboardingForm.nativeLanguage}
                  onChange={e => setOnboardingForm((prev: OnboardingForm) => ({ ...prev, nativeLanguage: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 px-2.5 text-xs focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={onboardingLoading}
              className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {onboardingLoading ? <RefreshCw className="animate-spin w-3.5 h-3.5" /> : null} Save Calibration Form
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
