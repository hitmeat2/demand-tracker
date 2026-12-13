# Learning Demand Targets — How To Guide

> **Document:** Operator Guide  
> **Audience:** Anyone using the application to track learning demands  
> **Scope:** Every button, control and message in the interface  
> **Parity:** This text matches the in-app **`Help`** modal (`11.4`). Change both together.  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — New User Guide]] · [[LDT — Deployment Guide]] · [[LDT — Debugging Index]]

---

## Contents

1. [What this application does](#1-what-this-application-does)
2. [Step 1: Import a Learning Demands CSV](#2-step-1-import-a-learning-demands-csv)
3. [Step 2: Select, copy and track completion](#3-step-2-select-copy-and-track-completion)
4. [Step 3: Filter, persist and export progress](#4-step-3-filter-persist-and-export-progress)
5. [Control reference](#5-control-reference)
6. [How your work is saved](#6-how-your-work-is-saved)
7. [Not yet built](#7-not-yet-built)

---

## 1. What this application does

**Learning Demand Targets** converts a 2.13-compatible Learning Demands CSV into a searchable, filterable grid of cards.

- **Selectable & Copyable:** Highlight any text directly for copying without accidentally toggling checkboxes, or use one-click Copy buttons.
- **Dual Progress Checkboxes:** Independently track **Event-Specific Demand** and **Observation Criteria** as Completed or Unfinished.
- **Persistent Browser Storage:** Cards and checkbox statuses save automatically, so closing and reopening your browser restores your exact state.

Nothing is uploaded. There is no account, no server and no network traffic of any kind.

---

## 2. Step 1: Import a Learning Demands CSV

The app opens empty, showing **`No Learning Demand Cards Loaded`**. There are three ways to load data.

### Import CSV / Drag & Drop

Click **`Import CSV`** to browse for a `.csv` file, or drag and drop one directly onto the import panel.

### Paste CSV / Load Sample

Click **`Paste CSV`** to paste raw CSV text with headers — then **`Import Pasted CSV`** to apply it, or **`Cancel`** to back out. Or click **`Load Sample`** to preview 4 example cards immediately, with no file needed.

### Replace vs. Append

When cards are already loaded, choose:

- **`Replace`** — swaps the deck while retaining saved checkbox progress for matching rows.
- **`Append`** — merges new rows. Rows that already exist are skipped, so importing an overlapping file will not create duplicates.

### Supported columns

`Short Description` (**required**), `Event / Exercise`, `Event-Specific Demand`, `Observation Criteria`, `Assessed Unit`, and `Warfighting Function`. Quoted commas are preserved and extra columns are automatically dropped.

```text
Short Description,Event / Exercise,Event-Specific Demand,Observation Criteria,Assessed Unit,Warfighting Function
"Satellite Relay Setup, Primary Link",Exercise Iron Compass,"Did the team establish primary SATCOM link within 15 minutes, including backup power?","Link verified green on network status log, generator load confirmed",3rd Signal Detachment,Command and Control
```

Three further columns are read when present, which is what lets an exported file be re-imported: `Demand Completed`, `Criteria Completed` and `Notes`. Completion cells accept `true`, `yes`, `1`, `completed`, `complete`, `done` or `x` for ticked, and `false`, `no`, `0`, `unfinished`, `incomplete` or `pending` for unticked.

### If the import fails

The import bar shows the reason verbatim. The three you are likely to see:

| Message | Meaning |
|---|---|
| `CSV must include a header row and at least one data row.` | The file is empty or has only a header |
| `Missing required "Short Description" column in CSV header.` | That column is absent or misspelled (casing and spacing do not matter) |
| `No rows with a non-empty "Short Description" were found in the CSV.` | Every data row has a blank first column |

Your existing cards are left untouched when an import fails.

---

## 3. Step 2: Select, copy and track completion

### Copy text freely

Drag-select any text on a card and copy with `Ctrl + C`, use the card's **`Copy`** button to copy the whole card summary, or click the small copy icon inside an individual Demand or Criteria box.

The whole-card copy annotates the two tracked fields with their state, so what you paste elsewhere carries the progress with it:

```text
Event-Specific Demand [Completed]: Did the team establish primary SATCOM link within 15 minutes...
Observation Criteria [Unfinished]: Link verified green on network status log, generator load confirmed
```

Fields that were not in the CSV appear as `(Not specified)`.

### Card Notes pop-up

Click **`Notes`** on any card to open its dedicated notes editor, labelled `Notes (type or paste text below)`. Type or paste notes directly — they auto-save with the card across browser restarts until cards are cleared. Inside the pop-up:

- **`Copy`** copies the note text.
- **`Clear`** empties it. An emptied note is removed entirely rather than stored blank.
- **`Done`** closes the editor.

### Checkboxes & card status badges

Check off **Event-Specific Demand** and **Observation Criteria** independently. The card's badge and border colour follow automatically:

| Badge | Border | Meaning |
|---|---|---|
| **`Unfinished`** | Cyan `#38bdf8` | 0 of 2 checkboxes checked |
| **`1/2 Done`** | Amber `#fbbf24` | 1 of 2 checkboxes checked |
| **`Completed`** | Emerald `#34d399` | Both checkboxes checked |

The progress pill in the header counts a card as completed only when **both** boxes are ticked, while the percentage underneath is measured across all checkboxes — so 1 of 2 still moves the bar.

---

## 4. Step 3: Filter, persist and export progress

### Filter & search

Switch between the **`All`**, **`Unfinished`** and **`Completed`** tabs, each showing its live count. Search across all fields with the box placeholdered `Filter cards by subtopic, event, demand, criteria, unit, or WFF...` — it also searches your notes. Narrow further by **Event / Exercise**, **Assessed Unit** and **Warfighting Function**; those dropdowns only list values that exist in your data.

When filters exclude everything you will see `No cards match the current search or filter criteria.`

### Export CSV & Export Filtered

- **`Export CSV`** downloads the entire deck as `<SourceName>_progress.csv`.
- **`Export Filtered (N)`** exports only the currently visible cards, prefixed by date and Event / Exercise: `YYYY-MM-DD_<Event>_<SourceName>_filtered.csv`.

Both preserve all 6 core columns plus **`Demand Completed`**, **`Criteria Completed`** and **`Notes`**.

> **Exports round-trip.** Re-import an exported file and your checkmarks and notes come back, because each row's identity is derived from its text rather than its position.

### Reset Checks / Clear Cards

- **`Reset Checks`** sets active checkboxes back to Unfinished. It asks first: *Reset all Event-Specific Demand and Observation Criteria checkboxes to Unfinished?* Your notes and cards are kept.
- **`Clear Cards`** removes all loaded cards, checkboxes and notes. It asks first: *Clear all imported Learning Demand Target cards, checks, and notes from this browser?* This also resets your search and every filter.

Neither action can be undone once confirmed. Export first if in doubt.

---

## 5. Control reference

| Location | Control | Effect |
|---|---|---|
| Import bar | **`Import CSV`** | Opens a file picker for a `.csv` file |
| Import bar | drag-and-drop zone | Accepts a dropped `.csv` file |
| Import bar | **`Load Sample`** | Loads 4 built-in example cards |
| Import bar | **`Paste CSV`** | Reveals a textarea for raw CSV text |
| Import bar | **`Import Pasted CSV`** / **`Cancel`** | Applies or discards the pasted text |
| Import bar | **`Replace`** / **`Append`** | Chooses how the next import merges |
| Import bar | **`Help`** | Opens this guide inside the app |
| Filter bar | search box | Filters across all fields and notes |
| Filter bar | **`All`** / **`Unfinished`** / **`Completed`** | Status filter, with counts |
| Filter bar | Event / Unit / WFF dropdowns | Narrow by those fields |
| Filter bar | **`Export CSV`** | Downloads the whole deck |
| Filter bar | **`Export Filtered (N)`** | Downloads only the visible cards |
| Filter bar | **`Reset Checks`** | Clears all checkmarks, after confirming |
| Filter bar | **`Clear Cards`** | Removes everything, after confirming |
| Card | Demand / Criteria checkboxes | Toggle each half independently |
| Card | copy icons | Copy that single field |
| Card | **`Copy`** | Copies the whole card summary |
| Card | **`Notes`** | Opens the notes editor |
| Notes modal | **`Copy`** / **`Clear`** / **`Done`** | Copy, empty, or close |
| Help modal | **`Got It`** | Closes the guide |

---

## 6. How your work is saved

Everything is written to your browser's local storage the instant it changes — there is no save button. Progress and notes are additionally mirrored to their own storage entries, so they survive even if the main record is damaged.

Things worth knowing:

- **Storage is per browser and per location.** The same file opened in a different browser, a different profile, or served from a web address instead of your desktop will not see the same progress.
- **Private / incognito windows throw everything away when closed.**
- **Editing a row's text in the source CSV creates a new card.** Its identity is calculated from its text, so an edited row arrives with no checkmarks. Export before editing a source file if progress matters.

---

## 7. Not yet built

- Editing a card's text inside the app — the CSV remains the source of truth.
- Undo for **`Reset Checks`** or **`Clear Cards`** beyond the confirmation prompt.
- Any form of sharing, syncing or multi-user access.
