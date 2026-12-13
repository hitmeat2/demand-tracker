# Learning Demand Targets — How To Run Locally

> **Document:** Local Development Setup  
> **Audience:** Developers  
> **Requires:** Node.js 20 LTS or later, npm  
> **Dev URL:** `http://localhost:3000`  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — Agents Guide]] · [[LDT — Deployment Guide]] · [[LDT — Architecture & Data Model]]

---

## 1. First-time setup

```bash
cd <app-root>
npm install
```

`npm install` is only needed on a fresh clone or after `package.json` changes.

---

## 2. Start the dev server

```bash
npm run dev
```

Vite serves the app at **`http://localhost:3000`** (set by `server.port` in `vite.config.ts`). If port 3000 is already taken, Vite picks the next free port and prints the real URL — read the terminal rather than assuming 3000.

Changes to anything under `src/` hot-reload in the browser.

---

## 3. npm scripts

| Script | Command | What it does |
|---|---|---|
| `npm run dev` | `vite` | Dev server with hot reload on port 3000 |
| `npm run build` | `tsc && vite build` | Type-checks, then builds to `dist/` |
| `npm run build:standalone` | `npm run build && node scripts/build-standalone.mjs` | Builds, then inlines everything into `learning-demand-targets-standalone.html` |
| `npm run preview` | `vite preview` | Serves the built `dist/` output locally |

There is **no lint script** and **no test suite** in this project. `npm run build` is the only automated check, and it is a real one: `tsc` fails the build on a type error before Vite runs.

---

## 4. Try it with real data

The app starts empty. Three ways to get cards on screen:

1. **`Load Sample`** — four rows from `Exercise Iron Compass`, built in at `src/utils/sampleCsv.ts`. Fastest path, no file needed.
2. **`Import CSV`** — pick a `.csv` file, or drag one onto the import bar.
3. **`Paste CSV`** — paste the text, including the header row, then **`Import Pasted CSV`**.

The only required column is **`Short Description`**. See [[LDT — Architecture & Data Model]] §3 for the full column contract.

---

## 5. Where your work is stored

Everything lives in the browser's `localStorage` for the current origin, under three keys:

- `learning_demand_targets_v1_state` — cards, source file name, import time, progress and notes
- `learning_demand_targets_v1_progress` — a mirror of just the checkbox progress
- `learning_demand_targets_v1_notes` — a mirror of just the notes

Your cards, checkboxes, notes, search text and filters are restored automatically when you reload.

> **`http://localhost:3000` and the standalone file do not share storage.** Browsers scope `localStorage` by origin, and `file://` is a different origin from `http://localhost:3000`. Progress made in the dev server will not appear in the standalone file, and vice versa.

> **Private / incognito windows discard storage when closed.** Use a normal window for anything you want to keep.

---

## 6. Build the standalone file

```bash
npm run build:standalone
```

Produces `learning-demand-targets-standalone.html` (193.7 KB) in the project root. Open it by double-clicking — no server required.

**This file is committed to the repository.** If you change anything under `src/`, rebuild it in the same change or the tracked copy goes stale.

---

## 7. Troubleshooting

| Symptom | Cause | Solution |
|---|---|---|
| `npm run dev` serves on 3001 or higher | Port 3000 is already in use | Use the URL Vite prints, or stop the other process |
| Build fails before Vite runs | `tsc` found a type error | Read the `tsc` output; the build is blocked by design |
| `Missing …dist/index.html. Run "npm run build" first.` | The bundler ran without a build | Use `npm run build:standalone`, which chains both |
| `Could not find built module script tag in dist/index.html` | Vite output shape changed | Check `index.html` still has a `<script type="module">`; see `12.4` |
| `CSV must include a header row and at least one data row.` | File is empty or header-only | Add data rows |
| `Missing required "Short Description" column in CSV header.` | Required column absent or misnamed | Add it; casing and spacing do not matter |
| `No rows with a non-empty "Short Description" were found in the CSV.` | Every data row has a blank first column | Fill in the short descriptions |
| Cards load but checkmarks are gone | Row text was edited, so its fingerprint changed | Expected — see [[LDT — Architecture & Data Model]] §2 |
| Nothing persists between reloads | Private window, or storage blocked | Use a normal window; check the console for the persist error |
| Changes do not appear in the standalone file | It was not rebuilt | Run `npm run build:standalone` again |
