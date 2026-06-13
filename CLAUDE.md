# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server.
- `npm run build` / `npm test` — both run `tsc --noEmit && vite build`. There is **no test runner**; "tests" means a clean typecheck + production build. Treat type errors as test failures.
- `npm run typecheck` — `tsc --noEmit` only (faster feedback than a full build).
- `npm run preview` — serve the built `dist/`.

TypeScript is in strict mode with `noUnusedLocals` / `noUnusedParameters`, so unused imports/variables break the build.

## Stack

React 19 + TypeScript, built with Vite. Styling is Tailwind CSS v4 via `@tailwindcss/vite` (no `tailwind.config`; configured in CSS). No router, no state library, no backend — everything is client-side and persisted to `localStorage`.

## Architecture

This is "Tempo Planner," a single-page weekly planner. The data model has two distinct tiers, and understanding their relationship is the key to the codebase:

1. **Library** (`PlannerLibraryData`) — reusable definitions that persist across all weeks: `projects`, `tasks`, `habits`, `commitments`. Stored under one key (`tempo-planner/library`).
2. **Time blocks** (`TimeBlock[]`) — concrete scheduled entries that belong to a **specific week**. Stored per-week under `tempo-planner/week:<YYYY-MM-DD>` keyed by the week's Monday.

A `PlannerSnapshot` is the library plus the current week's time blocks, assembled in `App.tsx` for rendering.

### Library → time block flow

Library items are never scheduled directly. Instead, `src/lib/timeBlocks.ts` builds a **schedule preset** (`createTaskSchedulePreset`, `createHabitSchedulePreset`, `createCommitmentSchedulePreset`) that pre-fills the `TimeBlockModal`. When saved, a standalone `TimeBlock` is created with:
- `sourceId` — points back to the originating library item.
- `projectId` — carried over from a task's project.

Changing a block's `kind` in the modal **severs this link**: `buildTimeBlockFromValues` drops `sourceId`, `projectId`, and `color` when the kind changes. Preserve this behavior when editing block-building logic.

### State ownership

`App.tsx` is the single source of truth and owns all mutation handlers. It holds `library` and `timeBlocks` in state and persists every change synchronously through `plannerStorage` (state update + `localStorage` write happen together in `persistLibrary` / `persistTimeBlocks`). Child components are presentational and call back up via props. Changing the week (`moveWeek` / `jumpToCurrentWeek`) reloads that week's blocks via a `useEffect` on `weekStart`, wrapped in `startTransition`.

### Storage & migration (`src/lib/plannerStorage.ts`)

All reads/writes guard with `canUseLocalStorage()` and fall back to seed data (`src/data/plannerSeed.ts`) when storage is unavailable — so the app renders server-side / in tests without `window`. Data is always deep-cloned in and out of storage to avoid shared references.

There is **legacy-snapshot migration**: older builds stored the whole snapshot (library + blocks) under each week key. `loadLibrary` scans for any legacy week snapshot to seed the new single library key, and `loadWeekTimeBlocks` rewrites legacy week entries to the new `{ timeBlocks }` shape on read. Don't remove `isPlannerSnapshot` / `parseLegacySnapshot` without accounting for existing users' stored data.

### Date conventions (`src/lib/date.ts`)

- **Weeks start on Monday.** The `Weekday` type is `0..6` meaning **Mon..Sun** (not the JS `Date.getDay()` convention). `weekdayIndexByNativeDay` translates between the two — use the helpers here rather than calling `Date` methods directly.
- Time-of-day is stored as `"HH:MM"` strings; `combineDateAndTime` / `combineWeekdayAndTime` turn those into local `Date`s. `TimeBlock.startAt`/`endAt` are ISO strings.

## Conventions

- The `src/lib/*.ts` modules follow a consistent per-entity pattern: `createDefault*Values` → `createValuesFrom*` → `validate*Values` → `build*FromValues`. Modals work with the `*FormValues` string-based shapes; the `build*` functions convert to the domain types. Mirror this pattern when adding entity types.
- Validation lives in the lib layer and returns an errors object; components render those errors.
- Referential integrity is enforced in the lib/handler layer, e.g. `getProjectDeletionBlocker` prevents deleting a project that still has linked tasks.
- IDs are generated with `crypto.randomUUID()` (with a fallback) and prefixed by type, e.g. `task-…`, `time-block-…`.
