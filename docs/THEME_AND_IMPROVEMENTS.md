# Young Scientist Theme + Value-Adding Improvements

## 1. The "Young Scientist" Theme (the attached banner)

The attached green→blue gradient banner ("Become a Young Scientist!") is now a
selectable application theme.

### What was already present
A `scientist` entry already existed in the `THEMES` map in `src/App.tsx`
(emerald→blue gradient, `🔬 Young Scientist`). It appeared in the theme dropdown
but was only **partially wired in**.

### What was completed
| Gap | Fix | Location |
|-----|-----|----------|
| Header edition badge fell through to "Ocean Breeze Core" | Added `scientist → 'Young Scientist Lab'` branch | `src/App.tsx` header badge ternary |
| No dashboard-wide colour remap (the other 3 themes each ship a `.theme-override-*` block that recolours hard-coded `slate`/`teal`/`indigo` utility classes) | Added a `.theme-override-scientist` CSS block remapping teal→emerald (`#10b981/#34d399`) and indigo→blue (`#2563eb/#60a5fa`) | `src/App.tsx` `<style>` block |

The theme reuses the existing gradient accent already defined in `THEMES.scientist`
(`from-emerald-400 to-blue-500`), which matches the banner's left-green / right-blue
gradient. Select it from the **Theme** dropdown in the header.

### How the theme system works (for future additions)
1. Add an entry to the `THEMES` object (`src/App.tsx`) — it auto-populates the dropdown.
2. Add a label branch to the header edition-badge ternary.
3. (Optional but recommended) Add a `.theme-override-<id>` CSS block so the parts of
   the dashboard that use hard-coded Tailwind colours (much of `GamifiedDashboard.tsx`
   and the lesson player) adopt the new palette. **This is the main source of theme
   inconsistency today — see improvement #1.**

---

## 2. Suggested Improvements (ranked by value)

### High value
1. **Replace per-theme CSS-override hacks with CSS variables / `data-theme`.**
   Today each theme needs a hand-maintained `.theme-override-*` block with `!important`
   overrides of literal colour classes (`bg-slate-900`, `text-teal-400`, …). This is
   brittle, duplicated, and the reason new themes look half-styled until the block is
   written. Define semantic CSS custom properties (`--surface`, `--surface-sub`,
   `--accent`, `--accent-text`, `--muted`) set per `data-theme`, and have components
   consume `bg-[var(--surface)]`. New themes then become ~10 lines of variables with
   zero overrides.

2. **Persist theme + profile selection.** `themeMode`, `currentRole`, and
   `studentProfile` reset on every reload. Persist to `localStorage` (and honour
   `prefers-color-scheme` for first visit). One `useEffect` per piece of state.

3. **Theme preview swatches in the selector.** The dropdown only shows emoji + name.
   Render a small gradient/colour swatch per option so users pick visually — directly
   leverages the `chartAccent`/`chartSecondary`/`headerLogo` already in each theme.

### Medium value
4. **Centralise theme typing.** `setThemeMode(e.target.value as any)` and the
   `THEMES[themeMode]` index both cast through `any`. Export a
   `type ThemeId = keyof typeof THEMES` and type the state/handlers with it to catch
   missing wiring (like the badge branch) at compile time instead of at runtime.

5. **Accessibility pass on themes.** Verify text/background contrast meets WCAG AA for
   each palette (the muted `text-slate-400` on dark surfaces is borderline). Add a
   visible focus ring token per theme; add `prefers-reduced-motion` guards around the
   `animate-pulse` / framer-motion entrance animations.

6. **A light / high-contrast theme.** All four current themes are dark. A light theme
   widens usability (bright classrooms, low-vision users) and is nearly free once
   improvement #1 (CSS variables) lands.

### Lower value / polish
7. **Extract `THEMES`, `playSound`, and the game pools out of `App.tsx`.** `App.tsx` is
   ~3.7k lines; moving themes to `src/theme/themes.ts`, sound to `src/lib/audio.ts`, and
   game pools to `src/data/` improves readability and makes the theme system testable.

8. **Theme-aware game/feedback colours.** Mad Libs answers and several feedback chips are
   hard-coded teal (`text-teal-300`, `bg-teal-500/15`) and only look right in the default
   theme; route them through the active theme's accent tokens.

9. **Document the theme contract** in the repo README so contributors know the 3 wiring
   steps above.

---

## Files changed for the theme work
- `src/App.tsx` — header badge label branch + `.theme-override-scientist` CSS block.
  (The `THEMES.scientist` entry itself already existed.)
