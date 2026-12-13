# Learning Demand Targets (`demand-tracker`)

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.11-646cff.svg)](https://vitejs.dev/)
[![Lucide Icons](https://img.shields.io/badge/Lucide-React-f05032.svg)](https://lucide.dev/)
[![Offline First](https://img.shields.io/badge/Architecture-100%25%20Client--Side-brightgreen.svg)](#air-gap--privacy-first-design)
[![Standalone Bundle](https://img.shields.io/badge/Deliverable-Single--File%20HTML-teal.svg)](#single-file-standalone-bundle)

A standalone, privacy-first, client-side React + TypeScript application for observers, analysts, exercise planners, and technical evaluators to track, note, and verify **Learning Demands** and **Observation Criteria** across multi-day field exercises and operational assessments.

Modelled directly on the battle-tested `SubtopicHoverCard` component and `2.13 Learning Demands CSV` importer from **MP3 Transcriber**, this application converts dense, multi-column observation spreadsheets into an ergonomic, high-contrast card grid with dual-checkbox completion tracking, persistent per-card scratchpads, real-time filtering, and bidirectional CSV export.

---

## Table of Contents
- [Documentation](#documentation)
- [Why Learning Demand Targets?](#why-learning-demand-targets)
- [Core Features](#core-features)
  - [1. Robust RFC 4180 CSV Ingestion & In-App Help](#1-robust-rfc-4180-csv-ingestion--in-app-help)
  - [2. Subtopic Card Grid Ergonomics](#2-subtopic-card-grid-ergonomics)
  - [3. Drag-Select Text & One-Click Copying](#3-drag-select-text--one-click-copying)
  - [4. Dedicated Per-Card Notes Pop-Up](#4-dedicated-per-card-notes-pop-up)
  - [5. Dual-Check Completion Tracking](#5-dual-check-completion-tracking)
  - [6. Deterministic FNV-1a Hashing & State Persistence](#6-deterministic-fnv-1a-hashing--state-persistence)
  - [7. Real-Time Metrics, Multi-Faceted Filters & Search](#7-real-time-metrics-multi-faceted-filters--search)
  - [8. Bidirectional CSV Progress Export](#8-bidirectional-csv-progress-export)
  - [9. Single-File Standalone Distribution](#9-single-file-standalone-distribution)
- [Card Status Lifecycle](#card-status-lifecycle)
- [CSV Data Schema](#csv-data-schema)
  - [Input Schema (Learning Demands 2.13)](#input-schema-learning-demands-213)
  - [Exported Progress Schema](#exported-progress-schema)
- [Operational Workflow](#operational-workflow)
- [Air-Gap & Privacy-First Design](#air-gap--privacy-first-design)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation & Dev Server](#installation--dev-server)
  - [Building the Production & Standalone Bundles](#building-the-production--standalone-bundles)
- [Project Architecture & Directory Structure](#project-architecture--directory-structure)
- [Repository & Source](#repository--source)

---

## Documentation

This project follows the Web App Framework documentation set. Every document is mirrored to Obsidian as `LDT — <name>.md`.

| Document | Repo file | For |
|---|---|---|
| Overview (this hub) | `README.md` | Everyone |
| Agents Guide | `AGENTS.md` | Developers, AI agents |
| Architecture & Data Model | `ARCHITECTURE.md` | Developers |
| Debugging Index | `DEBUGGING_INDEX.md` | Devs, testers, bug reporters |
| How To Run Locally | `HOW_TO_RUN_LOCALLY.md` | Developers |
| How To Guide | `HOW_TO_GUIDE.md` | Operators |
| New User Guide | `Informationals/New User Guide — Learning Demand Targets.md` | New users |
| Executive Summary | `Informationals/Executive Summary — Learning Demand Targets.md` | Leadership, security |
| Deployment Guide | `DEPLOYMENT_GUIDE.md` | Developers, hosts |
| Session log | `session-log.md` | Developers, agents |

Report bugs against the numbered items in `DEBUGGING_INDEX.md` (`1.1`–`13.5`) — for example "check `4.3` and `7.2`" — rather than describing them in prose.

---

## Why Learning Demand Targets?

During operational tests, military exercises, and large-scale technical evaluations, observer-controllers rely on heavy spreadsheets containing dozens of columns, dense paragraphs of observation criteria, and nested unit metadata. 

Working directly in traditional spreadsheet software during active field operations poses significant friction:
- **Cramped, hard-to-read cells** truncate critical observation criteria when viewed in the field.
- **Accidental cell overwrites** or formulas breaking mid-exercise.
- **Lack of clear visual completion states** between partially observed and fully satisfied targets.
- **Lost notes and cumbersome clipboard copying** when moving observations into chat, daily logs, or command briefs.

**Learning Demand Targets** transforms these raw CSV spreadsheets into clean, interactive tactical cards that live entirely in the browser, operate completely offline, and maintain your progress across restarts.

---

## Core Features

### 1. Robust RFC 4180 CSV Ingestion & In-App Help
- **Multiple Import Modes:** Upload `.csv` files via OS file picker, drag-and-drop directly onto the import zone, paste raw CSV text via inline modal, or click **Load Sample** to instantly test with 4 built-in exercise target rows.
- **Parser Resilience:** Implements an RFC 4180-compliant CSV parser (`csvParser.ts`) that handles UTF-8 Byte Order Marks (BOM), escaped quotation marks (`""`), embedded commas, and multiline row entries.
- **Noise Reduction:** Automatically extracts only the 6 core operational fields, cleanly dropping dozens of unneeded spreadsheet columns.
- **Replace vs. Append Mode:** Seamlessly switch between wiping the deck with fresh cards or appending new rows to an ongoing observation session.
- **In-App Help Modal:** Includes an accessible `?` button in the header opening a complete, scrollable **How-To Guide** modal (`HowToGuideModal.tsx`) with keyboard escape handling.

### 2. Subtopic Card Grid Ergonomics
- High-contrast tactical theme styled with dark slate (`#020617`), vibrant teal headers (`#2dd4bf`), and clean border cues.
- Responsive CSS auto-fit grid adapting seamlessly from laptop monitors to ultra-wide operations-center displays.
- Card footers cleanly display operational metadata (`Assessed Unit` and `Warfighting Function (WFF)`).

### 3. Drag-Select Text & One-Click Copying
- **Accident-Proof Highlighting:** All text areas (`Short Description`, `Event`, `Demand`, `Criteria`, `Unit`, `WFF`) are styled with explicit `user-select: text` and are isolated from form labels. Observers can click, drag, and highlight text without inadvertently toggling checkboxes.
- **Card-Level Copy:** A dedicated **Copy** button formats the entire card—including completion status tags and attached notes—into clean markdown/plain-text ready for chat or logs.
- **Field-Level Copy:** Quick copy icons inside the **Demand** and **Observation Criteria** boxes allow instant one-click copying of individual criteria snippets.

### 4. Dedicated Per-Card Notes Pop-Up
- Every card features a **Notes** button (`CardNotesModal.tsx`) that lights up teal whenever active observations are recorded.
- Opens an isolated modal notepad where observers can type freeform observations, paste clipboard text, click **Copy Notes** to extract them, or click **Clear** to wipe them.
- Card notes persist synchronously in browser storage alongside target completion states.

### 5. Dual-Check Completion Tracking
Rather than treating a target as a binary toggle, each card provides independent verification for both critical facets:
1. **Event-Specific Demand Checkbox**
2. **Observation Criteria Checkbox**

This enables teams to clearly distinguish between a demand that occurred versus one where all specific criteria were observed.

### 6. Deterministic FNV-1a Hashing & State Persistence
- **Deterministic Row Keys:** Every imported row is normalized and hashed using the 32-bit **FNV-1a** algorithm (`ldt_<hash>`). Identical rows get predictable fingerprints, while duplicate rows inside a single CSV receive collision-free sequential suffixes (`_1`, `_2`).
- **Resilient Re-Imports:** Because keys are derived from content rather than arbitrary row indices, re-importing the same CSV—or importing a revised sheet containing the same targets—instantly re-links all previously checked boxes and written notes.
- **Synchronous Hydration:** State hydrates synchronously from `localStorage` on initial React mount, completely eliminating layout shifts or checkbox flickering.

### 7. Real-Time Metrics, Multi-Faceted Filters & Search
- **Live Progress Header:** Displays active card count, fully completed count, and an animated overall check percentage progress bar.
- **Status Tabs:** Filter instantly by **All**, **Unfinished** (partially or un-observed), or **Completed**.
- **Deep Search:** Instant full-text search matching subtopics, events, demands, criteria, units, WFFs, and observer notes.
- **Dynamic Dropdowns:** Auto-populated filter dropdowns for:
  - **Event / Exercise**
  - **Assessed Unit**
  - **Warfighting Function**

### 8. Bidirectional CSV Progress Export
- **Full Export (`Export CSV`):** Generates `<OriginalFileName>_progress.csv` preserving all original columns while appending `Demand Completed`, `Criteria Completed`, and `Notes`.
- **Targeted Filtered Export (`Export Filtered (N)`):** Exports only currently visible cards with an automated timestamped filename:
  ```text
  YYYY-MM-DD_<Event>_<SourceName>_filtered.csv
  ```
- **Round-Trip Capable:** Any exported progress CSV can be re-imported into the application at a later time; the parser automatically recognizes the completion and notes columns and restores the workspace.

### 9. Single-File Standalone Distribution
- Comes with an automated inlining bundler (`scripts/build-standalone.mjs`).
- Compiles the entire React application, CSS stylesheet, and Lucide SVG icon set into a single, self-contained HTML file:
  ```text
  learning-demand-targets-standalone.html (193.7 KB)
  ```
- Runs directly via `file://` protocol without a web server, Node.js, or internet connection.
- Ready for zero-friction embedding into **Palantir Slate**, **Palantir Foundry Workshop**, offline field laptops, or shared network folders.

---

## Card Status Lifecycle

The visual state of each card dynamically communicates its operational observation readiness:

| State | Checkbox Status | Card Border | Status Badge | Meaning |
|---|---|---|---|---|
| **Unfinished** | 0 of 2 checked | Cyan (`#38bdf8`) | `Unfinished` (Slate) | Target has not been observed yet. |
| **1/2 Done** | 1 of 2 checked | Amber (`#f59e0b`) | `1/2 Done` (Amber) | Partial observation (Demand or Criteria checked). |
| **Completed** | 2 of 2 checked | Emerald (`#10b981`) | `Completed` (Emerald) | Fully observed and verified against criteria. |

---

## CSV Data Schema

### Input Schema (Learning Demands 2.13)

The parser matches column headers case-insensitively and tolerates whitespace variations. Any additional spreadsheet columns are safely ignored.

| Column Header | Required | Description | UI Card Placement |
|---|---|---|---|
| `Short Description` | **Yes** | Subtopic / primary title of the learning demand | Large teal header (`#2dd4bf`) |
| `Event / Exercise` | Optional | Name or code of the tactical exercise or event | Subtitle context bar |
| `Event-Specific Demand` | Optional | Specific operational challenge or task | Tracked Box #1 with checkbox |
| `Observation Criteria` | Optional | Standards, conditions, and evaluation metrics | Tracked Box #2 with checkbox |
| `Assessed Unit` | Optional | Military unit or organization being evaluated | Footer pill (`Assessed Unit:`) |
| `Warfighting Function` | Optional | WFF domain (e.g., Command & Control, Fires, Intel) | Footer pill (`WFF:`) |

### Exported Progress Schema

When clicking **Export CSV** or **Export Filtered (N)**, the application writes clean RFC 4180 CSV with quotes around fields containing commas or newlines:

```csv
Short Description,Event / Exercise,Event-Specific Demand,Observation Criteria,Assessed Unit,Warfighting Function,Demand Completed,Criteria Completed,Notes
"C2 Resilience Under Jamming","Exercise Iron Compass","Maintain alternate HF communications...","Primary and alternate nets establish coms within 15 minutes...","1st BCT","Command and Control","TRUE","TRUE","Observed HF net link established at 0814Z."
```

---

## Operational Workflow

```text
┌────────────────────────────────────────────────────────────────────────┐
│ 1. INGESTION                                                          │
│    Drag & drop Learning Demands CSV, paste text, or load sample.       │
│    Choose Replace (new deck) or Append (merge into active session).    │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│ 2. FIELD OBSERVATION & TRACKING                                        │
│    - Review subtopic cards in high-contrast tactical view.             │
│    - Highlight & copy text snippets directly into logs/chat.           │
│    - Click "Notes" to record timestamped field observations.           │
│    - Check off "Event-Specific Demand" and "Observation Criteria".     │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│ 3. TRIAGE & FILTERING                                                  │
│    - Filter by "Unfinished" to highlight remaining gaps.               │
│    - Drill down by Event, Assessed Unit, or Warfighting Function.      │
│    - Progress autosaves synchronously to browser localStorage.         │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│ 4. REPORTING & EXPORT                                                  │
│    - Export complete dataset: <Name>_progress.csv                      │
│    - Export filtered view: YYYY-MM-DD_<Event>_<Name>_filtered.csv      │
│    - Re-import exported files anytime with full state recovery.        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Air-Gap & Privacy-First Design

Learning Demand Targets is engineered for sensitive, restricted, and air-gapped defense/enterprise environments:
- **Zero Remote Network Requests:** No analytics, tracking pixels, CDNs, external web fonts, or remote API calls.
- **Local Storage Only:** Data is stored strictly inside the operator's browser `localStorage`:
  - `learning_demand_targets_v1_state` (Card definitions, source file, imported timestamp)
  - `learning_demand_targets_v1_progress` (Deterministic key → checkbox states)
  - `learning_demand_targets_v1_notes` (Deterministic key → note text)
- **Zero Data Leakage:** When clearing cards or wiping browser data, no residual copies remain on any remote system.

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- `npm` (v9 or higher)

### Installation & Dev Server
Clone the repository and install dependencies:

```bash
git clone https://github.com/hitmeat2/demand-tracker.git
cd demand-tracker
npm install
```

Start the local Vite development server with Hot Module Replacement (HMR):

```bash
npm run dev
```

Open your browser to `http://localhost:3000`.

### Building the Production & Standalone Bundles

| Target | Command | Output Artifact | Usage |
|---|---|---|---|
| **Web App** | `npm run build` | `dist/` | Standard static site hosting (NGINX, S3, GitHub Pages). |
| **Standalone** | `npm run build:standalone` | `learning-demand-targets-standalone.html` | Portable single-file HTML for offline field use and Palantir Slate. |
| **Preview** | `npm run preview` | `http://localhost:4173` | Local HTTP preview of the compiled `dist/` build. |

---

## Project Architecture & Directory Structure

```text
demand-tracker/
├── .gitignore                          # Git exclusions (node_modules, dist, .local)
├── AGENTS.md                           # Developer guidelines & documentation sync rules
├── README.md                           # Project manual and technical overview
├── index.html                          # Vite HTML entry point
├── learning-demand-targets-standalone.html # Portable inlined single-file distribution (193.7 KB)
├── package.json                        # Scripts & dependencies
├── package-lock.json                   # Dependency lockfile
├── tsconfig.json                       # TypeScript compiler options
├── vite.config.ts                      # Vite build configuration (port 3000)
├── scripts/
│   └── build-standalone.mjs           # Node script inlining dist/ CSS & JS into standalone HTML
└── src/
    ├── App.tsx                         # Master application state, header metrics & layout
    ├── index.css                       # Global styles, Tailwind/CSS variables & theme rules
    ├── main.tsx                        # React 18 DOM mount point
    ├── types/
    │   └── index.ts                    # TypeScript models (Target, CompletionState, Storage)
    ├── utils/
    │   ├── clipboard.ts                # Cross-browser clipboard copy with execCommand fallback
    │   ├── csvParser.ts                # RFC 4180 CSV parser, FNV-1a fingerprinting & exporter
    │   ├── sampleCsv.ts                # Built-in 4-card sample Exercise Iron Compass dataset
    │   └── storage.ts                  # Synchronous localStorage hydration and persistence
    └── components/
        ├── CardNotesModal.tsx          # Pop-up modal for typing, pasting & copying card notes
        ├── CsvImportBar.tsx            # Drag/drop, file picker, paste, sample & help controls
        ├── FilterBar.tsx               # Status tabs, search, unit/WFF/event filters & CSV exports
        ├── HowToGuideModal.tsx         # Scrollable in-app operator manual modal
        └── LearningDemandCard.tsx      # Subtopic card, selectable text & dual checkboxes
```

---

## Repository & Source

- **GitHub Repository:** [https://github.com/hitmeat2/demand-tracker](https://github.com/hitmeat2/demand-tracker)
- **Origin:** Modeled on the `SubtopicHoverCard` component from the **MP3 Transcriber** application ecosystem.
- **License:** MIT
