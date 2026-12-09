# Learning Demand Targets

A standalone React + TypeScript spinoff application modeled after the **SubtopicHoverCard** design from **MP3 Transcriber (2.13)**.

## Features
- **CSV Import (2.13 Learning Demands Schema) & In-App Help:** Drag-and-drop, file upload, paste CSV, or load sample data, plus a **Help** button opening an in-app **How To Guide** pop-up modal (`HowToGuideModal.tsx`). Uses an RFC 4180 CSV parser preserving quoted commas/newlines and dropping extra columns (`Short Description`, `Event / Exercise`, `Event-Specific Demand`, `Observation Criteria`, `Assessed Unit`, `Warfighting Function`).
- **Subtopic Card Grid:** Displays each imported `Short Description` row as an interactive card matching the dark slate + `#2dd4bf` teal / `#38bdf8` cyan aesthetic of `SubtopicHoverCard`.
- **Selectable & Copyable Text:** All card text is natively mouse-selectable (`user-select: text`) without accidentally toggling checkboxes, plus one-click copy buttons for the entire card or individual fields.
- **Per-Card Notes Pop-Up (`CardNotesModal.tsx`):** Every card includes a **Notes** button opening a pop-up editor where you can type or paste notes, copy them with a dedicated **Copy Notes** button, or clear them; notes persist automatically with their cards across browser restarts until cards are cleared or reset.
- **Persistent Completion Checkboxes:** Individual checkboxes beside **Event-Specific Demand** and **Observation Criteria** display `Completed` vs `Unfinished` status and persist automatically in browser `localStorage` across browser closes/reopens and CSV re-imports.
- **Filtering & Progress Export:** Filter by `All` / `Unfinished` / `Completed`, search text (including notes), `Event / Exercise`, `Assessed Unit`, or `Warfighting Function`, and export full or filtered progress back to CSV (`Export CSV` or date/event-prefixed `Export Filtered (N)` with `Demand Completed`, `Criteria Completed`, and `Notes`).

## Commands
```bash
npm install
npm run dev               # Start Vite dev server on http://localhost:3000
npm run build             # TypeScript check + production build
npm run build:standalone  # Build single-file learning-demand-targets-standalone.html
```

## Repository
- **GitHub**: [hitmeat2/demand-tracker](https://github.com/hitmeat2/demand-tracker)
