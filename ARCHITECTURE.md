# Learning Demand Targets — Architecture & Data Model

> **Document:** Architecture & Data Model  
> **Audience:** Developers and AI agents maintaining this application  
> **Stack:** React 18.3.1 • TypeScript 5.6.3 • Vite 5.4.11 • lucide-react 1.16.0  
> **Storage:** Browser `localStorage`, three keys, no server  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — Agents Guide]] · [[LDT — Debugging Index]] · [[LDT — How To Run Locally]] · [[LDT — Deployment Guide]]

---

## 1. Data Schema Definitions (`src/types/index.ts`)

```ts
export interface LearningDemandTarget {
  id: string;                     // Deterministic fingerprint, see section 2
  subtopic: string;               // From the required "Short Description" column
  event?: string;                 // "Event / Exercise"
  demand?: string;                // "Event-Specific Demand"
  criteria?: string;              // "Observation Criteria"
  unit?: string;                  // "Assessed Unit"
  warfightingFunction?: string;   // "Warfighting Function"
}

export interface TargetCompletionState {
  demandCompleted: boolean;
  criteriaCompleted: boolean;
  updatedAt: string;              // ISO 8601, stamped on every toggle
}

export type CompletionMap = Record<string, TargetCompletionState>;  // keyed by target id
export type NotesMap = Record<string, string>;                      // keyed by target id

export interface PersistedAppState {
  targets: LearningDemandTarget[];
  sourceFileName: string;
  importedAt: string | null;
  completionByKey: CompletionMap;
  notesByKey: NotesMap;
}

export type FilterStatus = 'all' | 'unfinished' | 'completed';
```

Every optional field is genuinely optional: `parseLearningDemandsCsv` omits the property entirely rather than storing an empty string, which keeps the fingerprint in section 2 stable whether a column is absent or blank.

---

## 2. Term Keying & Browser Persistence

### Target ID Scheme (`src/utils/csvParser.ts`)

A row's identity must survive re-importing the same CSV, so ids are derived from content rather than row order:

```text
row fields
  │
  ▼ normalizePart() on each: trim, lowercase, collapse runs of whitespace
subtopic|event|demand|criteria|unit|warfightingFunction
  │
  ▼ FNV-1a 32-bit hash, base-36 encoded
"ldt_" + hash            e.g.  ldt_1f3q9x
  │
  ▼ duplicate rows within one file get an occurrence suffix
ldt_1f3q9x, ldt_1f3q9x_1, ldt_1f3q9x_2
```

`buildTargetBaseFingerprint()` produces the base key and `parseLearningDemandsCsv()` appends `_<n>` for the 2nd and later identical rows, tracked in a `seenCounts` map. The consequence that matters to users: **re-importing the same file re-links existing checkmarks and notes**, because the ids regenerate identically. Editing a row's text changes its fingerprint, and that row is therefore treated as a new target with no progress.

### `localStorage` — Three Keys

| Key | Written by | Holds |
|---|---|---|
| `learning_demand_targets_v1_state` | `savePersistedState()` | The whole `PersistedAppState` |
| `learning_demand_targets_v1_progress` | `savePersistedState()`, `saveCompletionProgress()` | Only `completionByKey` |
| `learning_demand_targets_v1_notes` | `savePersistedState()` | Only `notesByKey` |

The `_progress` and `_notes` keys are **mirrors**, written alongside the full state on every change. This is the framework's pattern for apps that import files: progress and notes are the irreplaceable data, so they are also stored independently of the bulky `targets` array. On load, `loadPersistedState()` reads all three and the mirrors **take precedence**, so progress survives even when the `_state` entry is missing or corrupt.

```text
loadPersistedState()
  ├── read _progress  → parse, {} on failure
  ├── read _notes     → parse, {} on failure
  ├── no _state?      → return defaults + mirrored progress/notes
  └── _state present  → parse; merge { ...state.completionByKey, ...mirror }
                        (mirror wins) and the same for notes
```

`safeGetItem()` and `safeSetItem()` wrap every access in `try/catch`, so a private window with storage disabled, or an exceeded quota, logs to the console instead of throwing. Hydration is synchronous — `useState(() => loadPersistedState())` — so there is no spinner and no flash of empty state.

### Clipboard Access (`src/utils/clipboard.ts`)

`copyTextToClipboard()` attempts `navigator.clipboard.writeText` first and falls back to a hidden `<textarea>` plus `document.execCommand('copy')`. The fallback exists because the asynchronous Clipboard API is refused on `file://` origins, which is the application's primary distribution mode.

---

## 3. CSV Contract (`src/utils/csvParser.ts`)

### Parsing

`parseCsvRows()` is a hand-written RFC 4180 reader, not a `split(',')`. It handles quoted commas, embedded newlines and escaped `""` inside quoted fields, strips a leading UTF-8 BOM, and drops rows whose cells are all empty. Headers are normalised with `trim().toLowerCase()` and whitespace collapsing, so `Short Description`, `short description` and `  SHORT   DESCRIPTION ` all match.

