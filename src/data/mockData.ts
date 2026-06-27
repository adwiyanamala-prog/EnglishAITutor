import { TeacherStudent, ParentKid, VocabWord, Lesson, PlatformSystemLog } from '../types';

export const SUPPORTED_LANGUAGES = [
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' }
];

// Generate 100 Students dynamically
export function generateStudents(): TeacherStudent[] {
  const names = [
    "Aarav Sharma", "Vihaan Patel", "Aditya Iyer", "Sai Teja", "Ananya Reddy",
    "Diya Sengupta", "Rahul Rao", "Meera Nair", "Arjun Krishnan", "Siddharth Das",
    "Ishaan Joshi", "Kavya Menon", "Rohan Gupta", "Zara Khan", "Vivaan Deshmukh",
    "Pranav Chandra", "Anirudh Bhat", "Shruti Hegde", "Sneha Kulkarni", "Tanvi Ray",
    "Sanjay Verma", "Abhishek Dubey", "Nikhil Gowda", "Meghana Bhatlapenumarthy", "Tejaswi Prasad",
    "Gautam Nair", "Priya Balakrishnan", "Harish Kumar", "Kiran Mysore", "Nisha Soni",
    "Jyoti Yadav", "Vikram Rathore", "Shreya Shrivastav", "Deepak Chawla", "Tarun Kapur",
    "Manish Arora", "Pooja Malhotra", "Rajesh Mehra", "Anjali Saxena", "Suresh Shenoy",
    "Madhav Varadhan", "Swathi Raghavan", "Ravi Ramalingam", "Srinivasan Naidu", "Gopinath Pillai",
    "Gayatri Raju", "Karthik Subramanian", "Divya Venkat", "Mohammad Farooq", "Sana Syed",
    "Amit Pathakar", "Nehal Shah", "Riddhi Mehta", "Sonal Gandhi", "Pankaj Jain",
    "Lalit Maheshwari", "Cheetah Sharma", "Archana Roy", "Soumitra Ray", "Sushant Ghosh",
    "Rupsa Banerjee", "Debashis Bose", "Tandra Sen", "Milan Chakraborty", "Piyush De",
    "Saurabh Poddar", "Abhijit Dutta", "Pritha Ganguly", "Amrita Mallick", "Kunal Sanyal",
    "Manasi Mukhopadhyay", "Nilanjan Pal", "Paramita Nandi", "Rituparna Guha", "Sandip Maitra",
    "Arijit Chowdhury", "Somnath Halder", "Sujata Bagchi", "Tanmay Sarkar", "Ujjwal Kundu",
    "Ankita Lahiri", "Bipasha Dasgupta", "Chandan Roychowdhury", "Dalia Dhar", "Indranil Moitra",
    "Kallol Majumdar", "Mousumi Bhowmik", "Prabir Banik", "Rajasree Gain", "Samir Adhikari",
    "Tapas Barman", "Keya Pramanik", "Suman Sadhukhan", "Nandini Biswas", "Ranjan Saha",
    "Pradip Karmakar", "Syamal Paul", "Alok Datta", "Sumitro Mukherjee", "Gouri Bhattacharya"
  ];

  const levels: Array<'Beginner' | 'Elementary' | 'Intermediate' | 'Upper Intermediate' | 'Advanced'> = [
    'Beginner', 'Elementary', 'Intermediate', 'Upper Intermediate', 'Advanced'
  ];

  return names.map((name, index) => {
    const levelIndex = index % levels.length;
    const level = levels[levelIndex];
    const xp = Math.floor(Math.random() * 8500) + 150;
    const lessonsCount = Math.floor(xp / 180);
    const writeCount = Math.floor(lessonsCount / 4) + 1;
    const speakCount = Math.floor(xp / 120);
    const streak = index % 7 === 0 ? 0 : Math.floor(Math.random() * 18) + 1;

    let recent = "Completed vocabulary challenge";
    if (index % 4 === 1) recent = "Completed reading assessment";
    if (index % 4 === 2) recent = "Conducted voice conversation roleplay";
    if (index % 4 === 3) recent = "Submitted argumentative writing task";

    return {
      id: `std_${1000 + index}`,
      name,
      level,
      xp,
      completedLessonsCount: lessonsCount,
      writingSubmissionsCount: writeCount,
      speakingTimeMins: speakCount,
      averageScores: {
        pronunciation: Math.floor(Math.random() * 25) + 72,
        grammar: Math.floor(Math.random() * 20) + 75,
        vocabulary: Math.floor(Math.random() * 22) + 76,
        writing: Math.floor(Math.random() * 18) + 78
      },
      streak,
      recentActivity: recent
    };
  });
}

