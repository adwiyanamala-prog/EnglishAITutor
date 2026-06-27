import express from "express";
import path from "path";
import dotenv from "dotenv";
import compression from "compression";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();

// Respect X-Forwarded-* when running behind a proxy (Cloud Run, etc.) so
// per-IP rate limiting sees the real client address.
app.set("trust proxy", true);

// gzip responses.
app.use(compression());

// Basic security headers (manual — avoids a helmet dependency).
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Permissions-Policy", "microphone=(self)");
  next();
});

// Cap request bodies to protect against oversized payloads.
app.use(express.json({ limit: "256kb" }));

const PORT = Number(process.env.PORT) || 3000;

// -------------------------------------------------------------
// Simple in-memory per-IP rate limiter for the AI endpoints.
// -------------------------------------------------------------
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 30; // requests/window/IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    res.setHeader("Retry-After", String(retryAfter));
    return res.status(429).json({ error: "Too many requests. Please slow down and try again shortly." });
  }
  bucket.count += 1;
  next();
}

// Periodically evict expired buckets so the map doesn't grow unbounded.
const rateCleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, bucket] of rateBuckets) {
    if (now > bucket.resetAt) rateBuckets.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS);
rateCleanup.unref?.();

app.use("/api/ai", rateLimit);

// Reject obviously malformed payloads early with a 400.
function badRequest(res: express.Response, message: string) {
  return res.status(400).json({ error: message });
}

// Single source of truth for the model id (see https://ai.google.dev/gemini-api/docs/models).
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

