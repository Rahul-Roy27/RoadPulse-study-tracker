# RoadPulse — 20W AI+DE Study Tracker

RoadPulse is a local-first React + Vite study tracker for a 20-week Hybrid Applied AI & Data Engineering roadmap (January 10 – May 31, 2027). All progress is stored in browser `localStorage` under `ai_de_roadmap_v1`.

## Features

- **Today**: Current week overview, 5-stage *The Route* progress bar, *Up next* task cards, and *Pulse* study hours/streak summary.
- **Master Roadmap**: Searchable, filterable 20-week / 79-task view (`Weeks` and `List` modes) with a sticky task inspector.
- **Log & Focus**: Focus timer (`25` / `45` / `60` min) integrated with a study session logger and recent sessions history.
- **DSA Tracker**: Summary stats, Jan–May 2027 20-week solve heatmap, revision queue, and filterable problem log.
- **Resources**: Categorised study resource library with search, tier filters, and custom link/PDF uploads.
- **Theme & Backup**: Dark/Light theme toggle (`T` shortcut) and JSON backup/restore in **Settings & Backup**.

## Setup

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (e.g., `http://localhost:5173/`).

## Scripts

- `npm run dev` — Start the Vite development server.
- `npm run build` — Build the production bundle into `dist/`.

## Backup & Restore

All study sessions, task statuses, DSA logs, custom resources, and profile fields are stored locally under `localStorage` key `ai_de_roadmap_v1`.

- Open **Settings & Backup** from the bottom of the sidebar.
- Click **Download JSON Backup** to export `roadpulse-YYYY-MM-DD.json`.
- Click **Restore Backup** to import a previously exported `.json` file.
