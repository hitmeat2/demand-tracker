# Learning Demand Targets — Debugging Index

> **Document:** Numbered Component & Feature Inventory  
> **Audience:** Developers, testers and anyone reporting a bug  
> **Purpose:** Report issues as "check `4.3` and `7.2`" instead of describing them in prose  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — Architecture & Data Model]] · [[LDT — How To Guide]]

---

## How to use this index

Every component, behaviour and failure mode has a permanent number. **Numbers are never reused and never renumbered.** New items are appended to their component; removed behaviour is struck through with the date it went. When reporting a problem, name the numbers involved.

---

## Component 1: `src/App.tsx` (Application Shell, State & Persistence)

- **1.1 Synchronous Hydration:** `useState(() => loadPersistedState())` restores cards, progress and notes before the first paint, so there is no spinner and no flash of the empty state.
- **1.2 Automatic Persistence Effect:** A `useEffect` keyed on `[appState]` calls `savePersistedState(appState)` after every change, writing all three storage keys.
- **1.3 Import Handler (`handleImportCsvText`):** Parses the text, clears any previous error, and updates state. On a thrown parse error it stores the message in `csvError` and leaves existing cards untouched.
- **1.4 Replace vs Append:** In `append` mode with existing cards, new targets are merged and any whose `id` already exists are **skipped**, so re-importing an overlapping file cannot duplicate rows. In `replace` mode `targets` is overwritten wholesale.
- **1.5 Progress Survives Replace:** `completionByKey` and `notesByKey` are **merged**, never cleared, on import — imported values from the CSV override the in-memory ones for the same id.
- **1.6 Toggle Handler (`handleToggleField`):** Flips `demandCompleted` or `criteriaCompleted` for one target and stamps `updatedAt` with a fresh ISO timestamp.
- **1.7 Note Handler (`handleUpdateNote`):** Stores the note, or **deletes the key entirely** when the note is emptied, so blank notes never accumulate in storage.
- **1.8 Reset Checks (`handleResetChecks`):** Confirms with `Reset all Event-Specific Demand and Observation Criteria checkboxes to Unfinished?`, then deletes the completion entry for every loaded target. Notes are **not** affected. No-ops when nothing is loaded.
- **1.9 Clear Cards (`handleClearAll`):** Confirms with `Clear all imported Learning Demand Target cards, checks, and notes from this browser?`, then resets state to empty and clears the search box, every filter and the open notes modal.
- **1.10 Full Export (`handleExportCsv`):** Exports **all** targets as `<source-file-name>_progress.csv`, falling back to `learning_demand_targets_progress.csv` when nothing was imported from a file.
- **1.11 Filtered Export (`handleExportFilteredCsv`):** Exports only the currently visible targets as `<YYYY-MM-DD>_<Event>_<source>_filtered.csv`. The event segment is the active event filter, or the single distinct event in the results, or `All-Events`, or `No-Event`. Characters illegal in filenames (`\ / : * ? " < > |`) are stripped and spaces become hyphens.
- **1.12 Derived Filter Options:** `availableEvents`, `availableUnits` and `availableWffs` are computed from the loaded targets, de-duplicated and sorted with `localeCompare`, so the dropdowns only ever offer values that exist.
- **1.13 Statistics (`stats`):** `completed` counts cards with **both** boxes ticked; `totalChecks` is `targets.length * 2`; `percent` is rounded check-level completion, and is `0` when nothing is loaded (no division by zero).
- **1.14 Filtering (`filteredTargets`):** Applies status, event, unit and warfighting-function filters, then a case-insensitive substring search across subtopic, event, demand, criteria, unit, warfighting function **and the note text**.
- **1.15 Empty States:** `No Learning Demand Cards Loaded` before any import; `No cards match the current search or filter criteria.` when filters exclude everything.
- **1.16 Progress Pill:** Rendered only when targets exist. Shows `<completed> / <all> Cards Completed`, the percentage, a bar that turns `#10b981` at 100%, and `<done> of <total> checks completed • Saved automatically in browser`.

---

## Component 2: `src/types/index.ts` (Data Models)

