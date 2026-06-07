import { combineWeekdayAndTime } from "../lib/date";
import type {
  Commitment,
  Habit,
  PlannerLibraryData,
  PlannerColor,
  PlannerSnapshot,
  Project,
  Task,
  TimeBlock,
  TimeBlockKind,
  Weekday
} from "../types/planner";

const projects: Project[] = [
  { id: "project-tempo", name: "Tempo Product", color: "sky", status: "active" },
  { id: "project-client", name: "Client Design Sprint", color: "amber", status: "planned" },
  { id: "project-health", name: "Health Rhythm", color: "emerald", status: "active" },
  { id: "project-home", name: "Home Ops", color: "rose", status: "maintenance" }
];

const tasks: Task[] = [
  {
    id: "task-roadmap",
    projectId: "project-tempo",
    title: "Shape weekly planner empty states",
    status: "scheduled",
    estimatedMinutes: 90
  },
  {
    id: "task-sidebar",
    projectId: "project-tempo",
    title: "Outline side panel information hierarchy",
    status: "scheduled",
    estimatedMinutes: 120
  },
  {
    id: "task-client-notes",
    projectId: "project-client",
    title: "Write client kickoff notes",
    status: "todo",
    estimatedMinutes: 60
  },
  {
    id: "task-groceries",
    projectId: "project-home",
    title: "Plan next week's staples list",
    status: "todo",
    estimatedMinutes: 30
  },
  {
    id: "task-training-review",
    projectId: "project-health",
    title: "Review training plan for next week",
    status: "done",
    estimatedMinutes: 20
  }
];

const habits: Habit[] = [
  {
    id: "habit-movement",
    name: "Movement block",
    targetPerWeek: 4,
    preferredDays: [1, 3, 5, 6],
    defaultDurationMinutes: 45
  },
  {
    id: "habit-deep-work",
    name: "Deep work sprint",
    targetPerWeek: 5,
    preferredDays: [0, 1, 2, 3, 4],
    defaultDurationMinutes: 120
  },
  {
    id: "habit-weekly-review",
    name: "Weekly review",
    targetPerWeek: 1,
    preferredDays: [6],
    defaultDurationMinutes: 60
  }
];

const commitments: Commitment[] = [
  {
    id: "commitment-kickoff",
    title: "Team kickoff",
    weekday: 0,
    startTime: "09:00",
    endTime: "09:30",
    location: "Zoom"
  },
  {
    id: "commitment-client-sync",
    title: "Client sync",
    weekday: 1,
    startTime: "13:00",
    endTime: "14:00",
    location: "Studio A"
  },
  {
    id: "commitment-family-dinner",
    title: "Family dinner",
    weekday: 3,
    startTime: "18:30",
    endTime: "20:00",
    location: "Home"
  },
  {
    id: "commitment-strength-class",
    title: "Strength class",
    weekday: 4,
    startTime: "08:00",
    endTime: "09:00",
    location: "North Gym"
  }
];

interface SeedBlockTemplate {
  id: string;
  title: string;
  kind: TimeBlockKind;
  day: Weekday;
  startTime: string;
  endTime: string;
  completed: boolean;
  projectId?: string;
  sourceId?: string;
  color?: PlannerColor;
  note?: string;
}

