# Learning Demand Targets

> **Turns a Learning Demands CSV into checkable observation cards with notes, filters and round-trip progress export.**  
> **Deliverable:** `learning-demand-targets-standalone.html` (193.7 KB) — one self-contained HTML file. No install, no server, no account.  
> **Project Folder:** `<app-root>`  
> **Stack:** React 18 + TypeScript 5 + Vite 5 + `lucide-react`  
> **Date:** December 2026  

[![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.11-646cff.svg)](https://vite.dev/)
[![Lucide Icons](https://img.shields.io/badge/Lucide-React-f56565.svg)](https://lucide.dev/)
[![Client Side](https://img.shields.io/badge/Architecture-100%25%20Client--Side-brightgreen.svg)](#-data-privacy--persistence)
[![Standalone Bundle](https://img.shields.io/badge/Deliverable-Single--File%20HTML-14b8a6.svg)](#-standalone-single-file-edition)

---

## 🌟 Overview

**Learning Demand Targets** is a browser-native observation tracker for observers, analysts, exercise
planners and technical evaluators. It converts dense, multi-column Learning Demands spreadsheets into
an ergonomic, high-contrast card grid with dual-checkbox completion tracking, per-card scratchpads,
real-time filtering, and CSV export that can be re-imported later with all progress intact.

It runs entirely on the client side: an RFC 4180 parser reads the CSV, each row is fingerprinted with
a deterministic FNV-1a hash so progress re-links on re-import, and checks and notes are written to
browser `localStorage` on every change and rehydrated synchronously on load. The whole application
ships as one self-contained HTML file that opens straight from disk.

It exists because working a spreadsheet during active field operations fights you:

- **Cramped cells** truncate the observation criteria exactly when they need reading.
- **Accidental overwrites** and broken formulas mid-exercise.
- **No clear visual completion state** between partially observed and fully satisfied targets.
- **Lost notes and awkward clipboard copying** when moving observations into chat, logs or briefs.

---

## 🚀 Key Features

### 📥 1. RFC 4180 CSV Ingestion & In-App Help (`src/components/CsvImportBar.tsx`, `src/utils/csvParser.ts`, `src/utils/sampleCsv.ts`, `src/components/HowToGuideModal.tsx`)
- **Four ways in:** Upload a `.csv` through the OS file picker, drag-and-drop onto the import zone, paste raw CSV via the **`Paste CSV`** modal, or click **`Load Sample`** to load four built-in Exercise Iron Compass rows.
- **Parser resilience:** Handles UTF-8 byte-order marks, escaped quotation marks (`""`), embedded commas and multiline fields, extracts only the six core operational columns, and silently drops the rest.
- **`Replace` vs. `Append`:** Wipe the deck with a fresh import, or merge new rows into an ongoing observation session.
- **In-app help:** A `?` button in the header opens the scrollable **How-To Guide** modal, which closes on `Escape`.

### 🃏 2. Card Ergonomics, Copying, Notes & Dual-Check Completion (`src/components/LearningDemandCard.tsx`, `src/components/CardNotesModal.tsx`, `src/utils/clipboard.ts`)
- **Accident-proof highlighting:** Every text region (`Short Description`, `Event`, `Demand`, `Criteria`, `Unit`, `WFF`) is `user-select: text` and isolated from form labels, so dragging to highlight never toggles a checkbox.
- **Two levels of copy:** A card-level **`Copy`** button formats the whole card — status tags and notes included — as clean plain text, and quick copy icons inside the **Demand** and **Observation Criteria** boxes copy a single snippet. Both use a `file://`-safe clipboard helper.
- **Per-card notes:** A **`Notes`** button opens an isolated notepad modal and lights up teal `#2dd4bf` when observations are recorded; **`Clear`** empties it.
- **Dual-check completion:** Independent **Event-Specific Demand** and **Observation Criteria** checkboxes, so a demand that merely occurred is distinguishable from one where every criterion was observed.

### 🔎 3. Real-Time Metrics, Filters & Search (`src/components/FilterBar.tsx`, `src/App.tsx`)
- **Live progress header:** Active card count, fully completed count, and an animated overall completion bar.
- **Status tabs:** **`All`**, **`Unfinished`**, **`Completed`**.
- **Deep search:** Case-insensitive full-text match across subtopics, events, demands, criteria, units, warfighting functions **and** observer notes.
- **Dynamic dropdowns:** Auto-populated filters for **Event / Exercise**, **Assessed Unit** and **Warfighting Function**.
- **Destructive controls confirm first:** **`Reset Checks`** ("Reset all Event-Specific Demand and Observation Criteria checkboxes to Unfinished?") and **`Clear Cards`** ("Clear all imported Learning Demand Target cards, checks, and notes from this browser?").

### 💾 4. Deterministic Keying & Persistent Progress (`src/utils/storage.ts`, `src/utils/csvParser.ts`, `src/App.tsx`)
- **Content-derived row keys:** Each imported row is normalized and hashed with 32-bit **FNV-1a** into `ldt_<hash>`; duplicate rows inside one file get collision-free `_1`, `_2` suffixes.
- **Re-imports re-link:** Because keys come from content rather than row position, re-importing the same CSV — or a revised sheet containing the same targets — instantly restores every checked box and written note.
- **Synchronous hydration:** State loads from `localStorage` during the initial React mount, so there is no layout shift or checkbox flicker.

### 📤 5. Bidirectional CSV Progress Export (`src/components/FilterBar.tsx`, `src/utils/csvParser.ts`)
- **Full export:** **`Export CSV`** writes `<OriginalFileName>_progress.csv`, preserving all original columns and appending `Demand Completed`, `Criteria Completed` and `Notes`.
- **Filtered export:** **`Export Filtered (N)`** exports only the currently visible cards as `YYYY-MM-DD_<Event>_<SourceName>_filtered.csv`.
- **Round-trip capable:** Any exported progress CSV can be re-imported later; the parser recognizes the completion and notes columns and restores the workspace.

### 📦 6. Single-File Standalone Build (`scripts/build-standalone.mjs`, `vite.config.ts`)
- **One portable artifact:** `npm run build:standalone` inlines the entire React app, CSS and Lucide icon set into `learning-demand-targets-standalone.html` (193.7 KB).
- **Zero external requests:** No webfont, CDN or API call — the built file contains no remote `href` or `src` at all, so it runs from `file://` with no server, Node.js or internet connection.

---

## 📚 Documentation

This project follows the Web App Framework documentation set. Every document is mirrored to Obsidian
as `LDT — <name>.md`.

| Document | Repo file | For |
|---|---|---|
| [[LDT — Overview]] *(this hub)* | `README.md` | Everyone |
| [[LDT — Agents Guide]] | `AGENTS.md` | Developers, AI agents |
| [[LDT — Architecture & Data Model]] | `ARCHITECTURE.md` | Developers |
| [[LDT — Debugging Index]] | `DEBUGGING_INDEX.md` | Devs, testers, bug reporters |
| [[LDT — How To Run Locally]] | `HOW_TO_RUN_LOCALLY.md` | Developers |
| [[LDT — How To Guide]] | `HOW_TO_GUIDE.md` | Operators |
| [[LDT — New User Guide]] | `Informationals/New User Guide — Learning Demand Targets.md` | New users |
| [[LDT — Executive Summary]] | `Informationals/Executive Summary — Learning Demand Targets.md` | Leadership, security |
| [[LDT — Deployment Guide]] | `DEPLOYMENT_GUIDE.md` | Developers, hosts |
| [[LDT — How-To Flowchart Image Prompt]] | *(Obsidian only)* | Whoever makes the onboarding poster |
| Session log | `session-log.md` | Developers, agents |

Report bugs against the numbered items in `DEBUGGING_INDEX.md` (`1.1`–`13.5`) — for example
"check `4.3` and `7.2`" — rather than describing them in prose.

---

## 🎯 Card Status Lifecycle

Each card's border and badge communicate its observation state:

| State | Checkbox Status | Card Border | Status Badge | Meaning |
|---|---|---|---|---|
| **Unfinished** | 0 of 2 checked | Cyan `#38bdf8` | `Unfinished` (Slate) | Target has not been observed yet. |
| **1/2 Done** | 1 of 2 checked | Amber `#f59e0b` | `1/2 Done` (Amber) | Partial observation — Demand or Criteria checked. |
| **Completed** | 2 of 2 checked | Emerald `#10b981` | `Completed` (Emerald) | Fully observed and verified against criteria. |

The grid sits on dark slate `#020617` with teal `#2dd4bf` card headers.

---

## 📑 CSV Data Schema

### Input columns

Headers are matched case-insensitively and tolerate whitespace variation. Any additional spreadsheet
columns are ignored.

| Column Header | Required | Description | Card Placement |
|---|---|---|---|
| `Short Description` | **Yes** | Subtopic / primary title of the learning demand | Large teal header `#2dd4bf` |
| `Event / Exercise` | Optional | Name or code of the exercise or event | Subtitle context bar |
| `Event-Specific Demand` | Optional | Specific operational challenge or task | Tracked box #1, with checkbox |
| `Observation Criteria` | Optional | Standards, conditions and evaluation metrics | Tracked box #2, with checkbox |
| `Assessed Unit` | Optional | Unit or organization being evaluated | Footer pill (`Assessed Unit:`) |
| `Warfighting Function` | Optional | WFF domain (e.g. Command & Control, Fires, Intel) | Footer pill (`WFF:`) |

### Exported progress

**`Export CSV`** and **`Export Filtered (N)`** write RFC 4180 CSV, quoting any field containing a
comma or newline:

```csv
Short Description,Event / Exercise,Event-Specific Demand,Observation Criteria,Assessed Unit,Warfighting Function,Demand Completed,Criteria Completed,Notes
"C2 Resilience Under Jamming","Exercise Iron Compass","Maintain alternate HF communications...","Primary and alternate nets establish coms within 15 minutes...","1st BCT","Command and Control","TRUE","TRUE","Observed HF net link established at 0814Z."
```

---

## 🏗️ Architecture & Tech Stack

```text
┌──────────────────────────────────────────────────────────────────────┐
│                      Browser Client (no server)                      │
│                                                                      │
│   ┌────────────────────────┐        ┌────────────────────────────┐   │
│   │ CsvImportBar           │ ─────▶ │ Card grid                  │   │
│   │ file / drop / paste /  │        │ (LearningDemandCard.tsx)   │   │
│   │ Load Sample            │        │ dual checks, notes, copy   │   │
│   └────────────────────────┘        └─────────────┬──────────────┘   │
│      RFC 4180 parse +                             │ every change     │
│      FNV-1a row keys                              ▼                  │
│                            ┌────────────────────────────────────┐    │
│                            │ localStorage (3 keys)              │    │
│                            │ _v1_state / _v1_progress /         │    │
│                            │ _v1_notes — hydrated on mount      │    │
│                            └─────────────────┬──────────────────┘    │
│                                              │                       │
│      FilterBar: tabs, search, dropdowns ─────┤                       │
│                                              ▼                       │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │ Export CSV  /  Export Filtered (N)  — re-importable          │   │
│   └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

- **Frontend Core:** React 18.3.1, TypeScript 5.6.3, Vite 5.4.11
- **UI & Icons:** Hand-written CSS in `src/index.css` (no CSS framework), `lucide-react`
- **Client Storage:** `localStorage`, three keys under `learning_demand_targets_v1_`
- **Bundling:** Vite production build plus `scripts/build-standalone.mjs`
- **Backend:** None. No server, no database, no account, no telemetry.

Full type definitions, the FNV-1a keying scheme and the component tree are in
[[LDT — Architecture & Data Model]].

---

## 🔒 Data, Privacy & Persistence

- **Everything stays in the browser.** No analytics, tracking pixels, CDNs, remote web fonts or API calls. `index.html` deliberately loads no webfont, and the built standalone file contains zero remote references.
- **Storage keys used:**
  - `learning_demand_targets_v1_state` — imported card definitions, source file name, import timestamp
  - `learning_demand_targets_v1_progress` — deterministic row key → the two checkbox states
  - `learning_demand_targets_v1_notes` — deterministic row key → note text
- **Tied to the browser profile and the file's location.** Moving or renaming `learning-demand-targets-standalone.html`, or opening it in a different browser, starts with an empty deck.
- **Private/Incognito windows clear storage when they close.** Use a normal browser profile for work you need to keep.

---

## 📁 Project Directory Structure

```text
<app-root>/
├── README.md                               # This overview hub
├── AGENTS.md                               # Developer & agent handbook + doc sync rule
├── ARCHITECTURE.md                         # Types, keying, storage, component tree, build
├── DEBUGGING_INDEX.md                      # Numbered feature inventory (1.1–13.5)
├── HOW_TO_RUN_LOCALLY.md                   # Dev server, builds, troubleshooting
├── HOW_TO_GUIDE.md                         # Complete operator manual
├── DEPLOYMENT_GUIDE.md                     # Standalone file + static web server hosting
├── session-log.md                          # Dated log of each working session
├── Informationals/
│   ├── New User Guide — Learning Demand Targets.md
│   └── Executive Summary — Learning Demand Targets.md
├── learning-demand-targets-standalone.html # Committed build output (193.7 KB)
├── index.html                              # Vite entry point; loads no webfont, by design
├── package.json                            # Dependencies & npm scripts
├── tsconfig.json                           # TypeScript compiler options
├── vite.config.ts                          # base './', dev server port 3000
├── .gitattributes                          # eol=lf, so builds are reproducible in a clean clone
├── scripts/
│   └── build-standalone.mjs                # Inlines dist/ CSS & JS into the single-file HTML
└── src/
    ├── App.tsx                             # Shell: state, metrics, hydration, persistence
    ├── main.tsx                            # React DOM entry point
    ├── index.css                           # Global styles and tactical theme
    ├── types/
    │   └── index.ts                        # Target, completion and persisted-state models
    ├── utils/
    │   ├── storage.ts                      # Synchronous localStorage hydration & persistence
    │   ├── csvParser.ts                    # RFC 4180 parser, FNV-1a fingerprints, exporter
    │   ├── clipboard.ts                    # Clipboard write with execCommand fallback
    │   └── sampleCsv.ts                    # Built-in four-card Exercise Iron Compass sample
    └── components/
        ├── CsvImportBar.tsx                # File picker, drop zone, paste, sample, help
        ├── FilterBar.tsx                   # Tabs, search, dropdowns, exports, reset & clear
        ├── LearningDemandCard.tsx          # Card, selectable text, dual checkboxes, copy
        ├── CardNotesModal.tsx              # Per-card notepad: type, paste, copy, clear
        └── HowToGuideModal.tsx             # Scrollable in-app operator manual
```

---

## 💻 Getting Started Locally

### Prerequisites
- **Node.js:** current LTS (20 or later)
- **Package manager:** `npm` (v9+)
- **Browser:** Google Chrome, Microsoft Edge, or Mozilla Firefox

### Installation & Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hitmeat2/demand-tracker.git
   cd demand-tracker
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the dev server:**
   ```bash
   npm run dev
   ```
4. **Open in your browser:** [http://localhost:3000](http://localhost:3000) (Vite moves to `3001` if the port is busy).

Step-by-step setup and troubleshooting live in [[LDT — How To Run Locally]].

---

## 🛠️ Build & Scripts

> **Note:** this app has not yet adopted the framework's `build` / `build:dist` split. Here, `build`
> produces `dist/` and **`build:standalone` is the script that emits the single-file HTML.**

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite dev server with HMR on port `3000`. |
| `npm run build` | `tsc && vite build` — production output in `dist/` only. |
| `npm run build:standalone` | Runs `build`, then emits `learning-demand-targets-standalone.html`. **This is the deliverable build.** |
| `npm run preview` | Serves `dist/` locally (default port `4173`) to test the production build. |

**Rebuild with `npm run build:standalone` before any commit that changes `src/`** — the built
`learning-demand-targets-standalone.html` is committed to this repo. `.gitattributes` pins `eol=lf`
so a fresh clone rebuilds byte-identically.

---

## 📦 Standalone Single-File Edition

`npm run build:standalone` produces `learning-demand-targets-standalone.html` (193.7 KB), the app's
primary deliverable:

- Inlines all CSS, JavaScript, the React runtime and the Lucide SVG icon set into one HTML file.
- Makes **zero external requests** — verified: the built file contains no remote `href` or `src`.
- Opens by double-clicking (`file://`), from a shared network folder, from an offline field laptop, or from any static web server.

Hand-off instructions, hosting options and the verification checklist are in [[LDT — Deployment Guide]].

---

## 📄 License & Source

- **Repository:** [https://github.com/hitmeat2/demand-tracker](https://github.com/hitmeat2/demand-tracker)
- **License:** Private project — `package.json` sets `"private": true` and declares no licence.
- **Origin:** Modeled on the `SubtopicHoverCard` component and the Learning Demands CSV importer from the MP3 Transcriber application.
