<div align="center">

<img src="public/icon.svg" alt="Master Quest logo" width="120">

# Master Quest

**A gamified, desktop-first 40-day programming gym and PWA that turns local coding practice into a structured quest.**

[![Build Status](https://img.shields.io/github/actions/workflow/status/sumitrawat2417/master-quest/deploy.yml?branch=main)](https://github.com/sumitrawat2417/master-quest/actions)

**[Launch Live App](https://sumitrawat2417.github.io/master-quest/)** · [Report a Bug](https://github.com/sumitrawat2417/master-quest/issues) · [Request a Feature](https://github.com/sumitrawat2417/master-quest/issues)

</div>

---

## Overview

**Master Quest** is a desktop-first web application and installable Progressive Web App (PWA) for learners building problem-solving skills in Python (with optional C solutions for Days 1–8) across a 40-day curriculum.

**The problem:** Beginner programming platforms often trap learners inside browser textboxes with fill-in-the-blank exercises, while static textbooks and Markdown guides lack streak tracking, spaced repetition, and structured progression.

**The approach:** Master Quest follows a *"Code Locally, Track Gamified"* workflow. Learners write and run code in their own local editor (VS Code, IDLE, or terminal) alongside the app, while Master Quest tracks XP, ranks, streaks, progressive hints, and weekend spaced-repetition reviews entirely in the browser with no backend required.

## Features

### Quest Map and Progression
- **5 Worlds & 40 Daily Lessons:** Winding node trail grouped into *Starter Village* (Days 1–8), *Craftsman's Forge* (Days 9–18), *Clockwork Observatory* (Days 19–28), *Architect's Citadel* (Days 29–35), and *Dragon's Summit* (Days 36–40).
- **16 Milestone Boss Projects:** Placed between days along the map, scaling from *Tiny* (100 XP) to *Extreme* (600 XP), each with a mission brief, interactive requirements checklist, collapsible starter solution, and optional Level-Up challenges.
- **7-Rank Ladder & Certificate:** Tracks up to 9,710 base XP (`5,360 XP` from 200 challenges + `4,350 XP` from 16 projects) from *Curious Newbie* to *Coding Legend*, unlocking a downloadable PNG / printable Certificate of Completion at 9,200+ XP.
- **Guided vs. Free Explore Mode:** Sequential day/project unlocking by default, with a toggle in Settings or on the Quest Map to unlock all 40 days for interview-prep review.

### Daily Lesson Workspace
- **Concept Corner:** Bite-sized theory, comparison tables, and math notation rendered with KaTeX, plus a *"Read & Typed Examples"* check-off.
- **4-State Self-Check Question Cards:** Moves through `UNSOLVED` → `HINT_VIEWED` → `SOLUTION_REVEALED` → `COMPLETED` across 5 difficulty tiers (*Warm-up* 10 XP to *Boss* 80 XP), with an early-peek nudge, Python/C tabs, auto-revealed solutions upon solving, and an optional anti-copy coach reminder.
- **15-Minute Struggle Timer:** Built-in countdown timer (`15:00`) with start, pause, and reset controls in the lesson header.
- **Day Wrap-Up:** 1–5 confidence meter and *"Today I Learned"* reflection note saved per day.

### Retention, Reference & Backup
- **Weekend Boss Review:** Automatically queues questions solved with hints, days rated 3 or lower in confidence, or bookmarked quests into a 3-card spaced-repetition deck with a `+25 XP` bonus.
- **Searchable Knowledge Armory (`Ctrl+K`):** Quick reference hub with a Python Cheat Sheet, Python-to-C Translator, Debugging Error Decoder, Algorithm Pattern Playbook, Big-O Speed Guide, Problem-Solving Method, and Stuck Ladder.
- **Trophy Room & Heatmap:** Displays World-by-World XP bars, Rank progression, and an interactive 40-day confidence heatmap.
- **Local-First Persistence & PWA:** Saves state in `localStorage` with JSON export/copy/import backup, light/dark themes, and offline PWA support.

## Tech Stack

| Layer | Technology | Why |
| --- | --- | --- |
| Frontend UI | React `19.3.1`, TypeScript `7.0.2`, Tailwind CSS `4.3.5` | Typed component architecture and utility styling with light/dark theme tokens |
| Build & PWA | Vite `8.4.2`, `vite-plugin-pwa` `2.0.0` | Route code-splitting, static deployment, and Workbox offline precaching |
| Routing & State | React Router `7.18.7`, Zustand `5.1.0` | Deep-linked lesson/project routes and persisted `localStorage` store |
| Content Rendering | `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `prism-react-renderer` | Renders Markdown tables, KaTeX complexity math, and Python/C syntax blocks |
| Motion & Export | Framer Motion `15.0.2`, `canvas-confetti`, `lucide-react`, `html-to-image` | Vector icons, tactile animations, milestone confetti, and PNG certificate export |
| Curriculum Pipeline | Python `3.14` (`scripts/parse_curriculum.py`) | Parses curriculum Markdown into validated JSON data files |
| Testing | Vitest `5.1.2`, Testing Library, `jsdom`, Python `unittest` | Verifies game mechanics, 4-state UI flows, and curriculum JSON invariants |

## Architecture

```mermaid
flowchart LR
    A["Curriculum Markdown (local docs/)"] -->|"scripts/parse_curriculum.py"| B["src/data/*.json"]
    B --> C["React + Vite App (Lazy Routes)"]
    C <-->|"Read / Persist"| D["Zustand Store (localStorage)"]
    D --> E["JSON Backup Export / Import"]
```

A build-time Python script converts the curriculum source into three static JSON bundles (`curriculum.json`, `projects.json`, and `armory.json`) loaded directly by the React client. Because all code challenges are solved in the learner's own local editor, the web app runs purely client-side with zero backend servers and persists progress locally in the browser.

## Getting Started

### Prerequisites

- Node.js 22+ (matches `.github/workflows/deploy.yml`)
- Git
- Python 3.10+ *(only needed if regenerating `src/data/*.json` from curriculum Markdown)*

### Installation and run

```bash
git clone https://github.com/sumitrawat2417/master-quest.git
cd master-quest
npm install
npm run dev
```

### Verify it works

Open `http://localhost:5173/` in your browser. You should see the **Master Quest** header, Top Status HUD (Streak, XP, Rank), and the **World 1: Baby Steps** Quest Map starting at Day 1.

### Configuration

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_BASE_PATH` | Public base URL path used by Vite, the PWA manifest, and React Router | `/` |

## Usage

1. **Pick a Day on the Quest Map:** Start at **Day 1: Hello, Computer!** (or switch to *Free Explore* in Settings to jump to any day).
2. **Read & Type the Concept Corner:** Study the concept notes and type the examples into your local editor (VS Code, IDLE, or terminal), then mark the Concept Corner read.
3. **Attempt the 5 Daily Challenges:** Start the 15-minute Struggle Timer, code each solution locally, reveal hints only if stuck, and mark each quest solved to view the reference solution and earn XP.
4. **Wrap Up & Build Boss Projects:** Rate your confidence (1–5), log a short note, and complete milestone Boss Projects unlocked between days.
5. **Review & Back Up:** Re-solve flagged questions in **Weekend Review** (`+25 XP`), search syntax in **Knowledge Armory** (`Ctrl+K`), and export a JSON backup in **Settings**.

### Install as a PWA

- **Desktop (Chrome / Edge):** Click the install icon in the address bar while viewing the live app or `localhost:5173`.
- **Android (Chrome):** Open the browser menu and tap **Install app** or **Add to Home screen**.
- **iOS (Safari):** Tap the **Share** button and select **Add to Home Screen**.

## Project Structure

```text
MasterQuest/
├── .github/workflows/
│   └── deploy.yml              # GitHub Actions build, test, and Pages deploy
├── public/
│   └── icon.svg                # App icon and PWA emblem
├── scripts/
│   ├── parse_curriculum.py     # Curriculum Markdown-to-JSON generator
│   └── test_parser.py          # Parser validation tests
├── src/
│   ├── components/
│   │   ├── common/             # CodeBlock, MarkdownRenderer, QuestIcon, TactileButton
│   │   ├── layout/             # AppShell (desktop rail, HUD, mobile bottom nav)
│   │   ├── lesson/             # ConceptCorner, QuestionCard, StruggleTimer, DayWrapUp
│   │   ├── map/                # WorldSection winding path & Boss project nodes
│   │   ├── modals/             # CelebrationModal
│   │   └── trophy/             # CertificateCard (PNG & print export)
│   ├── data/                   # Generated curriculum.json, projects.json, armory.json
│   ├── pages/                  # Map, Lesson, Project, Armory, Review, Trophy, Settings
│   ├── store/                  # Zustand persisted user progress store
│   ├── tests/                  # Vitest game engine and UI tests
│   ├── types/                  # TypeScript curriculum and userState types
│   └── utils/                  # Ranks, streak + freeze, spaced repetition, progression
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## Testing

```bash
npm test
```

Runs `vitest run` across 3 test suites (13 tests covering rank thresholds, streak and Weekend Freeze rules, spaced repetition, guided/free unlocking, JSON backup import/export, 4-state `QuestionCard` transitions, Armory search filtering, Weekend Review bonus, and Certificate unlock gating).

Additional checks:

```bash
npm run typecheck     # TypeScript strict check (tsc --noEmit)
npm run test:parser   # Python unittest checks on curriculum JSON totals (9,710 XP)
npm run build         # Type-check and build production PWA bundle into dist/
```

## Deployment

- **Live version:** https://sumitrawat2417.github.io/master-quest/
- **Hosted on:** GitHub Pages via [deploy.yml](.github/workflows/deploy.yml)
- **How it deploys:** Every push to `main` runs `npm ci`, `npm test`, builds with `VITE_BASE_PATH=/master-quest/`, copies `dist/index.html` to `dist/404.html` for SPA route refreshes, and deploys `./dist` using `actions/deploy-pages@v4`.

## Status and Known Limitations

**Status:** Deployed v1 web app and PWA on GitHub Pages.

- **Local-only storage:** Progress is saved in browser `localStorage` with manual JSON backup export/import; there is no user authentication or cross-device cloud sync yet.
- **Honor-system verification:** There is no embedded code compiler or automated test grader by design; learners verify code execution in their local environment.
- **Private curriculum source:** Raw source files in `docs/` are gitignored and not published to GitHub; the generated JSON files in `src/data/` power the app.

## License

No license file (`LICENSE`) has been specified for this repository; all rights are reserved by default.

---

<div align="center">

**Designed and developed by [Forbit](https://github.com/sumitrawat2417) (Sumit Rawat)**

[GitHub](https://github.com/sumitrawat2417)

</div>
