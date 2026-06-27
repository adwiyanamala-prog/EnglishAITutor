# EnglishAI Tutor — Feature Improvement Proposals

A prioritized catalogue of improvements: **(A) completing/strengthening features that
already exist** and **(B) net-new features**. Each item notes the value it adds, the
effort, and the concrete touch-points in the current codebase so it can go straight into
a backlog.

Legend — Effort: 🟢 small (hours) · 🟡 medium (1–2 days) · 🔴 large (multi-day).

---

## A. Finish / strengthen EXISTING features

These are partially-built or stubbed; the wiring or data is missing, so users hit dead
ends or fake results today. **Highest value — they make shipped features actually work.**

### A1. Grade the Reading comprehension quiz for real 🟢 — HIGH
**Today:** `handleEvaluateReading` (`App.tsx:1117`) hardcodes `accuracy: 100` and
`comprehension: 100` regardless of the answers the student selected. The reading module
*looks* complete but never actually evaluates the MCQs in `readAnswers`.
**Improve:** Compare `readAnswers` against each passage question's correct option (the
reading passages in `mockData.ts` already carry questions), compute real
comprehension %, and surface wrong answers with explanations. Keep the WPM calc that's
already correct.
**Value:** Turns a placebo feature into a genuine assessment — directly affects learner
trust and the analytics that feed the dashboard/teacher views.

### A2. Wire up the Speaking Challenges that already exist 🟡 — HIGH
**Today:** `getSpeakingTasks()` is imported in `App.tsx:48` but **never used** — the
speaking-challenge dataset (`mockData.ts:334`) is dead code. There's no dedicated
speaking-prompt practice surface; pronunciation lab only checks a single target line.
**Improve:** Add a "Speaking Challenges" panel (reuse the Pronunciation Lab UI) that
iterates `getSpeakingTasks()` prompts, records via the existing waveform simulator, and
scores through the existing `/api/ai/pronunciation` endpoint. No backend work needed.
**Value:** Unlocks an entire built-but-hidden practice mode for ~½ day of UI work.

### A3. Persist student progress (XP, streak, badges, history) 🟡 — HIGH
**Today:** All state (`studentProfile`, lesson completions, scores) is in-memory and
resets on reload — `awardXP` (`App.tsx:1074`) increments XP that vanishes on refresh.
Streak logic (`prev.streak % 8`) is also cosmetic.
**Improve:** Persist to `localStorage` first (zero-infra), then graduate to a real
`/api/progress` store. Add a proper daily-streak calculation based on last-active date.
**Value:** Gamification only motivates if it accumulates. This is the backbone for
retention and for the parent/teacher dashboards being truthful.

### A4. Make Teacher & Parent dashboards reflect real student activity 🟡 — MEDIUM
**Today:** Teacher (`App.tsx:3033`) and Parent (`App.tsx:3261`) views read from static
`generateStudents()` / `PARENT_KIDS` mock arrays, disconnected from what the logged-in
student actually does.
**Improve:** Once A3 lands, derive teacher/parent metrics from the persisted student
record (lessons completed, average scores, last activity). Add a "assign lesson"
action that actually pushes a lesson into the student's queue.
**Value:** Converts three separate demo surfaces into one coherent product loop.

### A5. Show grammar/writing/pronunciation history & trends 🟢 — MEDIUM
**Today:** Every AI evaluation (grammar, writing, pronunciation) is shown once and
discarded. The dashboard charts (`DashboardCharts.tsx`) use synthetic data.
**Improve:** Append each evaluation result to a per-skill history array (persisted via
A3) and feed the real series into `StudentSkillChart` / `GamifiedWeeklyProgressChart`.
**Value:** "Am I improving?" is the #1 learner question; right now the app can't answer it.

### A6. Surface the AI mock-mode banner to the user 🟢 — LOW/MEDIUM
**Today:** The server returns `_isMock: true` when `GEMINI_API_KEY` is missing/invalid
(`server.ts:56`), but the UI silently shows mock data as if it were real AI output.
**Improve:** Detect `_isMock` in fetch handlers and show a small "Demo AI (sample
feedback)" pill so users/teachers know when responses aren't live-generated.
**Value:** Honesty + easier debugging of API-key issues in deployments.

### A7. Reset game state when difficulty/game changes 🟢 — LOW
**Today:** Switching `gameDifficulty` or `selectedGame` (`App.tsx:417-418`) doesn't reset
`sorterIndex`/`detectiveIndex`, so the index can point past the new pool's bounds.
**Improve:** Add an effect that resets the relevant game state on difficulty/game change.
**Value:** Removes a latent crash/blank-state bug in the Grammar Games.

---

## B. NET-NEW features (ranked by value/effort)