- **2.1 `LearningDemandTarget`:** `id` and `subtopic` are required; `event`, `demand`, `criteria`, `unit` and `warfightingFunction` are optional and are **omitted entirely** rather than set to `''` when the column is blank.
- **2.2 `TargetCompletionState`:** Two independent booleans plus `updatedAt`. A card is "complete" only when both are true.
- **2.3 `CompletionMap` / `NotesMap`:** `Record<string, …>` keyed by target `id`, which is what allows progress to be stored separately from the cards.
- **2.4 `PersistedAppState`:** The full persisted shape, including `sourceFileName` and `importedAt` used by the import bar and the export filenames.
- **2.5 `FilterStatus`:** `'all' | 'unfinished' | 'completed'`.

---

## Component 3: `src/utils/storage.ts` (Persistence Wrappers)

- **3.1 Key Constants:** `learning_demand_targets_v1_state`, `learning_demand_targets_v1_progress`, `learning_demand_targets_v1_notes`.
- **3.2 `safeGetItem` / `safeSetItem`:** Every access is wrapped in `try/catch` and guarded by a `typeof window` check. A failed write logs `Failed to persist Learning Demand Targets state:` and returns normally — the app never crashes because storage is blocked or full.
- **3.3 Mirror Precedence:** `loadPersistedState()` merges the `_state` copy of progress and notes with the dedicated mirror keys, and **the mirrors win**. Progress therefore survives a corrupt or missing `_state` entry.
- **3.4 Corrupt JSON Tolerance:** Each of the three reads is parsed in its own `try/catch`; a failure yields `{}` or the defaults rather than throwing.
- **3.5 `saveCompletionProgress`:** Writes only the `_progress` key. Currently unused by `App.tsx`, which always writes all three through `savePersistedState`.
- **3.6 No Schema Version Field:** Unlike sibling apps, `PersistedAppState` carries no `schemaVersion`; the version lives only in the key name (`_v1_`). An incompatible shape change must therefore bump the key names and migrate.

---

## Component 4: `src/utils/csvParser.ts` (CSV Parse, Key & Export)

- **4.1 `parseCsvRows` (RFC 4180):** Handles quoted commas, embedded newlines and escaped `""`. Strips a leading UTF-8 BOM. Trims every cell. Drops rows where every cell is empty. Handles `\r\n` and bare `\n`.
- **4.2 Header Normalisation:** `trim().toLowerCase()` with runs of whitespace collapsed, so header casing and spacing do not matter.
- **4.3 Required Column:** Throws `Missing required "Short Description" column in CSV header.` when absent.
- **4.4 Minimum Size:** Throws `CSV must include a header row and at least one data row.` for files with fewer than two rows.
- **4.5 No Usable Rows:** Throws `No rows with a non-empty "Short Description" were found in the CSV.` when every data row is skipped.
- **4.6 Unknown Columns Dropped:** Only the nine recognised headers are read; anything else is ignored rather than preserved.
- **4.7 `hashString` (FNV-1a 32-bit):** `Math.imul`-based, returned base-36. Deterministic across browsers and restarts.
- **4.8 `buildTargetBaseFingerprint`:** Joins the six normalised fields with `|` and prefixes `ldt_`. Normalisation is trim + lowercase + whitespace collapse, so trivial edits to spacing do not break progress links.
- **4.9 Duplicate Suffixes:** Identical rows within one file become `ldt_<hash>`, `ldt_<hash>_1`, `ldt_<hash>_2` via the `seenCounts` map.
- **4.10 `parseBooleanCell`:** True for `true`, `yes`, `1`, `completed`, `complete`, `done`, `x`; false for `false`, `no`, `0`, `unfinished`, `incomplete`, `pending`; otherwise `undefined`, which leaves that row's progress untouched.
- **4.11 Imported Notes:** A non-empty `Notes` cell seeds `notesByKey` for that row.
- **4.12 `escapeCsvCell`:** Quotes any cell containing `"`, `,`, `\r` or `\n` and doubles embedded quotes.
- **4.13 Export Shape:** Always nine columns in a fixed order, joined with **CRLF**. Completion is written as the words `Completed` / `Unfinished`.
- **4.14 Round-Trip Guarantee:** Because ids are content-derived (`4.8`) and the export carries completion and notes, re-importing an exported file restores both cards and progress.