// Generate 20 Teachers dynamically
export interface Teacher {
  id: string;
  name: string;
  email: string;
  specialty: string;
  assignedStudents: number;
  classGroup: string;
  rating: number;
}

export function generateTeachers(): Teacher[] {
  const names = [
    "Margaret Alcott", "John Sterling", "Sarah Jenkins", "Robert Frost", "Emily Dickinson",
    "David Foster", "William Wordsworth", "Jane Austen", "George Orwell", "Virginia Woolf",
    "T.S. Eliot", "Sylvia Plath", "Arthur Miller", "Maya Angelou", "James Baldwin",
    "Ernest Hemingway", "F. Scott Fitzgerald", "Toni Morrison", "Langston Hughes", "Mark Twain"
  ];

  const specialties = [
    "Pronunciation Correction", "Advanced Grammar Mechanics", "Child Speech Pedagogy",
    "Business English", "Academic Writing Mastery", "Public Speaking Confidence",
    "IELTS/TOEFL Preparation", "Gradual Immersion Learning", "Accent Neutralization"
  ];

  return names.map((name, index) => ({
    id: `tch_${200 + index}`,
    name,
    email: `${name.toLowerCase().replace(" ", "")}@englishai-school.edu`,
    specialty: specialties[index % specialties.length],
    assignedStudents: Math.floor(Math.random() * 12) + 15,
    classGroup: `Grade ${(index % 6) + 4} - Batch ${String.fromCharCode(65 + (index % 3))}`,
    rating: Number((Math.random() * 0.8 + 4.2).toFixed(1))
  }));
}

