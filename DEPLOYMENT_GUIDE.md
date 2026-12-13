# Learning Demand Targets — Deployment Guide

> **Document:** Deployment & Distribution Manual  
> **Audience:** Developers and anyone hosting or handing out the application  
> **Target File:** `learning-demand-targets-standalone.html` (193.7 KB)  
> **Methods:** Standalone file (default) · Static web server (optional)  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — How To Run Locally]] · [[LDT — Architecture & Data Model]]

---

## 1. Build the artifact

```bash
cd <app-root>
npm install
npm run build:standalone
```

Expected output:

```text
Built standalone bundle: <app-root>\learning-demand-targets-standalone.html (193.7 KB)
```

| File | Size | Contents |
|---|---|---|
| `learning-demand-targets-standalone.html` | 193.7 KB | The whole app: inlined CSS, inlined module JS including React 18 and the built-in sample CSV |

The file is **committed to the repository**, so rebuild it in the same change as any `src/` edit.

---

## 2. Method 1 — Standalone file (default)

Hand someone the single HTML file. They double-click it. That is the whole deployment.

- Works from `file://`, a network share, a USB stick, email or chat.
- **Zero external requests** — no CDN, no webfont, no API. Verified from `file://` with `performance.getEntriesByType('resource')` reporting none.
- No install, no server, no account, no admin rights.

### What works offline

| Capability | Works from `file://`? |
|---|---|
| Import a CSV (picker, drag-and-drop, paste) | Yes |
| **`Load Sample`** | Yes — the sample is compiled in |
| Checkboxes, notes, filters, search | Yes |
| Persistence across reloads | Yes, `localStorage` per origin |
| Export CSV / Export Filtered | Yes, via a Blob download |
| Copy buttons | Yes — `execCommand` fallback covers `file://` (`5.2`) |

### Storage boundaries that surprise people

- **Each copy of the file is its own world** only if it sits on a different origin. All `file://` documents on Windows share one origin, so two copies in different folders on the same machine **do** share `localStorage`. Moving or renaming the file does not reset progress.
- **`file://` and `http://` never share storage.** Progress from the dev server or a hosted copy will not appear in the standalone file.
- **Private windows discard everything on close.**

---

## 3. Method 2 — Static web server (optional)

Any static host works, because the app is pure client-side files. Serve either the single HTML file or the contents of `dist/`.

```bash
npm run build          # produces dist/
# then copy dist/ to the web root, or:
npm run preview        # serve dist/ locally to check it
```

Suitable hosts: IIS, Apache, nginx, an internal file server, GitHub Pages, or any static bucket. No server-side runtime, no database, no environment variables.

Because `vite.config.ts` sets `base: './'`, the build works from a subdirectory (`https://host/tools/ldt/`) without reconfiguration.

### Choosing between the methods

| Use the standalone file when | Use a web server when |
|---|---|
| Users are offline or air-gapped | You want everyone on one URL |
| You cannot host anything | You need to push updates centrally |
| Distribution is by email, chat or share drive | You want a bookmarkable link |

Note that updating a hosted copy does **not** migrate anyone's progress: storage is per browser, per origin, and nothing is uploaded.

---

## 4. Release verification checklist

Run through this before handing the file to anyone:

- [ ] `npm run build:standalone` exits 0 and prints a size within ~10% of 193.7 KB, or the change is explained.
- [ ] The built file contains **0** external `href="http…"` / `src="http…"` references.
- [ ] Double-click the file from `file://`: the header and the `No Learning Demand Cards Loaded` empty state render.
- [ ] **`Load Sample`** produces 4 cards.
- [ ] Tick both boxes on one card; the progress pill updates and the card counts as completed.
- [ ] Add a note, close the modal, reload the page: cards, checkmarks and the note are all restored.
- [ ] **`Export CSV`** downloads `<source>_progress.csv`; re-importing it restores the same checkmarks (round-trip, `4.14`).
- [ ] **`Export Filtered (N)`** downloads `<YYYY-MM-DD>_<Event>_<source>_filtered.csv` with only the visible rows.
- [ ] A copy button reports success from `file://`.
- [ ] **`Reset Checks`** and **`Clear Cards`** both prompt before acting, and Cancel leaves data intact.
- [ ] **`Help`** opens the How To Guide modal and its wording matches [[LDT — How To Guide]].

---

## 5. Troubleshooting

| Symptom | Cause | Solution |
|---|---|---|
| Blank page on double-click | Browser blocked local scripts, or the file is truncated | Check the console; re-copy and confirm it is ~193.7 KB |
| Progress "disappeared" | Opened in a private window, or a different browser or profile | Storage is per browser, per origin; export to CSV to move progress |
| Checkmarks lost after re-import | The row's text changed, so its fingerprint changed | Expected; see [[LDT — Architecture & Data Model]] §2 |
| Copy button does nothing | No user activation, or a locked-down browser | Click the button directly; both clipboard paths need a real user gesture |
| Export downloads nothing | Pop-up or download blocking | Allow downloads for the origin |
| Users see an old version after an update | Browser cached the HTML under the same name | Hard-refresh (`Ctrl + Shift + R`) or set short cache headers |
| Import silently adds nothing in `Append` mode | Every incoming row already exists by id | Expected de-duplication (`1.4`); use `Replace` to start over |