// Placeholder values that should be treated as "no key configured".
const PLACEHOLDER_KEYS = ["YOUR_GEMINI_API_KEY", "MY_GEMINI_API_KEY", "AIzaSy_your_key_here", "undefined", "null"];

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI() {
  const key = process.env.GEMINI_API_KEY?.trim();
  // Treat empty/placeholder values as "no key" -> safe mock fallback.
  if (!key || PLACEHOLDER_KEYS.some((p) => key.includes(p))) {
    console.warn("Warning: GEMINI_API_KEY is not defined or is a placeholder. Safe fallback mock generation will be active.");
    return null;
  }
  // Note: we intentionally do NOT enforce an "AIzaSy" prefix. Standard API keys
  // start with AIzaSy, but AI Studio / Cloud Run injects ephemeral OAuth-style
  // tokens (e.g. "AQ.*"). Any non-placeholder credential is passed through; if it
  // turns out to be invalid, handleError() degrades gracefully to mock data.
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Ensure error response utility
function handleError(res: express.Response, error: any, fallbackData: any, message: string) {
  const errStr = error?.message || String(error);
  const isAuthError = errStr.includes("UNAUTHENTICATED") || 
                      errStr.includes("invalid authentication credentials") || 
                      errStr.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED") || 
                      error?.status === 401 || 
                      error?.status === "UNAUTHENTICATED" ||
                      error?.statusCode === 401;

  if (isAuthError) {
    console.warn(`[Authentication Warn] ${message}: Gemini API credentials are unauthenticated or invalid. Engaging high-fidelity mock data fallback.`);
  } else {
    console.error(`${message}:`, error);
  }
  // If no Gemini API key is configured or if API fails, return a simulated rich dataset so the app remains fully functional!
  res.json({
    ...fallbackData,
    _isMock: true,
    _errorDetails: errStr
  });
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// 1. Placement & Student Onboarding Generator
app.post("/api/ai/onboarding", async (req, res) => {
  const profile = req.body;
  if (!profile || typeof profile !== "object" || typeof profile.name !== "string") {
    return badRequest(res, "A profile object with a 'name' is required.");
  }
  const ai = getAI();

  if (!ai) {
    return res.json(getMockOnboarding(profile));
  }

  try {
    const prompt = `Perform extensive learning path analysis for a student:
    - Name: ${profile.name}
    - Age: ${profile.age}
    - Grade/Class: ${profile.grade}
    - Country: ${profile.country}
    - Native Language: ${profile.nativeLanguage}
    - Current Level: ${profile.currentLevel}
    - Learning Goals: ${profile.goals?.join(", ")} ${profile.goalsCustom ? `(${profile.goalsCustom})` : ""}
    - Preferred Learning Style: ${profile.preferredStyle}
    - Study Goal: ${profile.dailyStudyGoal} mins/day, ${profile.weeklyStudyGoal} hours/week.

    Generate a highly custom pediatric or professional learner profile summary, 3 actionable strengths, 3 actionable weaknesses, and a 4-step learning roadmap of lesson titles tailored exactly to their level and native language guidance. Determine the appropriate CEFR level (A1, A2, B1, B2, C1, C2) corresponding to their status.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["learnerProfile", "strengths", "weaknesses", "roadmap", "cefrMapping"],
          properties: {
            learnerProfile: { type: Type.STRING, description: "A detailed 2-paragraph analysis explaining how native language influences their English learning, specifically highlighting potential accent or grammatical interference." },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific estimated strengths (at least 3 items)." },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific weaknesses needing focus (at least 3 items)." },
            roadmap: { type: Type.ARRAY, items: { type: Type.STRING }, description: "4 custom lesson titles with descriptions mapped chronologically to their objectives." },
            cefrMapping: { type: Type.STRING, description: "Calculated exact CEFR rating (e.g. 'A2 - Elementary' or 'B1 - Intermediate')." }
          }
        },
        systemInstruction: "You are an expert Speech Psychologist and Language Acquisition Specialist assessing student performance."
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, err, getMockOnboarding(profile), "Onboarding failed");
  }
});

// 2. Chat Coach with Native Assistance & Grammar Checks
app.post("/api/ai/chat", async (req, res) => {
  const { messages, scenario, level, nativeLanguage } = req.body;
  if (!Array.isArray(messages)) {
    return badRequest(res, "'messages' must be an array.");
  }
  const ai = getAI();

  // Pick the latest user message to check grammar
  const userMessages = messages.filter((m: any) => m.sender === 'user');
  const lastUserText = userMessages.length > 0 ? userMessages[userMessages.length - 1].text : "";

  if (!ai) {
    return res.json(getMockChatResponse(messages, scenario, level, nativeLanguage, lastUserText));
  }

  try {
    const chatContext = messages.map((m: any) => `${m.sender === 'user' ? 'Student' : 'AI Tutor'}: ${m.text}`).join("\n");
    const prompt = `Continue the English conversation tutoring session.
    Scenario Context: ${scenario}
    Student Level: ${level}
    Student Native Language: ${nativeLanguage}

    Full conversation history:
    ${chatContext}

    1. Respond naturally to the last message as the AI Tutor. Adapt your English complexity strictly to the student's level (${level}).
    2. Check the student's last message: "${lastUserText}". If there are any grammatical errors, spelling mistakes, or awkward phrasing, list them and offer corrections with polite explanations in Telugu, Hindi, Tamil, Bengali, or their native language if requested.

    Please provide your reply.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["replyText", "corrections"],
          properties: {
            replyText: { type: Type.STRING, description: "The natural conversational response in English. Be encouraging and end with a friendly follow-up question." },
            corrections: {
              type: Type.ARRAY,
              description: "Array of detected grammar or vocabulary corrections for the last user message.",
              items: {
                type: Type.OBJECT,
                required: ["original", "corrected", "explanation"],
                properties: {
                  original: { type: Type.STRING, description: "The exact wrong snippet or the whole wrong sentence." },
                  corrected: { type: Type.STRING, description: "The grammatically correct phrasing." },
                  explanation: { type: Type.STRING, description: "Clear, friendly grammatical explanation explaining why, translated or structured for a learner of native tongue " + nativeLanguage }
                }
              }
            }
          }
        },
        systemInstruction: "You are EnglishAI Coach, a supportive English teacher conducting roleplays. Your response is structured and adjusted to beginner, intermediate or advanced listeners."
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, err, getMockChatResponse(messages, scenario, level, nativeLanguage, lastUserText), "Chat API failed");
  }
});