---

## Component 5: `src/utils/clipboard.ts` (Clipboard Helper)

- **5.1 Async API First:** Tries `navigator.clipboard.writeText` when available.
- **5.2 `file://` Fallback:** Falls back to a hidden, off-screen, read-only `<textarea>` plus `document.execCommand('copy')`, because the async API is refused on `file://` origins.
- **5.3 Cleanup:** The temporary textarea is removed in a `finally` block, so a thrown copy cannot leak a node into the DOM.
- **5.4 Boolean Result:** Returns `true`/`false` rather than throwing; callers use it to drive their "copied" state.

---

## Component 6: `src/utils/sampleCsv.ts` (Sample Dataset)

- **6.1 `SAMPLE_LEARNING_DEMANDS_CSV`:** A four-row, six-column sample covering `Exercise Iron Compass`, used by **`Load Sample`**. It deliberately includes a quoted comma and quoted question marks so the RFC 4180 path (`4.1`) is exercised by the sample itself.

---

## Component 7: `src/components/CsvImportBar.tsx` (Import Bar)

- **7.1 File Picker:** **`Import CSV`** opens a hidden `<input type="file">` labelled `Import Learning Demands CSV file`.
- **7.2 Drag and Drop:** The bar accepts a dropped `.csv` file and highlights while dragging.
- **7.3 **`Load Sample`**:** Imports `SAMPLE_LEARNING_DEMANDS_CSV` without touching the filesystem.
- **7.4 Paste Path:** **`Paste CSV`** reveals a textarea (`Paste CSV Content (including header row)`) with **`Import Pasted CSV`** and **`Cancel`**.
- **7.5 Replace / Append Toggle:** A `CSV import mode` control offering **`Replace`** and **`Append`**, passed through to `1.4`.
- **7.6 Help Entry Point:** **`Help`** (`Open How To Guide`) mounts `HowToGuideModal` — this is the only place that modal is rendered.
- **7.7 Error Banner:** Displays the thrown parser message from `4.3`–`4.5` verbatim.
- **7.8 Import Summary:** After a successful import, shows the source file name, the imported-at time and the target count.

---

## Component 8: `src/components/FilterBar.tsx` (Filters & Bulk Actions)

- **8.1 Search Box:** Placeholder `Filter cards by subtopic, event, demand, criteria, unit, or WFF...`, feeding `1.14`.
- **8.2 Status Pills:** `All`, `Unfinished`, `Completed`, each showing its live count.
- **8.3 Dropdowns:** `Filter by Event / Exercise`, `Filter by Assessed Unit`, `Filter by Warfighting Function`, populated from `1.12`.
- **8.4 **`Export CSV`**:** Triggers the full export (`1.10`).
- **8.5 **`Export Filtered (N)`**:** Triggers the filtered export (`1.11`); `N` is the visible card count.
- **8.6 **`Reset Checks`**:** Triggers `1.8`.
- **8.7 **`Clear Cards`**:** Triggers `1.9`.

---

## Component 9: `src/components/LearningDemandCard.tsx` (Target Card)

- **9.1 Dual Checkboxes:** Independent `Event-Specific Demand` and `Observation Criteria` boxes, styled by `.ldt-checkbox` (`13.3`).
- **9.2 Metadata Rows:** `Event / Exercise:`, `Assessed Unit:` and `WFF:` are rendered only when the underlying field is present.
- **9.3 Field Copy Buttons:** `Copy Event-Specific Demand` and `Copy Observation Criteria` copy just that field.
- **9.4 Whole-Card Copy:** `Copy entire card details` copies the assembled card text.
- **9.5 **`Notes`** Button:** Opens `CardNotesModal` for this target and indicates when a note already exists.
- **9.6 Selectable Text:** Card text carries `.selectable-text` so it can be selected and copied by hand (`13.4`).
- **9.7 Status Badge & Border:** Derived from the two checkboxes — `Unfinished` (cyan `#38bdf8`) with neither ticked, `1/2 Done` (amber `#fbbf24`) with one, `Completed` (emerald `#34d399`) with both. The badge text and the card's border colour are driven by the same `isFullyCompleted` / `isPartiallyCompleted` pair, so they can never disagree.
- **9.8 Copy Text Format:** The whole-card copy writes each field on its own line and annotates the two tracked fields with their state, e.g. `Event-Specific Demand [Completed]: …`, substituting `(Not specified)` for absent values.

