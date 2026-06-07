import { buildPlannerSeedLibrary, buildPlannerSeedTimeBlocks } from "../data/plannerSeed";
import { getWeekStorageKey } from "./date";
import type { PlannerLibraryData, PlannerSnapshot, TimeBlock } from "../types/planner";

const WEEK_STORAGE_PREFIX = "tempo-planner/week";
const LIBRARY_STORAGE_KEY = "tempo-planner/library";

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function cloneLibrary(library: PlannerLibraryData): PlannerLibraryData {
  return {
    projects: library.projects.map((project) => ({ ...project })),
    tasks: library.tasks.map((task) => ({ ...task })),
    habits: library.habits.map((habit) => ({ ...habit, preferredDays: [...habit.preferredDays] })),
    commitments: library.commitments.map((commitment) => ({ ...commitment }))
  };
}

function cloneTimeBlocks(timeBlocks: TimeBlock[]) {
  return timeBlocks.map((timeBlock) => ({ ...timeBlock }));
}

function isPlannerSnapshot(value: unknown): value is PlannerSnapshot {
  if (!value || typeof value !== "object") {
    return false;
  }

  const snapshot = value as Partial<PlannerSnapshot>;

  return (
    Array.isArray(snapshot.projects) &&
    Array.isArray(snapshot.tasks) &&
    Array.isArray(snapshot.habits) &&
    Array.isArray(snapshot.commitments) &&
    Array.isArray(snapshot.timeBlocks)
  );
}

function parseLegacySnapshot(rawValue: string) {
  try {
    const parsed = JSON.parse(rawValue) as unknown;
    return isPlannerSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function loadLegacySnapshotForMigration() {
  if (!canUseLocalStorage()) {
    return null;
  }

  const keys = Object.keys(window.localStorage)
    .filter((key) => key.startsWith(`${WEEK_STORAGE_PREFIX}:`))
    .sort();

  for (const key of keys) {
    const rawValue = window.localStorage.getItem(key);

    if (!rawValue) {
      continue;
    }

    const snapshot = parseLegacySnapshot(rawValue);

    if (snapshot) {
      return snapshot;
    }
  }

  return null;
}

function getWeekStorageKeyWithPrefix(weekStart: Date) {
  return `${WEEK_STORAGE_PREFIX}:${getWeekStorageKey(weekStart)}`;
}

export const plannerStorage = {
  loadStateForWeek(weekStart: Date) {
    const library = this.loadLibrary();

    return {
      library,
      timeBlocks: this.loadWeekTimeBlocks(weekStart, library)
    };
  },

  loadLibrary() {
    if (!canUseLocalStorage()) {
      return buildPlannerSeedLibrary();
    }

    const storedLibrary = window.localStorage.getItem(LIBRARY_STORAGE_KEY);

    if (storedLibrary) {
      try {
        return cloneLibrary(JSON.parse(storedLibrary) as PlannerLibraryData);
      } catch {
        window.localStorage.removeItem(LIBRARY_STORAGE_KEY);
      }
    }

    const migratedSnapshot = loadLegacySnapshotForMigration();

    if (migratedSnapshot) {
      const migratedLibrary = cloneLibrary({
        projects: migratedSnapshot.projects,
        tasks: migratedSnapshot.tasks,
        habits: migratedSnapshot.habits,
        commitments: migratedSnapshot.commitments
      });

      window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(migratedLibrary));
      return migratedLibrary;
    }

    const seedLibrary = buildPlannerSeedLibrary();
    window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(seedLibrary));
    return cloneLibrary(seedLibrary);
  },

  saveLibrary(library: PlannerLibraryData) {
    if (!canUseLocalStorage()) {
      return;
    }

    window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(cloneLibrary(library)));
  },

  loadWeekTimeBlocks(weekStart: Date, library: PlannerLibraryData) {
    if (!canUseLocalStorage()) {
      return buildPlannerSeedTimeBlocks(weekStart, library);
    }

    const storageKey = getWeekStorageKeyWithPrefix(weekStart);
    const storedSnapshot = window.localStorage.getItem(storageKey);

    if (storedSnapshot) {
      const parsedLegacySnapshot = parseLegacySnapshot(storedSnapshot);

      if (parsedLegacySnapshot) {
        const legacyTimeBlocks = cloneTimeBlocks(parsedLegacySnapshot.timeBlocks);
        window.localStorage.setItem(storageKey, JSON.stringify({ timeBlocks: legacyTimeBlocks }));
        return legacyTimeBlocks;
      }

      try {
        const parsed = JSON.parse(storedSnapshot) as { timeBlocks?: TimeBlock[] };

        if (Array.isArray(parsed.timeBlocks)) {
          return cloneTimeBlocks(parsed.timeBlocks);
        }
      } catch {
        window.localStorage.removeItem(storageKey);
      }

      window.localStorage.removeItem(storageKey);
    }

    const seedTimeBlocks = buildPlannerSeedTimeBlocks(weekStart, library);
    window.localStorage.setItem(storageKey, JSON.stringify({ timeBlocks: seedTimeBlocks }));
    return cloneTimeBlocks(seedTimeBlocks);
  },

  saveWeekTimeBlocks(weekStart: Date, timeBlocks: TimeBlock[]) {
    if (!canUseLocalStorage()) {
      return;
    }

    const storageKey = getWeekStorageKeyWithPrefix(weekStart);
    window.localStorage.setItem(storageKey, JSON.stringify({ timeBlocks: cloneTimeBlocks(timeBlocks) }));
  }
};