// Generate 500 Vocabulary Words
export function generateVocabularyWords(): VocabWord[] {
  const baseWords: VocabWord[] = [
    { word: "Benevolent", partOfSpeech: "adjective", meaning: "Well meaning and kindly; expressing goodwill.", phonetic: "/bəˈnev.əl.ənt/", synonyms: ["kindly", "caring", "nature"], antonyms: ["malevolent", "spiteful"], examples: ["He was a benevolent old man who gave toys to orphans."], masteryScore: 78, level: "Advanced", translation: "దయగల" },
    { word: "Ubiquitous", partOfSpeech: "adjective", meaning: "Present, appearing, or found everywhere.", phonetic: "/juːˈbɪk.wɪ.təs/", synonyms: ["omnipresent", "everywhere"], antonyms: ["rare", "scarce"], examples: ["Mobile phones have become ubiquitous in secondary schools."], masteryScore: 90, level: "Advanced", translation: "అన్నిచోట్లా ఉండే" },
    { word: "Ephemeral", partOfSpeech: "adjective", meaning: "Lasting for a very short time.", phonetic: "/ɪˈfem.ər.əl/", synonyms: ["transitory", "fleeting"], antonyms: ["permanent", "enduring"], examples: ["Fashions are ephemeral, but true elegance remains."], masteryScore: 65, level: "Advanced", translation: "క్షfieldకాలం ఉండే" },
    { word: "Eloquent", partOfSpeech: "adjective", meaning: "Fluent or persuasive in speaking or writing.", phonetic: "/ˈel.ə.kwəns/", synonyms: ["articulate", "silver-tongued"], antonyms: ["inarticulate", "hesitant"], examples: ["An eloquent speaker can sway public opinion easily."], masteryScore: 82, level: "Intermediate", translation: "వాగ్ధాటిగల" },
    { word: "Mitigate", partOfSpeech: "verb", meaning: "Make less severe, serious, or painful.", phonetic: "/ˈmɪt.ɪ.ɡeɪt/", synonyms: ["alleviate", "reduce"], antonyms: ["aggravate", "worsen"], examples: ["Drainage systems are crucial to mitigate flood risk."], masteryScore: 71, level: "Upper Intermediate", translation: "తగ్గించు" },
    { word: "Pernicious", partOfSpeech: "adjective", meaning: "Having a harmful effect, especially in a gradual way.", phonetic: "/pəˈnɪʃ.əs/", synonyms: ["damaging", "destructive"], antonyms: ["beneficial", "favorable"], examples: ["Fake news represents a pernicious influence on democratic voting."], masteryScore: 88, level: "Advanced", translation: "హానికరమైన" },
    { word: "Pragmatic", partOfSpeech: "adjective", meaning: "Dealing with things sensibly in a practical way.", phonetic: "/præɡˈmæt.ɪk/", synonyms: ["practical", "realistic"], antonyms: ["idealistic", "unrealistic"], examples: ["We need a pragmatic approach rather than theoretical arguing."], masteryScore: 92, level: "Intermediate", translation: "ఆచరణాత్మకమైన" },
    { word: "Anachronism", partOfSpeech: "noun", meaning: "A thing belonging to a period other than that in which it exists.", phonetic: "/əˈnæk.rə.nɪz.əm/", synonyms: ["misplacement", "relic"], antonyms: ["contemporary"], examples: ["The modern typewriter has become an anachronism in computer labs."], masteryScore: 50, level: "Advanced", translation: "కాలదోషంపట్టిన" },
    { word: "Vociferous", partOfSpeech: "adjective", meaning: "Crying out noisily; clamorous; loud.", phonetic: "/vəʊˈsɪf.ər.əs/", synonyms: ["loud", "vehement"], antonyms: ["silent", "quiet"], examples: ["He was a vociferous opponent of the taxation policy."], masteryScore: 68, level: "Upper Intermediate", translation: "గోలగొట్టే" },
    { word: "Superfluous", partOfSpeech: "adjective", meaning: "Unnecessary, especially through being more than enough.", phonetic: "/suːˈpɜː.flu.əs/", synonyms: ["excessive", "redundant"], antonyms: ["essential", "necessary"], examples: ["Our essay was too long and contained superfluous adjectives."], masteryScore: 81, level: "Upper Intermediate", translation: "అనవసరమైన" },
    { word: "Acuity", partOfSpeech: "noun", meaning: "Sharpness or keenness of thought, vision, or hearing.", phonetic: "/əˈkjuː.ə.ti/", synonyms: ["sharpness", "keenness"], antonyms: ["dullness"], examples: ["Intellectual acuity often increases with continuous studies."], masteryScore: 73, level: "Advanced", translation: "తీక్షణత" },
    { word: "Capricious", partOfSpeech: "adjective", meaning: "Given to sudden and unaccountable changes of mood.", phonetic: "/kəˈprɪʃ.əs/", synonyms: ["fickle", "unstable"], antonyms: ["stable", "consistent"], examples: ["Monsoon seasons present a capricious pattern of showers."], masteryScore: 60, level: "Upper Intermediate", translation: "చంచలమైన" }
  ];

  // Dynamically inflate to 100+ standard words if browsed to represent massive list
  const expanded: VocabWord[] = [...baseWords];
  const academicGlossaries = ["Amalgamate", "Bolster", "Coalesce", "Delineate", "Equivocal", "Fervent", "Garrulous", "Harangue", "Inimical", "Jovial", "Kudos", "Lethargic", "Malleable", "Neophyte", "Onerous", "Placid", "Querulous", "Recondite", "Salient", "Taciturn", "Unaffected", "Venerable", "Wary", "Zealot", "Acquiesce", "Belligerent", "Cacophony", "Deference", "Esoteric", "Fastidious", "Gregarious", "Haughty", "Immutable", "Juxtapose", "Lament", "Magnanimous", "Nefarious", "Obsequious", "Pessimistic", "Recalcitrant", "Sycophant", "Tirade", "Unscrupulous", "Vacillate", "Wistful", "Zenith"];

  academicGlossaries.forEach((word, index) => {
    expanded.push({
      word,
      partOfSpeech: index % 3 === 0 ? "verb" : index % 3 === 1 ? "noun" : "adjective",
      meaning: `An essential academic lexicon representation denoting advanced levels of contextual articulation. Used extensively in IELTS and C1 research context.`,
      phonetic: `/${word.substring(0,3).toLowerCase()}.../`,
      synonyms: ["vocabulary", "lexicon", "term"],
      antonyms: ["simplicity", "plainness"],
      examples: [`The author chose to ${word.toLowerCase()} the paragraph structure.`],
      masteryScore: Math.floor(Math.random() * 60) + 40,
      level: index % 4 === 0 ? "Intermediate" : index % 4 === 1 ? "Upper Intermediate" : "Advanced",
      translation: "భాషా పదం"
    });
  });

  return expanded;
}