// 3. Pronunciation Coach Evaluator
app.post("/api/ai/pronunciation", async (req, res) => {
  const { targetText, speechTranscription } = req.body;
  if (typeof targetText !== "string" || !targetText.trim()) {
    return badRequest(res, "'targetText' is required.");
  }
  const ai = getAI();

  if (!ai) {
    return res.json(getMockPronunciationFeedback(targetText, speechTranscription));
  }

  try {
    const prompt = `Compare the target sentence with what the student actually spoke.
    Target Sentence: "${targetText}"
    Actual Spoken Transcription: "${speechTranscription}"

    Analyze accuracy, pausing, confidence, and stress patterns. Segment the target text word-by-word, assigning a pronunciation score out of 100 for each word, mapping any phoneme-level stress mistakes. Generate detailed tips and scores.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["pronunciation", "fluency", "confidence", "intonation", "stress", "speed", "words", "improvementTip"],
          properties: {
            pronunciation: { type: Type.INTEGER, description: "Overall pronunciation score from 0-100." },
            fluency: { type: Type.INTEGER, description: "Overall fluency scoring from 0-100." },
            confidence: { type: Type.INTEGER, description: "Confidence score from 0-100." },
            intonation: { type: Type.INTEGER, description: "Intonation score from 0-100 based on pitch variation." },
            stress: { type: Type.INTEGER, description: "Stress pattern accuracy from 0-100." },
            speed: { type: Type.INTEGER, description: "Calculated speed in Words Per Minute (e.g. 110)." },
            words: {
              type: Type.ARRAY,
              description: "Assess each word in the target sentence in order.",
              items: {
                type: Type.OBJECT,
                required: ["word", "score"],
                properties: {
                  word: { type: Type.STRING },
                  score: { type: Type.INTEGER, description: "Word-level accuracy score (0-100). Keep the original word's punctuation of targetText." },
                  phonemes: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      required: ["text", "score"],
                      properties: {
                        text: { type: Type.STRING, description: "IPA spelling of phonemes (e.g., 'ðɪs')." },
                        score: { type: Type.INTEGER }
                      }
                    }
                  }
                }
              }
            },
            improvementTip: { type: Type.STRING, description: "A highly actionable coaching feedback point explaining which sounds (like 'th', short 'vowels', liquids) require attention." }
          }
        },
        systemInstruction: "You are an AI Speech Scientist specialized in phonetic and word stress diagnostics for EFL (English as a Foreign Language)."
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, err, getMockPronunciationFeedback(targetText, speechTranscription), "Pronunciation Coach failed");
  }
});

// 4. Grammar Coach Analyzer & Practice Creator
app.post("/api/ai/grammar", async (req, res) => {
  const { text, category } = req.body;
  if (typeof text !== "string" || !text.trim()) {
    return badRequest(res, "'text' is required.");
  }
  const ai = getAI();

  if (!ai) {
    return res.json(getMockGrammarCheck(text, category));
  }

  try {
    const prompt = `Review this statement for English grammar performance. Focus on category: ${category || "General Grammar Rules"}
    Statement: "${text}"

    Detect mistakes, apply corrected phrasing, explain corresponding grammatical rules in depth with simple terms, list clear examples, and construct a bespoke practice multiple-choice question verifying they can perform the correct usage.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["original", "corrected", "errorCategory", "explanation", "ruleExplained", "practiceExercise"],
          properties: {
            original: { type: Type.STRING },
            corrected: { type: Type.STRING, description: "Corrected fully-reformed grammatical sentence." },
            errorCategory: { type: Type.STRING, description: "Tenses, Articles, Prepositions, Voice, Modals, Conditionals, Agreement, etc." },
            explanation: { type: Type.STRING, description: "Detailed summary of the mistakes found in the student's text." },
            ruleExplained: { type: Type.STRING, description: "A clean reference sheet explanation explaining the exact structural rule." },
            practiceExercise: {
              type: Type.OBJECT,
              required: ["prompt", "choices", "answer"],
              properties: {
                prompt: { type: Type.STRING, description: "A multiple-choice quiz question based on this specific rule." },
                choices: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly 3 or 4 answer choices." },
                answer: { type: Type.STRING, description: "The correct choice matching one of the options." }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    handleError(res, err, getMockGrammarCheck(text, category), "Grammar check failed");
  }
});

// 5. Writing Tutor Evaluator
app.post("/api/ai/writing", async (req, res) => {
  const { title, text, type } = req.body;
  if (typeof text !== "string" || !text.trim()) {
    return badRequest(res, "'text' is required.");
  }
  const ai = getAI();

  if (!ai) {
    return res.json(getMockWritingScoring(title, text, type));
  }

  try {
    const prompt = `Conduct an academic or professional evaluation of the draft below:
    - Topic Title: ${title}
    - Submission Type: ${type}
    - Text: "${text}"

    Analyze and score (0-100) across six pillars: Grammar, Vocabulary, Coherence, Clarity, Structure, Tone. Offer 3 constructive bullet suggestions, provide a premium rewritten drop-in option, and outline a 2-step improvement plan.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["scores", "suggestions", "rewrittenSample", "improvementPlan"],
          properties: {
            scores: {
              type: Type.OBJECT,
              required: ["grammar", "vocabulary", "coherence", "clarity", "structure", "tone", "overall"],
              properties: {
                grammar: { type: Type.INTEGER },
                vocabulary: { type: Type.INTEGER },
                coherence: { type: Type.INTEGER },
                clarity: { type: Type.INTEGER },
                structure: { type: Type.INTEGER },
                tone: { type: Type.INTEGER },
                overall: { type: Type.INTEGER }
              }
            },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Pointed structural feedback." },
            rewrittenSample: { type: Type.STRING, description: "A beautifully polished rewritten sample highlighting how to upgrade vocab." },
            improvementPlan: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Step-by-step guidance plan to reach the C1/C2 level." }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ id: Math.random().toString(36).substr(2, 9), title, text, type, ...parsed });
  } catch (err) {
    handleError(res, err, getMockWritingScoring(title, text, type), "Writing evaluation failed");
  }
});

// 6. Dynamic On-Demand Lesson Plan Generator
app.post("/api/ai/lessons/generate", async (req, res) => {
  const { category, difficulty, focusArea } = req.body;
  if (typeof category !== "string" || !category.trim()) {
    return badRequest(res, "'category' is required.");
  }
  const ai = getAI();

  if (!ai) {
    return res.json(getMockLesson(category, difficulty, focusArea));
  }

  try {
    const prompt = `Create a complete interactive lesson on English language studies.
    Category: ${category}
    Difficulty Level: ${difficulty}
    Topic Focus: ${focusArea || "Conversation and everyday skills"}

    Return an interactive lesson object with:
    - title
    - description
    - dialogue (if speaking or vocabulary - list speakers)
    - vocabulary list (words, parts of speech, phonetic spellings, descriptions, and helpful examples)
    - fundamental grammar rules
    - a core passage
    - 3 multiple-choice or fill-in-the-blank practice exercises verifying what was taught.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "description", "content"],
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            content: {
              type: Type.OBJECT,
              required: ["exercises"],
              properties: {
                dialogue: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["speaker", "text"],
                    properties: {
                      speaker: { type: Type.STRING },
                      text: { type: Type.STRING },
                      translation: { type: Type.STRING, description: "A translation of the sentence for beginners." }
                    }
                  }
                },
                vocabulary: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["word", "meaning", "phonetic", "partOfSpeech", "example"],
                    properties: {
                      word: { type: Type.STRING },
                      meaning: { type: Type.STRING },
                      phonetic: { type: Type.STRING },
                      partOfSpeech: { type: Type.STRING },
                      example: { type: Type.STRING },
                      translation: { type: Type.STRING }
                    }
                  }
                },
                grammarRules: { type: Type.ARRAY, items: { type: Type.STRING } },
                passage: { type: Type.STRING, description: "A reading passage if Category is reading, empty otherwise." },
                exercises: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["id", "type", "question", "options", "correctAnswer", "hint"],
                    properties: {
                      id: { type: Type.STRING },
                      type: { type: Type.STRING, description: "multiple-choice or fill-in-the-blank" },
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      correctAnswer: { type: Type.STRING },
                      hint: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        },
        systemInstruction: "You are an automated curriculum developer for EnglishAI, generating engaging interactive lessons."
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      id: "ai_gen_" + Math.random().toString(36).substr(2, 9),
      category,
      difficulty,
      xpValue: 120,
      ...parsed
    });
  } catch (err) {
    handleError(res, err, getMockLesson(category, difficulty, focusArea), "Lesson generation failed");
  }
});