| Column | Required | Maps to |
|---|---|---|
| `Short Description` | **Yes** | `subtopic` |
| `Event / Exercise` | No | `event` |
| `Event-Specific Demand` | No | `demand` |
| `Observation Criteria` | No | `criteria` |
| `Assessed Unit` | No | `unit` |
| `Warfighting Function` | No | `warfightingFunction` |
| `Demand Completed` | No | Seeds `completionByKey` |
| `Criteria Completed` | No | Seeds `completionByKey` |
| `Notes` | No | Seeds `notesByKey` |

Unknown columns are ignored. Rows with an empty `Short Description` are skipped. The parser throws with a specific message when the file has fewer than two rows, when `Short Description` is absent, or when no row survives.

Completion cells are read by `parseBooleanCell()`, which accepts `true`, `yes`, `1`, `completed`, `complete`, `done`, `x` as true and `false`, `no`, `0`, `unfinished`, `incomplete`, `pending` as false. Anything else is `undefined` and leaves that row's progress untouched.

### Export

`exportTargetsToCsv()` always writes the full nine-column header, quotes any cell containing `"`, `,`, `\r` or `\n`, doubles embedded quotes, and joins lines with **CRLF**. Because the export carries `Demand Completed`, `Criteria Completed` and `Notes`, and ids are content-derived, an exported file **round-trips**: re-importing it restores both the cards and the progress.

---

## 4. UI Component Hierarchy

`App.tsx` owns all state; every component below is presentational and reports upward through callbacks.

```text
App (src/App.tsx) — state, persistence effect, filtering, export
├── header
│   ├── Target icon + "Learning Demand Targets"
│   └── Progress pill (shown only when targets exist)
│       ├── "<completed> / <all> Cards Completed"  + "<percent>%"
│       ├── progress bar (#38bdf8, turns #10b981 at 100%)
│       └── "<done> of <total> checks completed • Saved automatically in browser"
├── CsvImportBar (src/components/CsvImportBar.tsx)
│   ├── "Import CSV" (file picker) + drag-and-drop zone
│   ├── "Load Sample" · "Paste CSV" → "Import Pasted CSV" / "Cancel"
│   ├── "Replace" | "Append" mode toggle
│   ├── "Help" → HowToGuideModal
│   └── parse-error banner
├── FilterBar (src/components/FilterBar.tsx)        — only when targets exist
│   ├── search box, status pills (All | Unfinished | Completed)
│   ├── Event / Unit / Warfighting Function selects
│   └── "Export CSV" · "Export Filtered (N)" · "Reset Checks" · "Clear Cards"
├── LearningDemandCard[] (src/components/LearningDemandCard.tsx)
│   ├── two checkboxes: Event-Specific Demand, Observation Criteria
│   ├── per-field copy buttons + "Copy entire card details"
│   └── "Notes" button → CardNotesModal
└── CardNotesModal (src/components/CardNotesModal.tsx)
    └── textarea + "Copy" · "Clear" · "Done"
```

Empty states are explicit: **`No Learning Demand Cards Loaded`** before any import, and **`No cards match the current search or filter criteria.`** when filters exclude everything.

### Palette (read from `src/index.css` and `App.tsx` inline styles)

| Role | Hex | Where |
|---|---|---|
| Page background | `#0f172a` | `body`, checkbox fill |
| Card / panel surface | `#1e293b` | cards, progress pill, empty states |
| Border | `#334155` | panel and header borders |
| Primary accent (sky) | `#38bdf8` | progress bar, focus ring, selection |
| Header icon background | `#0284c7` | the `Target` tile |
| Complete (emerald) | `#10b981` | checked boxes, 100% bar |
| Checkbox border (idle) | `#475569` | `.ldt-checkbox` |
| Checkmark glyph | `#022c22` | `.ldt-checkbox:checked::after` |
| Primary text | `#f8fafc` | headings, body |
| Muted text | `#94a3b8` | subtitles, hints |
| Secondary text | `#cbd5e1` | pill label |
| Highlight (teal) | `#2dd4bf` | "Load Sample" callout in the empty state |

This application styles itself with **plain CSS and inline style objects**, not Tailwind. There is no utility-class pipeline and no PostCSS step.

---

## 5. Standalone Single-File HTML Build (`scripts/build-standalone.mjs`)

`npm run build:standalone` runs `tsc && vite build`, then this 51-line post-build script:

1. Reads `dist/index.html`; throws `Missing <path>. Run "npm run build" first.` if it is absent.
2. Replaces every `<link rel="stylesheet">` with an inline `<style>` holding the file's contents.
3. Replaces every `<script type="module" src=...>` with the module's source, escaping `</script>` so the inlined code cannot terminate its own tag early. Throws `Could not find built module script tag in dist/index.html` if no module script is found.
4. Re-inserts the inlined block before `</body>` and writes `learning-demand-targets-standalone.html` to the project root, logging its size.

`vite.config.ts` sets `base: './'` so that asset references are relative and the file works from `file://`.

```text
┌──────────── learning-demand-targets-standalone.html (193.7 KB) ────────────┐
│  <style> …inlined CSS… </style>                                            │
│  <script type="module"> …React 18 + app + sample CSV… </script>            │
│  ZERO external requests — no CDN, no webfont, no network                   │
└────────────────────────────────────────────────────────────────────────────┘
```

The built file **is committed** to the repository. Rebuild it in the same change as any `src/` edit, or the tracked artifact goes stale.