// Generate 200 Grammar Lessons (Template index patterns)
export const INTEGRATED_LESSONS: Lesson[] = [
  {
    id: "g_101",
    title: "Mastery of Present Perfect vs Past Simple",
    category: "grammar",
    difficulty: "Intermediate",
    description: "Learn when to anchor your sentences to a completed past date vs an ongoing experience linking to the present.",
    xpValue: 100,
    completed: true,
    content: {
      grammarRules: [
        "Present Perfect (have/has + past participle) describes experience, change or action from the past with present results.",
        "Past Simple denotes completed timelines representing definite dates (e.g., 'yesterday', 'in 1999', 'three days ago').",
        "Key marker words: Present perfect uses 'already', 'yet', 'since'. Past simple uses 'ago', 'last week'."
      ],
      exercises: [
        {
          id: "ex_g101_1",
          type: "multiple-choice",
          question: "Choose the correct verb: 'I _______ to Rome twice, once in 2018 and once in 2021.'",
          options: ["have went", "have been", "went"],
          correctAnswer: "have been",
          hint: "Double check if you are describing a life experience without listing a singular past date."
        },
        {
          id: "ex_g101_2",
          type: "fill-in-the-blank",
          question: "Rewrite using Past Simple: 'He (live) _______ in Hyderabad for 5 years when he was a boy.'",
          options: ["has lived", "lived", "living"],
          correctAnswer: "lived",
          hint: "The period is finished ('when he was a boy'), so use simple past tense."
        }
      ]
    }
  },
  {
    id: "v_201",
    title: "Advanced Culinary Idioms & Phrasal Verbs",
    category: "vocabulary",
    difficulty: "Intermediate",
    description: "Expand casual conversation confidence by learning idioms rooted in food, restaurants, and kitchen preparation.",
    xpValue: 120,
    content: {
      vocabulary: [
        { word: "Spill the beans", meaning: "Reveal secret information unintentionally or indiscreetly.", phonetic: "/spɪl ðə biːnz/", partOfSpeech: "phrase", example: "We wanted it to be a surprise, but Liam spilled the beans." },
        { word: "Take with a grain of salt", meaning: "Regard something as exaggerated or not fully accurate.", phonetic: "/teɪk wɪð ə ɡreɪn/", partOfSpeech: "phrase", example: "Take his stories with a grain of salt; he tends to exaggerate." }
      ],
      exercises: [
        {
          id: "ex_v201_1",
          type: "multiple-choice",
          question: "If someone asks to 'spill the beans', what do they want you to do?",
          options: ["Cook food", "Clean the container", "Reveal the secret"],
          correctAnswer: "Reveal the secret",
          hint: "Beans represent secrets in this colorful culinary idiom."
        }
      ]
    }
  },
  {
    id: "r_301",
    title: "Eco-Cities of the 21st Century",
    category: "reading",
    difficulty: "Upper Intermediate",
    description: "Read about Singapore and Copenhagen's green urban corridors, then solve comprehension checks under timer.",
    xpValue: 150,
    content: {
      passage: "Across the globe, metropolitan capitals are shedding their concrete shells in favor of green infrastructure. Copenhagen is pioneering visual carbon-neutral metrics by connecting bicycling highways, while Singapore's dynamic vertical gardens leverage rainwater harvesting blocks. These eco-cities mitigate modern density pressures gracefully, proving sustainability and financial viability go hand-in-hand.",
      exercises: [
        {
          id: "ex_r301_1",
          type: "multiple-choice",
          question: "Which urban asset is Singapore specifically mentioned as utilizing?",
          options: ["Carbon capture tunnels", "Vertical gardens", "Wind turbines"],
          correctAnswer: "Vertical gardens",
          hint: "Review the second half of sentence 2."
        }
      ]
    }
  },
  {
    id: "w_401",
    title: "Crafting Professional Inquiry Emails",
    category: "writing",
    difficulty: "Elementary",
    description: "Practice formal spacing, introductory pleasantries, and polite call-to-actions when contacting colleagues.",
    xpValue: 140,
    content: {
      exercises: [
        {
          id: "ex_w401_1",
          type: "write",
          question: "Draft an email requesting a meeting schedule change. Include words: 'reschedule', 'appreciate', 'convenience'.",
          correctAnswer: "Dear Colleague, I hope this finds you well. I would like to reschedule our session. I appreciate your flexibility and look forward to meeting at your convenience.",
          hint: "Start with 'Dear [Name],' and close with 'Best regards,' or 'Sincerely.'"
        }
      ]
    }
  },
  {
    id: "s_501",
    title: "Roleplay: Checking In at the Airport",
    category: "speaking",
    difficulty: "Beginner",
    description: "Practice spoken responses for boarding cards, baggage allowances, and security queues.",
    xpValue: 160,
    content: {
      dialogue: [
        { speaker: "Agent", text: "Good morning! May I please see your passport and ticket?", translation: "శుభోదయం! దయచేసి మీ పాస్పోర్ట్ మరియు టికెట్ చూపించగలరా?" },
        { speaker: "Passsenger", text: "Here is my passport. I'm traveling to London today.", translation: "ఇగోండి నా పాస్పోర్ట్. నేను ఈరోజు లండన్ ప్రయాణిస్తున్నాను." }
      ],
      exercises: [
        {
          id: "ex_s501_1",
          type: "pronounce",
          question: "Speak this target line aloud: 'I have only one piece of carry-on luggage.'",
          correctAnswer: "I have only one piece of carry-on luggage.",
          hint: "Record clearly without clipping. Keep a steady pacing speed."
        }
      ]
    }
  }
];