// -------------------------------------------------------------
// Fallback Mocks (In case GEMINI_API_KEY is not defined or fails)
// -------------------------------------------------------------

function getMockOnboarding(profile: any) {
  return {
    learnerProfile: `EnglishAI diagnostic indicates ${profile.name} exhibits an active learning posture. Given their native language is ${profile.nativeLanguage || "not specified"}, they may experience phonological transfer (such as vowel lengthening, sound substitutions, or dropped prepositions). Their direct focus targets ${profile.goals?.join(", ") || "English fluency"}.`,
    strengths: [
      `Determined study schedule representing ${profile.dailyStudyGoal || 15} mins daily`,
      "High intrinsic motivation focused on key goals",
      "Excellent auditory capabilities matching interactive style"
    ],
    weaknesses: [
      "Vulnerable grammatical consistency in conversational speed",
      "Native language influence resulting in pauses or filler words",
      "Requires practice with complex conditionals and academic idioms"
    ],
    roadmap: [
      "Lesson 1: Foundations of Flawless Everyday Tenses",
      "Lesson 2: Sound Lab - Word Stress & Intonation Patterns",
      "Lesson 3: Advanced Idioms & Synonyms for Fluid Expressions",
      "Lesson 4: Public Interview & Fluency Capstone Simulation"
    ],
    cefrMapping: profile.currentLevel === "Beginner" ? "A1 - Breakthrough" :
                 profile.currentLevel === "Elementary" ? "A2 - Waystage" :
                 profile.currentLevel === "Intermediate" ? "B1 - Threshold" :
                 profile.currentLevel === "Upper Intermediate" ? "B2 - Vantage" : "C1 - Effective Operational Proficiency"
  };
}

