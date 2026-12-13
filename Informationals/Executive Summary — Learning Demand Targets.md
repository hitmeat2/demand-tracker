# Executive Summary — Learning Demand Targets

> **Document:** Capability & Assurance Summary  
> **Audience:** Leadership, security reviewers and approving authorities  
> **Classification of the tool:** Client-side browser application, no server, no network egress  
> **Deliverable:** One self-contained 193.7 KB HTML file  
> **Date:** December 2026  

Related: [[LDT — Overview]] · [[LDT — Deployment Guide]] · [[LDT — Architecture & Data Model]]

---

## 1. Purpose

Learning Demand Targets converts a Learning Demands CSV into a tracked, auditable checklist. Assessors work through each subtopic, record completion against two distinct criteria, attach free-text observations, and export a progress record that can be re-imported later or handed to another assessor.

It exists to close the gap between a static spreadsheet and the work actually performed against it.

---

## 2. The failures it is designed to prevent

Each capability below answers a specific, observed way that spreadsheet-based tracking fails.

### Pillar 1: Progress That Cannot Be Silently Lost

*Failure addressed: work recorded in a local spreadsheet copy that is never saved, is overwritten, or diverges from the master.*

- Every checkbox tick and every keystroke of a note is written to browser storage immediately. There is no save action for an assessor to forget.
- Completion and notes are written **twice** — once in the main record and once to dedicated mirror entries. On load the mirrors take precedence, so progress survives corruption of the primary record.
- Storage failures (a locked-down browser, an exhausted quota) are caught and logged rather than thrown; the application continues to function instead of discarding the session.

### Pillar 2: Identity That Survives Re-Import

*Failure addressed: progress that cannot be reconciled when the source file is reissued, so assessors start over.*

- Each row's identity is a deterministic fingerprint computed from its own text, not from its position in the file. Re-importing the same data re-links existing progress automatically.
- An exported progress file re-imports cleanly and restores both completion and notes, which makes hand-off between assessors a file transfer rather than a manual merge.
- Duplicate rows within a file are distinguished rather than collapsed, so genuinely repeated demands remain separately trackable.
- The consequence is explicit and documented: editing a row's wording creates a new target with no progress. The behaviour is deterministic and stated, not incidental.

### Pillar 3: Two-Dimensional Assessment

*Failure addressed: a single "done" column that conflates meeting a demand with observing the evidence for it.*

- **Event-Specific Demand** and **Observation Criteria** are tracked as independent states. A card is complete only when both are satisfied.
- Partial progress is visible at a glance through a three-state badge — Unfinished, 1/2 Done, Completed — with the card border colour driven by the same calculation, so the indicators cannot disagree.
- Headline reporting distinguishes cards completed from checks completed, so a population that is half-assessed is not reported as half-finished.

### Pillar 4: Defensible Export

*Failure addressed: progress that cannot leave the tool in a form anyone else can use.*

- Exports are RFC 4180 CSV with correct quoting of embedded commas, quotes and newlines, so they open correctly in Excel and re-parse correctly here.
- Two scopes are offered: the full deck, and only the currently filtered view. Filtered exports are named with the date and event, producing a self-describing artifact.
- Every export carries the six source columns plus completion state and notes — the complete record, not a summary.

### Pillar 5: Deployability Under Restriction

*Failure addressed: tooling that cannot be used because it requires installation, hosting, accounts or network access.*

- The deliverable is **one self-contained 193.7 KB HTML file** with **zero external requests** — no CDN, no webfont, no API, no telemetry. This was verified empirically from `file://`, not assumed.
- It runs by double-click on an unmanaged workstation, from a share drive, or from a USB device. No installation, no administrator rights, no runtime.
- It is equally deployable to any static web server when central distribution is preferred, with no configuration change.

---

## 3. Data handling and assurance posture

| Question | Answer |
|---|---|
| Where is data stored? | Exclusively in the user's own browser (`localStorage`), scoped to that browser and origin |
| Is anything transmitted? | No. The application makes zero network requests of any kind |
| Is there a server or database? | No |
| Is there authentication? | No — and therefore no credentials to manage, leak or rotate |
| Who can read the data? | Only the user, on that machine, in that browser profile |
| What happens in a private window? | Storage is discarded when the window closes |
| How is data removed? | **`Clear Cards`**, or clearing browser site data. Both are immediate and local |
| Third-party dependencies at runtime | None loaded at runtime; React and the UI icon set are compiled into the file |

Because the application cannot transmit data, the usual review questions about egress, retention and third-party processing do not apply. The corresponding risk is local: a shared or unlocked workstation exposes whatever is in that browser profile, and exported CSVs are ordinary files subject to normal handling rules.

---

## 4. Current maturity

The application is in active use and feature-complete for its stated purpose: import, assess, annotate, filter and export.

Deliberate limitations, stated so they are not mistaken for defects:

- Targets cannot be edited inside the application; the source CSV remains authoritative.
- There is no multi-user mode, no synchronisation and no central record. Consolidation is by exchanging exported CSV files.
- Destructive actions are guarded by confirmation prompts but cannot be undone afterwards.
- There is no automated test suite. The type-checking build is the only mechanised gate, and release confidence rests on the documented verification checklist in [[LDT — Deployment Guide]].

---

## 5. Summary judgement

Learning Demand Targets delivers auditable, two-dimensional assessment tracking with no infrastructure, no accounts and no data egress. Its principal assurance characteristic is that it **cannot** send data anywhere, and its principal operational characteristic is that progress persists automatically and can always be exported to a portable, re-importable record.
