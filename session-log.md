# Learning Demand Targets — Session Log

Newest entries first. Each entry records what changed, what was verified, and what was deliberately left alone.

---

## 2026-12-16 — README rebuilt on the framework's showcase Overview layout

- **Changed:** `README.md` restructured into the framework's Overview layout (🌟 Overview → 🚀 Key Features → 📚 Documentation → 🎯 Card Status Lifecycle → 📑 CSV Data Schema → 🏗️ Architecture & Tech Stack → 🔒 Data, Privacy & Persistence → 📁 Project Directory Structure → 💻 Getting Started Locally → 🛠️ Build & Scripts → 📦 Standalone Single-File Edition → 📄 License & Source). No code changed, so no Debugging Index items moved.
  - The nine old feature sections were consolidated into six, the table of contents was dropped, and a Documentation table covering all 11 docs (with wiki links and the `1.1`–`13.5` bug-reporting range) replaced the old bullet list.
  - **Palantir Slate / Workshop references removed** per the framework rule; they named no code in this app. The `Unfinished` badge's "Slate" is a colour name and stays.
  - Added: badge row, an ASCII architecture diagram, the storage/privacy section, a commented directory tree, and prerequisites plus clone/install/dev steps.
  - Preserved: the Card Status Lifecycle table, both CSV schema tables and the export example.
- **Build-script divergence stated plainly.** The script table now says `build` produces `dist/` and **`build:standalone` is the deliverable build**, because this app has not adopted the framework's `build` / `build:dist` split. Documenting the framework default here would have told the next person to ship a stale artifact. Conforming `package.json` remains an open option, deliberately not taken in a docs-only change.
- **Docs updated:** `README.md`; Obsidian mirror `LDT — Overview.md` (previous version kept at `archive/LDT (pre-2026-12-16) — Overview.md`); `session-log.md`.
- **Verified by script:** diagram lines all 72 chars; all 12 bold-backticked UI labels (`Load Sample`, `Paste CSV`, `Export CSV`, `Export Filtered (N)`, `Reset Checks`, `Clear Cards`, `Notes`, `Copy`, `Clear`, `All`, `Unfinished`, `Completed`) found in `src/`; both confirmation strings quoted verbatim from `App.tsx`; all three storage keys match `src/utils/storage.ts`; artifact 193.7 KB matches the file on disk; Debugging Index range ends at `13.5`; all 4 npm scripts documented and none invented; every directory-tree entry exists; all five quoted hex colours (`#020617`, `#2dd4bf`, `#38bdf8`, `#f59e0b`, `#10b981`) found in `src/`; built artifact confirmed to contain zero remote `href`/`src`; mirror byte-identical to the repo file.
- **Handoff to file-merger:** Ready to commit. Take the file list from `git status --porcelain`, never from a written list. Suggested message: `docs: rebuild the Overview on the framework showcase layout`. **No `src/` change, so no rebuild is needed** — the committed `learning-demand-targets-standalone.html` is still current at 193.7 KB.
- **Follow-ups:** Decide whether to adopt the framework `build` / `build:dist` split; the README must be re-synced if that happens.

---

## 2026-12-13 — Framework doc set, offline fix, repository hand-over prep

Work done while preparing all three framework apps to be handed to a dedicated Git/GitHub agent.

- **Removed the external font dependency.** `index.html` fetched Inter from `fonts.googleapis.com`, so the "standalone" single-file build was not actually offline-capable and would degrade silently on an air-gapped or proxy-restricted machine. The links are gone; `src/index.css` already declared a full fallback stack, so the UI now resolves to the host UI font. Verified from `file://`: the built file contains **0** external `href`/`src` references (previously 3). Standalone size 193.6 KB → **193.7 KB**.
- **Backfilled the missing framework documentation.** The repository had only `README.md` and `AGENTS.md`. Added, written against the real code rather than from intent:
  - `ARCHITECTURE.md` — type definitions, the FNV-1a target-id scheme, the three-key storage model and its mirror-precedence rule, the CSV contract, the component tree, the measured palette and the bundler.
  - `DEBUGGING_INDEX.md` — 13 components, items `1.1`–`13.5`.
  - `HOW_TO_RUN_LOCALLY.md`, `DEPLOYMENT_GUIDE.md`, `HOW_TO_GUIDE.md`.
  - `Informationals/New User Guide — Learning Demand Targets.md` and `Informationals/Executive Summary — Learning Demand Targets.md`.
  - This log.
- **Corrected the commit identity.** Pre-existing commits were already authored `R Blue <2223291+hitmeat2@users.noreply.github.com>`; this repository needed no history rewrite, unlike its two sibling projects. The stale repo-local `user.name`/`user.email` overrides were removed so the global identity applies.
- **Remote switched to SSH** (`git@github.com:hitmeat2/demand-tracker.git`) to match the other projects and remove the credential prompt.
- **Verified before documenting:** the build is reproducible — two consecutive `npm run build:standalone` runs produce a byte-identical file. Card status badges (`Unfinished`, `1/2 Done`, `Completed`) were confirmed in `LearningDemandCard.tsx` rather than taken from the in-app help text's description of them.
- **Deliberately not changed:**
  - `PersistedAppState` still has no `schemaVersion` field (`3.6`); the version lives only in the key name. Left as is because changing it would require a migration for existing users' stored progress.
  - `saveCompletionProgress()` remains exported but unused (`3.5`).
  - The app uses inline styles rather than Tailwind. No restyling was attempted.

---

## 2026-12-08 — README rewrite

- Rewrote `README.md` as a comprehensive operational guide covering the nine core features, the card status lifecycle, both CSV schemas, the operational workflow and the directory structure.
- Added the GitHub remote reference.

---

## 2026-12-08 — Initial commit

- First commit of the Learning Demand Targets tracker: CSV import (file, drag-and-drop, paste and built-in sample), the subtopic card grid with dual completion checkboxes, per-card notes, filtering and search, full and filtered CSV export, `localStorage` persistence across three keys, and the single-file standalone build.
