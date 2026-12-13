# Master Quest

A gamified, desktop-first **40-day computational thinking & programming gym** inspired by Duolingo's playful progression loop.

**Live App:** https://sumitrawat2417.github.io/master-quest/

> **Core Philosophy — "Code Locally, Track Gamified"**
> Write and run code in your own real-world editor (VS Code, IDLE, terminal, or `gcc`) while Master Quest guides your daily lessons, tracks your streak and XP, reveals progressive hints, and turns 40 days of practice into an interactive adventure.

---

## What's Inside

- **5 Worlds & 40 Daily Lessons:**
  1. **World 1 — Baby Steps** *(Days 1–8)*: Output, variables, conditionals, loops, digits, patterns
  2. **World 2 — Building Blocks** *(Days 9–18)*: Strings, lists, functions, sets, dictionaries, matrices, files
  3. **World 3 — Logic Lab** *(Days 19–28)*: Number theory, searching, sorting, recursion, sliding windows, bit manipulation
  4. **World 4 — Data Structures & OOP** *(Days 29–35)*: OOP, stacks, queues, linked lists, hashing, heaps, trees, graphs
  5. **World 5 — Algorithm Warrior** *(Days 36–40)*: Dynamic programming, greedy algorithms, backtracking, tries, topological sort
- **200 Graded Challenges** (`5,360 XP`) across 5 tiers (*Warm-up* to *Boss*) with a 15-minute struggle timer, progressive hints, Python solutions (+ C versions for Days 1–8), and *"Why it works"* breakdowns.
- **16 Milestone Boss Projects** (`4,350 XP`) from *Mad Libs* to a *Sudoku Solver* and *Text Adventure RPG Engine*.
- **7-Rank Progression Ladder** (`9,710 XP` total) from *Curious Newbie* to *Coding Legend*, unlocking a downloadable Certificate of Completion.
- **Knowledge Armory:** Built-in searchable Python Cheat Sheet, Python-to-C Translator, Debugging Error Decoder, Pattern Playbook, and Big-O Guide.
- **Spaced Repetition:** Flagged or low-confidence questions queue automatically into a Weekend Boss Review.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **State & Persistence:** Zustand (`localStorage` persistence + JSON export/import backup) + PWA offline support (`vite-plugin-pwa`)
- **UI, Icons & Motion:** `lucide-react` vector icons, `framer-motion`, `canvas-confetti`
- **Lesson Rendering:** `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `prism-react-renderer`
- **Certificate Export:** `html-to-image`
- **Testing:** Vitest, Testing Library, Python `unittest`

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Validate curriculum parser
npm run test:parser

# Type-check & build production PWA bundle
npm run build
```

---

## Project Roadmap

- [x] **Part 0:** Repository setup, `.gitignore`, and project README
- [x] **Part 1:** Vite + TypeScript + Tailwind + PWA setup & curriculum data pipeline
- [x] **Part 2:** Core game engine (XP, ranks, streaks, 4-state question flow, spaced repetition)
- [x] **Part 3:** Duolingo-inspired Quest Map, Daily Lesson Workspace & Boss Project Arena
- [x] **Part 4:** Knowledge Armory (`Ctrl+K`), Weekend Review, Trophy Room, Certificate Generator & Settings Backup
- [x] **Part 5:** Route code-splitting, responsive desktop/mobile polish & final verification