---

## Component 10: `src/components/CardNotesModal.tsx` (Notes Pop-Up)

- **10.1 Labelled Textarea:** `Notes (type or paste text below)`, bound to `notesByKey[target.id]`.
- **10.2 Live Save:** Every keystroke flows through `1.7`, so notes persist without an explicit save.
- **10.3 **`Copy`**:** `Copy notes` copies the note text via Component 5.
- **10.4 **`Clear`**:** `Clear notes` empties the textarea, which deletes the key per `1.7`.
- **10.5 **`Done`** / Close:** `Close Notes` and `Close` dismiss the modal.
- **10.6 Conditional Mount:** Renders nothing when `target` is `null`.

---

## Component 11: `src/components/HowToGuideModal.tsx` (In-App Help)

- **11.1 Title:** `Learning Demand Targets — How To Guide`.
- **11.2 Sections:** `Import CSV / Drag & Drop:`, `Dual Progress Checkboxes:`, `Checkboxes & Card Status Badges:`, `Filter & Search:`, `Export CSV & Export Filtered:`, `Card Notes Pop-Up:`, `Copy Text Freely:`.
- **11.3 Dismiss:** A **`Got It`** button closes the modal.
- **11.4 Doc Parity Requirement:** This modal's wording must match [[LDT — How To Guide]]. Changing one without the other is a defect.

---

## Component 12: `scripts/build-standalone.mjs` (Single-File HTML Bundler)

- **12.1 Precondition:** Throws `Missing <dist/index.html>. Run "npm run build" first.` when the Vite build has not run.
- **12.2 CSS Inlining:** Replaces every stylesheet `<link>` with the file's contents in a `<style>` block.
- **12.3 JS Inlining:** Replaces every `<script type="module" src=…>` with the module source, escaping `</script>` so inlined code cannot close its own tag.
- **12.4 Missing Script Guard:** Throws `Could not find built module script tag in dist/index.html`.
- **12.5 Output & Size Log:** Writes `learning-demand-targets-standalone.html` to the project root and logs its size (currently 193.7 KB).
- **12.6 Committed Artifact:** The output is tracked in Git. Rebuild it in the same change as any `src/` edit.

---

## Component 13: `index.html` & `src/index.css` (Document Shell & Styling)

- **13.1 No Webfont:** `index.html` loads **no** external font. Inter was previously fetched from `fonts.googleapis.com`, which made the standalone file depend on the network; the stack now falls through to the host UI font. Verified: the built file makes **0** external requests.
- **13.2 Dark Colour Scheme:** `color-scheme: dark` with `#0f172a` background and `#f8fafc` text, declared on both `:root` and `body`.
- **13.3 `.ldt-checkbox`:** A custom 18×18 `appearance: none` checkbox. Idle border `#475569`, hover border `#38bdf8`, checked fill `#10b981` with a `#022c22` tick drawn via `::after`.
- **13.4 `.selectable-text`:** Opts text back into selection with a `#38bdf8` selection highlight.
- **13.5 Focus Visibility:** A global `:focus-visible` outline of `2px solid #38bdf8` on buttons, inputs, textareas and selects.

---

## Not Yet Built

These are referenced nowhere in the UI and are recorded so they are not mistaken for regressions:

- No in-app editing of a target's text — the CSV is the source of truth.
- No undo for **`Reset Checks`** or **`Clear Cards`** beyond the confirmation dialog.
- No `schemaVersion` field or migration path (`3.6`).
- No automated tests and no lint script in `package.json`.