const manualBlockTemplates: SeedBlockTemplate[] = [
  {
    id: "block-roadmap",
    title: "Roadmap shaping",
    kind: "task",
    day: 0,
    startTime: "09:45",
    endTime: "11:15",
    completed: false,
    projectId: "project-tempo",
    sourceId: "task-roadmap",
    note: "Translate weekly priorities into a calmer default planner view."
  },
  {
    id: "block-admin-reset",
    title: "Email and admin reset",
    kind: "focus",
    day: 0,
    startTime: "14:00",
    endTime: "15:00",
    completed: false,
    color: "slate",
    note: "Short operational sweep so the rest of the week stays clean."
  },
  {
    id: "block-movement-tue",
    title: "Morning movement",
    kind: "habit",
    day: 1,
    startTime: "07:15",
    endTime: "08:00",
    completed: true,
    sourceId: "habit-movement",
    color: "emerald",
    note: "Low-friction habit block before meetings take over."
  },
  {
    id: "block-sidebar-pass",
    title: "Sidebar wireframe pass",
    kind: "task",
    day: 1,
    startTime: "14:15",
    endTime: "16:15",
    completed: false,
    projectId: "project-tempo",
    sourceId: "task-sidebar",
    note: "Define what lives beside the calendar and why it matters."
  },
  {
    id: "block-client-notes",
    title: "Write kickoff notes",
    kind: "task",
    day: 2,
    startTime: "10:00",
    endTime: "11:00",
    completed: false,
    projectId: "project-client",
    sourceId: "task-client-notes",
    note: "Capture decisions and open questions while context is fresh."
  },
  {
    id: "block-deep-work",
    title: "Deep work sprint",
    kind: "habit",
    day: 2,
    startTime: "11:15",
    endTime: "13:15",
    completed: false,
    sourceId: "habit-deep-work",
    color: "emerald",
    note: "A protected block for building without context switching."
  },
  {
    id: "block-calendar-shell",
    title: "Calendar grid shell",
    kind: "task",
    day: 4,
    startTime: "09:30",
    endTime: "11:30",
    completed: false,
    projectId: "project-tempo",
    note: "Build the structure that AI scheduling can eventually plug into."
  },
  {
    id: "block-walk",
    title: "Recovery walk",
    kind: "habit",
    day: 5,
    startTime: "11:00",
    endTime: "11:45",
    completed: false,
    sourceId: "habit-movement",
    color: "emerald",
    note: "A lighter habit block that still keeps the streak alive."
  },
  {
    id: "block-review",
    title: "Weekly review and reset",
    kind: "habit",
    day: 6,
    startTime: "17:00",
    endTime: "18:00",
    completed: false,
    sourceId: "habit-weekly-review",
    color: "rose",
    note: "Close the week, clear the head, and sketch the next one."
  }
];

function createTimeBlock(weekStart: Date, template: SeedBlockTemplate): TimeBlock {
  return {
    id: template.id,
    title: template.title,
    kind: template.kind,
    startAt: combineWeekdayAndTime(weekStart, template.day, template.startTime).toISOString(),
    endAt: combineWeekdayAndTime(weekStart, template.day, template.endTime).toISOString(),
    completed: template.completed,
    projectId: template.projectId,
    sourceId: template.sourceId,
    color: template.color,
    note: template.note
  };
}

function cloneProjects() {
  return projects.map((project) => ({ ...project }));
}

function cloneTasks() {
  return tasks.map((task) => ({ ...task }));
}

function cloneHabits() {
  return habits.map((habit) => ({ ...habit, preferredDays: [...habit.preferredDays] }));
}

function cloneCommitments() {
  return commitments.map((commitment) => ({ ...commitment }));
}

function sortTimeBlocks(timeBlocks: TimeBlock[]) {
  return [...timeBlocks].sort((left, right) => new Date(left.startAt).getTime() - new Date(right.startAt).getTime());
}

export function buildPlannerSeedLibrary(): PlannerLibraryData {
  return {
    projects: cloneProjects(),
    tasks: cloneTasks(),
    habits: cloneHabits(),
    commitments: cloneCommitments()
  };
}

function canIncludeManualTemplate(template: SeedBlockTemplate, library: PlannerLibraryData) {
  const projectIds = new Set(library.projects.map((project) => project.id));
  const taskIds = new Set(library.tasks.map((task) => task.id));
  const habitIds = new Set(library.habits.map((habit) => habit.id));
  const commitmentIds = new Set(library.commitments.map((commitment) => commitment.id));

  if (template.projectId && !projectIds.has(template.projectId)) {
    return false;
  }

  if (!template.sourceId) {
    return true;
  }

  switch (template.kind) {
    case "task":
      return taskIds.has(template.sourceId);
    case "habit":
      return habitIds.has(template.sourceId);
    case "commitment":
      return commitmentIds.has(template.sourceId);
    default:
      return true;
  }
}

export function buildPlannerSeedTimeBlocks(
  weekStart: Date,
  library: PlannerLibraryData = buildPlannerSeedLibrary()
) {
  const commitmentBlocks = library.commitments.map((commitment) =>
    createTimeBlock(weekStart, {
      id: `block-${commitment.id}`,
      title: commitment.title,
      kind: "commitment",
      day: commitment.weekday,
      startTime: commitment.startTime,
      endTime: commitment.endTime,
      completed: false,
      sourceId: commitment.id,
      color: "rose",
      note: commitment.location
    })
  );

  const manualBlocks = manualBlockTemplates
    .filter((template) => canIncludeManualTemplate(template, library))
    .map((template) => createTimeBlock(weekStart, template));

  return sortTimeBlocks([...commitmentBlocks, ...manualBlocks]);
}

export function buildPlannerSeed(weekStart: Date): PlannerSnapshot {
  const library = buildPlannerSeedLibrary();

  return {
    ...library,
    timeBlocks: buildPlannerSeedTimeBlocks(weekStart, library)
  };
}
