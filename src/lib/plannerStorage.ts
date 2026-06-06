import { buildPlannerSeed } from "../data/plannerSeed";
import { getWeekStorageKey } from "./date";
import type { PlannerSnapshot } from "../types/planner";

const STORAGE_PREFIX = "tempo-planner/week";

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function cloneSnapshot(snapshot: PlannerSnapshot): PlannerSnapshot {
  return {
    projects: snapshot.projects.map((project) => ({ ...project })),
    tasks: snapshot.tasks.map((task) => ({ ...task })),
    habits: snapshot.habits.map((habit) => ({ ...habit, preferredDays: [...habit.preferredDays] })),
    commitments: snapshot.commitments.map((commitment) => ({ ...commitment })),
    timeBlocks: snapshot.timeBlocks.map((timeBlock) => ({ ...timeBlock }))
  };
}

export const plannerStorage = {
  loadWeek(weekStart: Date) {
    if (!canUseLocalStorage()) {
      return buildPlannerSeed(weekStart);
    }

    const storageKey = `${STORAGE_PREFIX}:${getWeekStorageKey(weekStart)}`;
    const storedSnapshot = window.localStorage.getItem(storageKey);

    if (storedSnapshot) {
      try {
        return JSON.parse(storedSnapshot) as PlannerSnapshot;
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    const seedSnapshot = buildPlannerSeed(weekStart);
    window.localStorage.setItem(storageKey, JSON.stringify(seedSnapshot));
    return cloneSnapshot(seedSnapshot);
  },

  saveWeek(weekStart: Date, snapshot: PlannerSnapshot) {
    if (!canUseLocalStorage()) {
      return;
    }

    const storageKey = `${STORAGE_PREFIX}:${getWeekStorageKey(weekStart)}`;
    window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  }
};
