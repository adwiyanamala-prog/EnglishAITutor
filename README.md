# EnglishAI Tutor

An AI-powered English learning platform that helps children, students, and professionals improve spoken English, pronunciation, grammar, and fluency with real-time feedback and progress tracking.

Built with **React 19 + Vite**, an **Express** API, and **Google Gemini**. When no valid Gemini key is configured, the server transparently falls back to rich mock responses so the app stays fully usable for demos.

## Features

- Conversation coach with live speech recognition (Web Speech API) and grammar correction
- Pronunciation lab with word-by-word phoneme scoring
- Grammar and writing evaluators
- On-demand AI lesson generation
- Gamified dashboard: XP, streaks, badges, spaced repetition
- Learner progress persists across refreshes (localStorage)

## Prerequisites

- Node.js 18+

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (copy the template) and set your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Get a key from [Google AI Studio](https://aistudio.google.com/apikey). A valid
   key starts with `AIzaSy`. If the key is missing or invalid, the app runs on
   built-in mock data and shows a banner.
3. Start the dev server:
   ```bash
   npm run dev
   ```
   The app is served at http://localhost:3000.

## Environment variables

See [.env.example](.env.example) for the full list. Key ones:

| Variable | Default | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | _(none)_ | Gemini API key. Falls back to mock data if unset/invalid. |
| `GEMINI_MODEL` | `gemini-3.5-flash` | Model id used for all AI calls. |
| `PORT` | `3000` | Server port. |
| `NODE_ENV` | `development` | `production` serves the built static bundle. |
| `RATE_LIMIT_MAX` | `30` | Max AI requests per IP per minute. |

> **Security note:** never commit a real key. `.env` is git-ignored; only
> `.env.example` is tracked. If a key has ever been committed or shared, rotate
> it in Google AI Studio.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the full-stack app via Vite middleware + Express. |
| `npm run build` | Build the client and bundle the server to `dist/`. |
| `npm start` | Run the production build (`NODE_ENV=production`). |
| `npm run lint` | Type-check with `tsc --noEmit`. |
| `npm run clean` | Remove the `dist/` directory. |

## Production

```bash
npm run build
NODE_ENV=production npm start
```

The server adds gzip compression, security headers, per-IP rate limiting on
`/api/ai/*`, request-size limits, and graceful shutdown.

## Notes & limitations

- Persistence is client-side only (localStorage); there is no database or auth yet.
- Speech recognition requires a browser that supports the Web Speech API
  (Chrome/Edge). Unsupported browsers fall back to typed input.