### B1. Spaced-Repetition review session (SRS) 🟡 — HIGH
**Hook:** `spacedRepetitionList` and `VocabWord.spacedRepetitionDate` / `masteryScore`
already exist in state and types (`types.ts:121-122`) but there's no review *session*.
**Build:** A "Review Due Words" flow (Leitner/SM-2 lite): show due cards, grade
recall (Again/Hard/Good/Easy), update `masteryScore` + next due date, persist via A3.
**Value:** Vocabulary retention is the core of language learning; the data model is
already 80% there. Biggest learning-outcome ROI on the list.

### B2. Real microphone capture + speech-to-text 🔴 — HIGH
**Today:** The waveform is a `Math.random()` simulator (`App.tsx:610`) and pronunciation
input is typed text, not speech. `SpeechSynthesis` (TTS) already works.
**Build:** Use the Web Speech API `SpeechRecognition` (or MediaRecorder + a STT endpoint)
to capture real audio, transcribe it, and feed the transcript to the existing
`/api/ai/pronunciation` and `/api/ai/chat` endpoints.
**Value:** Transforms the app from "type what you'd say" to genuine spoken practice —
the single most differentiating feature for an English *speaking* coach.

### B3. Daily Challenge / streak quest 🟢 — HIGH
**Hook:** Streak + XP already in the header (`App.tsx:1306`).
**Build:** One rotating "Daily Challenge" (e.g. 1 grammar fix + 1 speaking line + 5
vocab reviews) with a bonus-XP reward and streak protection. Pull tasks from existing
modules.
**Value:** Proven retention mechanic; cheap to build on existing content.

### B4. Achievements/Badge engine with unlock toasts 🟡 — MEDIUM
**Today:** `GENERAL_BADGES` exist and `awardXP` pushes one badge conditionally, but
there's no rule engine or celebratory feedback (the `playSound('victory')` exists).
**Build:** A declarative rule set (e.g. "10 lessons", "7-day streak", "90+ pronunciation")
evaluated after each action, with an animated unlock toast (motion is already a dep).
**Value:** Deepens the gamification the product clearly aims for, with assets already present.

### B5. Learning roadmap → one-click lesson generation 🟢 — MEDIUM
**Hook:** Onboarding produces a 4-step `roadmap` (`AIAnalysisOutput.roadmap`) and
`handleStudyRecommendLesson` (`App.tsx:1132`) already maps a roadmap title to the lesson
generator form — but it only navigates; it doesn't generate.
**Build:** Make each roadmap step a button that calls `/api/ai/lessons/generate` with
that focus area and tracks completion, turning the roadmap into a real curriculum path.
**Value:** Closes the loop between diagnostic and daily practice with minimal new code.

### B6. Conversation scenario library + free-talk mode 🟡 — MEDIUM
**Today:** One hardcoded scenario ("Airport Check-In", `App.tsx:491`).
**Build:** A picker of scenarios (restaurant, interview, doctor, travel…) plus a
"free conversation" mode; pass the selected scenario to the existing `/api/ai/chat`.
**Value:** Massively expands replay value of the strongest existing feature for trivial effort.

### B7. Export / share a progress report (PDF) 🟡 — MEDIUM
**Build:** A "Download report" action on the dashboard/parent view that renders current
skills, scores, streak, and roadmap to a printable/PDF layout.
**Value:** High perceived value for parents and teachers; great for word-of-mouth sharing.

### B8. Auth + multi-user accounts 🔴 — MEDIUM (foundational)
**Today:** Roles are a UI switch (`currentRole`); there's no real user identity.
**Build:** Lightweight auth (email magic-link or OAuth), per-user persisted profiles,
and real role separation. Prerequisite for any multi-student teacher/parent reality.
**Value:** Required to move from impressive demo → deployable product.

### B9. Accessibility & i18n of the UI shell 🟡 — MEDIUM
**Build:** Keyboard navigation + ARIA on the tab/role switchers, captions for TTS, and
externalize UI strings (the app already centers on native-language support — `SUPPORTED_LANGUAGES`
exists). A `prefers-reduced-motion` guard for the heavy framer-motion/`animate-pulse` usage.
**Value:** Broadens the addressable audience (the target users are non-native, often young).

### B10. Offline-friendly PWA 🟡 — LOW/MEDIUM
**Build:** Add a manifest + service worker so vocabulary review and cached lessons work
offline; install-to-home-screen for mobile learners.
**Value:** Important for the likely mobile, intermittent-connectivity user base.

---

## Suggested sequencing

1. **Make existing things true:** A1, A3, A7, A6 (quick wins that remove fake/broken behavior).
2. **Unlock built-but-hidden value:** A2 (speaking), B5 (roadmap→lessons), B6 (scenarios).
3. **Retention layer:** B1 (SRS), B3 (daily challenge), B4 (achievements), A5 (trends).
4. **Platform leap:** B2 (real speech), B8 (auth), then B7/B9/B10 as polish/reach.

> Note: the AI backend already returns rich mock data when `GEMINI_API_KEY` is absent
> (`server.ts`), so every item above is demoable without live API keys.