function getMockChatResponse(messages: any[], scenario: string, level: string, nativeLanguage: string, lastUserText: string) {
  const greetings = [
    "That is really fascinating! Let's continue practicing. Tell me, how would you respond if someone asked you to describe your biggest passion or hobby?",
    "Wonderful! You are doing a fantastic job expressing yourself. What is the most critical skill you want to master in our current roleplay?",
    "I completely agree! In our current scene: '" + scenario + "', expressing our boundaries elegantly is key. What would you like to do next?",
    "Perfect choice of words. Let's practice active listening. Can you elaborate further on that point?"
  ];
  const replyText = greetings[Math.floor(Math.random() * greetings.length)];

  const corrections = [];
  if (lastUserText && (lastUserText.toLowerCase().includes("i is") || lastUserText.toLowerCase().includes("he go") || lastUserText.toLowerCase().includes("want learn"))) {
    corrections.push({
      original: lastUserText,
      corrected: lastUserText.replace("i is", "I am").replace("he go", "he goes").replace("want learn", "want to learn"),
      explanation: "Remember that subject-verb agreement is essential. We use 'I am' and 'he goes'. Additionally, the verb 'want' is followed by an infinitive with 'to'."
    });
  }

  return {
    replyText,
    corrections
  };
}

function getMockPronunciationFeedback(targetText: string, transcription: string) {
  const wordsInTarget = targetText.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/);
  const wordsInTrans = (transcription || "").toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/);

  const wordsEvaluations = wordsInTarget.map((w, idx) => {
    const isMatched = wordsInTrans.some(tw => tw.includes(w.toLowerCase()) || w.toLowerCase().includes(tw));
    const score = isMatched ? Math.floor(Math.random() * 15) + 85 : Math.floor(Math.random() * 20) + 40;
    return {
      word: w,
      score,
      phonemes: [
        { text: w.substring(0, 2), score },
        { text: w.substring(2) || "x", score: Math.round(score * 0.95) }
      ]
    };
  });

  const overall = Math.round(wordsEvaluations.reduce((acc, current) => acc + current.score, 0) / wordsEvaluations.length);

  return {
    pronunciation: overall,
    fluency: Math.min(100, Math.round(overall * 1.05)),
    confidence: Math.round(Math.random() * 15) + 80,
    intonation: Math.round(Math.random() * 20) + 75,
    stress: Math.round(Math.random() * 12) + 82,
    speed: 125,
    words: wordsEvaluations,
    improvementTip: "Good attempt! Pay special attention to the sibilant sounds and dental fricatives (like 'th'). Focus on holding vowel lengths slightly longer."
  };
}

function getMockGrammarCheck(text: string, category: string) {
  return {
    original: text,
    corrected: text.replace("don't has", "doesn't have").replace("i am agree", "I agree").replace("more better", "much better"),
    errorCategory: category || "Subject-Verb Agreement",
    explanation: "Detected auxiliary verbs or adjective double-comparatives that need correction. For example, 'more better' is redundant; use 'much better'. Similarly, 'agree' is a verb and shouldn't be preceded by 'am'.",
    ruleExplained: "In standard English, adjectives that are already in their comparative form (like 'better') do not use 'more'. For emphasis, pre-modify them with 'much' or 'far'. Verb structures like 'I agree' are active, so they do not require 'am'.",
    practiceExercise: {
      prompt: "Which of the following choices represents the correct sentence?",
      choices: [
        "This lesson is more better than the previous one.",
        "This lesson is much better than the previous one.",
        "This lesson is more much better than the previous one."
      ],
      answer: "This lesson is much better than the previous one."
    }
  };
}

