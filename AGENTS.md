# Learning Demand Targets — Developer & Agent Guide

## Project Overview
Standalone CSV-driven Learning Demand Target tracker modeled after the `SubtopicHoverCard` design and `2.13` Learning Demands CSV importer from **MP3 Transcriber**.

## Tech Stack
- **Framework**: React 18 + TypeScript 5 + Vite 5 + `lucide-react`
- **Persistence**: Automatic browser `localStorage` (`learning_demand_targets_v1_state`, `learning_demand_targets_v1_progress`, and `learning_demand_targets_v1_notes`) using deterministic FNV-1a row keys.
- **Standalone Bundler**: Single-file HTML output (`scripts/build-standalone.mjs` -> `learning-demand-targets-standalone.html`).

## Common Commands
```bash
npm run dev               # Start local Vite dev server on http://localhost:3000
npm run build             # TypeScript check (tsc) and production build (vite build)
npm run build:standalone  # Run tsc + vite build and emit learning-demand-targets-standalone.html
npm run preview           # Preview production build locally
```

## GitHub Remote
- **Repository**: `https://github.com/hitmeat2/demand-tracker.git`
- **Initial Push**:
  ```bash
  git push -u origin main --force
  ```

## Directory Structure
- `scripts/build-standalone.mjs`: Inlines `dist/` CSS and module JS into `learning-demand-targets-standalone.html`.
- `src/types/index.ts`: Data models (`LearningDemandTarget`, `TargetCompletionState`, `CompletionMap`, `NotesMap`, `PersistedAppState`, `FilterStatus`).
- `src/utils/`:
  - `csvParser.ts`: RFC 4180 CSV parser extracting `Short Description`, `Event / Exercise`, `Event-Specific Demand`, `Observation Criteria`, `Assessed Unit`, `Warfighting Function` (plus optional `Demand Completed`, `Criteria Completed`, and `Notes` columns), deterministic row key generator, and `_progress.csv` exporter.
  - `storage.ts`: Synchronous `localStorage` hydration and persistence helpers.
  - `clipboard.ts`: Clipboard writer with `execCommand('copy')` fallback for `file://` standalone HTML.
  - `sampleCsv.ts`: Built-in 4-row sample Learning Demands CSV.
- `src/components/`:
  - `CsvImportBar.tsx`: Component 2 — Drag-and-drop, file picker (`#csvFileInput`), `Replace` / `Append` mode toggle, `Paste CSV`, `Load Sample`, and `Help` button opening `HowToGuideModal`.
  - `HowToGuideModal.tsx`: Scrollable in-app How To Guide pop-up modal (`Escape`, backdrop click, `X`, or `Got It` to close).
  - `LearningDemandCard.tsx`: `SubtopicHoverCard`-styled target card with `user-select: text` fields, **Notes** pop-up button, copy buttons, and independent checkboxes for **Event-Specific Demand** and **Observation Criteria**.
  - `CardNotesModal.tsx`: Pop-up modal per card for typing/pasting persistent notes with **Copy Notes**, **Clear**, and **Done** actions.
  - `FilterBar.tsx`: Status tabs (`All` / `Unfinished` / `Completed`), search input, `Event / Exercise`, `Assessed Unit` & `Warfighting Function` filters, `Export CSV`, `Export Filtered (N)`, `Reset Checks`, and `Clear Cards`.

## Documentation Sync Rule (Mandatory)
**Always update all documentation upon any code or UI change.** Whenever changes are made in `C:\Users\ronni\Documents\Projects\Learning-Demand-Targets`:
1. Update `README.md` and `AGENTS.md` in the repository root as needed.
2. Update the mirrored Obsidian documentation under `C:\Users\ronni\Documents\RCB\AI & Engineering\Hermes\projects\Learning-Demand-Targets\` (`LDT — Overview.md`, `LDT — Agents Guide.md`, `LDT — Architecture & Data Model.md`, `LDT — Debugging Index.md`, `LDT — How To Guide.md`, `LDT — How To Run Locally.md`, `Informationals/LDT — Executive Summary.md`, and `Informationals/LDT — New User Guide.md`).
3. Update `C:\Users\ronni\Documents\RCB\AI & Engineering\Hermes\session-log.md`.
4. Refresh the Obsidian-only `LDT — How-To Flowchart Image Prompt.md` (image-generator flowchart prompt) whenever button labels, CSV columns, status colors, export file names, or the import → track → export workflow change.