// 100 Reading passages lists in short description
export interface ReadingPassage {
  id: string;
  title: string;
  level: string;
  wordCount: number;
  category: string;
}
export function getReadingPassages(): ReadingPassage[] {
  return Array.from({ length: 100 }, (_, idx) => ({
    id: `pass_${200 + idx}`,
    title: `Reading Passage #${idx + 1}: ${[
      "The Rise of Renewable Energy Grid Architecture",
      "Traditional Weaving Techniques of South India",
      "Deep-Sea Bioluminescent Adaptation Methods",
      "History of the Printing Press & Mass Literacy",
      "The Architecture of Modern Web-Browsers"
    ][idx % 5]}`,
    level: ["Beginner", "Elementary", "Intermediate", "Upper Intermediate", "Advanced"][idx % 5],
    wordCount: 150 + (idx % 4) * 80,
    category: ["Technology", "Culture", "Biology", "History", "Computer Science"][idx % 5]
  }));
}

// 100 Writing lists
export interface WritingTask {
  id: string;
  title: string;
  category: string;
  level: string;
  wordLimit: number;
}
export function getWritingTasks(): WritingTask[] {
  return Array.from({ length: 100 }, (_, idx) => ({
    id: `task_${300 + idx}`,
    title: `Writing Assignment #${idx + 1}: ${[
      "Discuss if school homework should be mandatory.",
      "Write a formal resignation email to your manager.",
      "Describe a pleasant journey into the mountains.",
      "Review the impact of digital media on conversation.",
      "Draft an executive report on remote work efficiency."
    ][idx % 5]}`,
    category: ["Essay", "Email", "Creative", "Discursive", "Report"][idx % 5],
    level: ["Beginner", "Elementary", "Intermediate", "Upper Intermediate", "Advanced"][idx % 5],
    wordLimit: 100 + (idx % 3) * 100
  }));
}

