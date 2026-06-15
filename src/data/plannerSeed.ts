import type {
  Commitment,
  Habit,
  Milestone,
  PlannerLibraryData,
  PlannerSnapshot,
  Project,
  Task,
  TimeBlock
} from "../types/planner";

const projects: Project[] = [
  { id: "project-tempo", name: "Tempo Product", color: "sky", status: "active" },
  { id: "project-client", name: "Client Design Sprint", color: "amber", status: "planned" },
  { id: "project-health", name: "Health Rhythm", color: "emerald", status: "active" },
  { id: "project-home", name: "Home Ops", color: "rose", status: "maintenance" }
];

const milestones: Milestone[] = [
  {
    id: "milestone-tempo-beta",
    projectId: "project-tempo",
    title: "Private beta launch",
    dueDate: "2026-07-01",
    completed: false
  },
  {
    id: "milestone-tempo-v1",
    projectId: "project-tempo",
    title: "v1.0 ship",
    dueDate: "2026-08-15",
    completed: false
  },
  {
    id: "milestone-client-kickoff",
    projectId: "project-client",
    title: "Kickoff approved",
    dueDate: "2026-06-20",
    completed: false
  }
];

const tasks: Task[] = [
  {
    id: "task-roadmap",
    projectId: "project-tempo",
    milestoneId: "milestone-tempo-beta",
    title: "Shape weekly planner empty states",
    status: "scheduled",
    estimatedMinutes: 90
  },
  {
    id: "task-sidebar",
    projectId: "project-tempo",
    milestoneId: "milestone-tempo-beta",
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

function cloneProjects() {
  return projects.map((project) => ({ ...project }));
}

function cloneMilestones() {
  return milestones.map((milestone) => ({ ...milestone }));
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

export function buildPlannerSeedLibrary(): PlannerLibraryData {
  return {
    projects: cloneProjects(),
    milestones: cloneMilestones(),
    tasks: cloneTasks(),
    habits: cloneHabits(),
    commitments: cloneCommitments()
  };
}

// The calendar starts empty; blocks only appear once the user schedules library
// items or adds them by hand.
export function buildPlannerSeedTimeBlocks(): TimeBlock[] {
  return [];
}

export function buildPlannerSeed(): PlannerSnapshot {
  return {
    ...buildPlannerSeedLibrary(),
    timeBlocks: buildPlannerSeedTimeBlocks()
  };
}