function getMockWritingScoring(title: string, text: string, type: string) {
  const grammar = Math.round(Math.random() * 15) + 80;
  const vocabulary = Math.round(Math.random() * 18) + 78;
  const coherence = Math.round(Math.random() * 10) + 85;
  const clarity = Math.round(Math.random() * 12) + 82;
  const structure = Math.round(Math.random() * 10) + 84;
  const tone = Math.round(Math.random() * 15) + 80;
  const overall = Math.round((grammar + vocabulary + coherence + clarity + structure + tone) / 6);

  return {
    scores: { grammar, vocabulary, coherence, clarity, structure, tone, overall },
    suggestions: [
      "Try to integrate more formal conjunctive adverbs (like 'consequently', 'furthermore', 'nevertheless') to stitch thoughts more organically.",
      "Switch general adjectives like 'good' or 'bad' to premium exact equivalents (e.g., 'exemplary', 'substandard').",
      "Break down extremely long, run-on structures into elegant periodic sentences."
    ],
    rewrittenSample: text ? `[Upgraded Version]:\nRather than assuming a basic posture on the topic of "${title}", we must analyze how its underlying factors interlock. Under normal circumstances, this implies...` : "Sample is empty, please write more.",
    improvementPlan: [
      "Read native-speaker editorials daily and note sentence stems.",
      "Vary sentence openers: alternate between gerund clauses, adverbial qualifiers, and simple declaratives."
    ]
  };
}

function getMockLesson(category: string, difficulty: string, focusArea: string) {
  return {
    title: `Dynamic Mastery of ${category.toUpperCase()}: ${focusArea || "Key Communication Skills"}`,
    description: `A custom-generated ${difficulty} interactive lesson plan reviewing fundamental parameters, structure, and real-case scripts.`,
    content: {
      dialogue: [
        { speaker: "Sarah (AI Tutor)", text: "Hi! How can I assist you in your practice journey today?", translation: "నమస్కారం! ఈరోజు మీ సాధన ప్రయాణంలో నేను మీకు ఎలా సహాయపడగలను?" },
        { speaker: "Liam (Student)", text: "I would like to learn how to express my ideas clearly.", translation: "నేను నా ఆలోచనలను స్పష్టంగా వ్యక్తపరచడం నేర్చుకోవాలనుకుంటున్నాను." }
      ],
      vocabulary: [
        { word: "Eloquence", meaning: "Fluent, elegant, or persuasive speaking or writing.", phonetic: "/ˈel.ə.kwəns/", partOfSpeech: "noun", example: "Her natural eloquence held the entire audience captive.", translation: "వాగ్ధాటి" },
        { word: "Articulate", meaning: "Having or showing the ability to speak fluently and coherently.", phonetic: "/ɑːˈtɪk.jə.lət/", partOfSpeech: "adjective", example: "He is highly articulate under pressure.", translation: "స్పష్టంగా మాట్లాడగల" }
      ],
      grammarRules: [
        "Rule 1: Use transitional relative adverbs to construct compound thoughts.",
        "Rule 2: Never place prepositions redundantly at the terminal end of an inquiry."
      ],
      passage: category === "reading" ? "In the heart of modern commerce, outstanding communicative mastery is no longer a luxury—it has evolved into the cornerstone of career mobility. Professionals who articulate complex engineering workflows effortlessly unlock promotions at twice the velocity of their passive peers." : undefined,
      exercises: [
        {
          id: "ex_1",
          type: "multiple-choice",
          question: "Which option best fits the blank: She _______ described the detailed workflow so the client was satisfied.",
          options: ["eloquently", "eloquence", "eloquent"],
          correctAnswer: "eloquently",
          hint: "We need an adverb to modify the verb 'described'."
        },
        {
          id: "ex_2",
          type: "fill-in-the-blank",
          question: "Complete the synonym: 'Persuasive speaking style' refers to ____________.",
          options: ["eloquence", "silence", "shyness"],
          correctAnswer: "eloquence",
          hint: "Choose the noun referring to fluent, persuasive speaking."
        }
      ]
    }
  };
}

// Vite middleware integration for full-stack service
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve client SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Centralized error handler — catches body-parser errors (malformed JSON,
  // payload too large) and any uncaught route errors.
  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err?.type === "entity.too.large") {
      return res.status(413).json({ error: "Request payload too large." });
    }
    if (err?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    console.error("Unhandled server error:", err);
    res.status(500).json({ error: "Internal server error." });
  });

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  // Graceful shutdown: stop accepting connections, then exit.
  const shutdown = (signal: string) => {
    console.log(`\n${signal} received — shutting down gracefully...`);
    clearInterval(rateCleanup);
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });
    // Force-exit if connections don't drain in time.
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

startServer();