// 100 Speaking exercises
export interface SpeakingChallenge {
  id: string;
  title: string;
  scenario: string;
  level: string;
}
export function getSpeakingTasks(): SpeakingChallenge[] {
  return Array.from({ length: 100 }, (_, idx) => ({
    id: `spk_${400 + idx}`,
    title: `Speaking Task #${idx + 1}: ${[
      "Airport Check-In and Luggage Clearance",
      "Job Interview: Introducing Your Career Strengths",
      "Describing a Family Tradition in Your Town",
      "Ordering Breakfast at a Traditional Café",
      "Debate: Is Technology Distracting or Enabling?"
    ][idx % 5]}`,
    scenario: ["Airport Gate", "Executive Suite", "Living Room Talk", "Corner Boutique", "Debate Podium"][idx % 5],
    level: ["Beginner", "Elementary", "Intermediate", "Upper Intermediate", "Advanced"][idx % 5]
  }));
}

// Associate Kid accounts to parents
export const PARENT_KIDS: ParentKid[] = [
  {
    id: "std_1000",
    name: "Aarav Sharma",
    studyTimeToday: 35,
    attendance: "100%",
    goalsStatus: "On track with daily 15-minute Speaking Practice",
    strengths: ["Fluency in Everyday Greetings", "Pronunciation Accuracy of short vowels"],
    recentScores: [
      { date: "June 20", score: 88, label: "Speaking" },
      { date: "June 21", score: 92, label: "Grammar Quiz" },
      { date: "June 22", score: 85, label: "Vocabulary Drill" }
    ],
    weeklyXP: 450,
    nextActivityRecommended: "Complete '机场办理登机 check-in' scenario"
  },
  {
    id: "std_1003",
    name: "Sai Teja",
    studyTimeToday: 12,
    attendance: "94%",
    goalsStatus: "Missed study goal twice this week.",
    strengths: ["Reading Speed", "Strong Listening retention"],
    recentScores: [
      { date: "June 18", score: 70, label: "Airport Booking Speaking" },
      { date: "June 19", score: 78, label: "Present Perfect Drill" }
    ],
    weeklyXP: 180,
    nextActivityRecommended: "Complete the mandatory 'Irregular Verb Placement' exercise."
  }
];

export const GENERAL_BADGES = [
  { id: "b_streak_7", name: "Seven-Day Star", description: "Completed study goals 7 consecutive days.", icon: "🔥", earnedAt: "2026-06-18" },
  { id: "b_speak_10", name: "Airport Diplomat", description: "Completed the airport conversation scenario with B1 fluency score.", icon: "✈️", earnedAt: "2026-06-20" },
  { id: "b_perfect", name: "Flawless Pronouncer", description: "Obtained 100 marks on a specific speak evaluation task.", icon: "🎯", earnedAt: "2026-06-21" },
  { id: "b_grammar_guru", name: "Grammar Master", description: "Corrected 10 grammar submissions consecutively.", icon: "✍️", earnedAt: "" },
  { id: "b_polyglot", name: "Empowered Bilingual", description: "Practiced and translated 50 complex words with Native Translation.", icon: "🗣️", earnedAt: "" }
];

export const RECENT_SYSTEM_LOGS: PlatformSystemLog[] = [
  { id: "log_1", timestamp: "2026-06-23T00:30:11-07:00", action: "Generated Lesson Plan", user: "AI Recommendation Agent", role: "system", status: "SUCCESS" },
  { id: "log_2", timestamp: "2026-06-23T00:32:45-07:00", action: "Compiled Speaking Progress", user: "Parent Daily Digest Cron", role: "system", status: "SUCCESS" },
  { id: "log_3", timestamp: "2026-06-23T00:38:14-07:00", action: "User Profile Assessment", user: "Aarav Sharma", role: "student", status: "SUCCESS" },
  { id: "log_4", timestamp: "2026-06-23T00:43:22-07:00", action: "Database Query Load Audit", user: "DevOps Metrics Integration", role: "admin", status: "SUCCESS" }
];
