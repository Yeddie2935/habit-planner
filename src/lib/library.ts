import type {
  Commitment,
  Habit,
  Milestone,
  PlannerColor,
  PlannerLibraryData,
  Project,
  ProjectStatus,
  Task,
  TaskStatus,
  Weekday
} from "../types/planner";

export type LibraryEntityType = "project" | "milestone" | "task" | "habit" | "commitment";

export type LibraryItem = Project | Milestone | Task | Habit | Commitment;

export interface ProjectFormValues {
  name: string;
  color: PlannerColor;
  status: ProjectStatus;
}

export interface MilestoneFormValues {
  projectId: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface TaskFormValues {
  title: string;
  projectId: string;
  milestoneId: string;
  estimatedMinutes: string;
  status: TaskStatus;
  note: string;
  dueDate: string;
}

export interface HabitFormValues {
  name: string;
  targetPerWeek: string;
  defaultDurationMinutes: string;
  preferredDays: Weekday[];
}

export interface CommitmentFormValues {
  title: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  location: string;
}

export const PROJECT_COLOR_OPTIONS: Array<{ value: PlannerColor; label: string }> = [
  { value: "sky", label: "Sky" },
  { value: "amber", label: "Amber" },
  { value: "emerald", label: "Emerald" },
  { value: "rose", label: "Rose" },
  { value: "slate", label: "Slate" }
];

export const PROJECT_STATUS_OPTIONS: Array<{ value: ProjectStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "planned", label: "Planned" },
  { value: "maintenance", label: "Maintenance" }
];

export const TASK_STATUS_OPTIONS: Array<{ value: TaskStatus; label: string }> = [
  { value: "todo", label: "To do" },
  { value: "scheduled", label: "Scheduled" },
  { value: "done", label: "Done" }
];

function generateId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function normalizePositiveNumber(value: string, fallback: number) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.round(parsed);
}

function sortProjects(projects: Project[]) {
  return [...projects].sort((left, right) => left.name.localeCompare(right.name));
}

function sortMilestones(milestones: Milestone[]) {
  return [...milestones].sort((left, right) => {
    if (left.dueDate !== right.dueDate) {
      return left.dueDate.localeCompare(right.dueDate);
    }

    return left.title.localeCompare(right.title);
  });
}

function sortTasks(tasks: Task[]) {
  return [...tasks].sort((left, right) => left.title.localeCompare(right.title));
}

function sortHabits(habits: Habit[]) {
  return [...habits].sort((left, right) => left.name.localeCompare(right.name));
}

function sortCommitments(commitments: Commitment[]) {
  return [...commitments].sort((left, right) => {
    if (left.weekday !== right.weekday) {
      return left.weekday - right.weekday;
    }

    return left.startTime.localeCompare(right.startTime);
  });
}

export function sortLibraryData(library: PlannerLibraryData): PlannerLibraryData {
  return {
    projects: sortProjects(library.projects),
    milestones: sortMilestones(library.milestones),
    tasks: sortTasks(library.tasks),
    habits: sortHabits(library.habits),
    commitments: sortCommitments(library.commitments)
  };
}

export function createDefaultProjectValues(): ProjectFormValues {
  return {
    name: "",
    color: "sky",
    status: "active"
  };
}

export function createProjectValuesFromItem(project: Project): ProjectFormValues {
  return {
    name: project.name,
    color: project.color,
    status: project.status
  };
}

export function validateProjectValues(values: ProjectFormValues) {
  const errors: Partial<Record<keyof ProjectFormValues, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Project name is required.";
  }

  return errors;
}

export function buildProjectFromValues(values: ProjectFormValues, existingProject?: Project): Project {
  return {
    id: existingProject?.id ?? generateId("project"),
    name: values.name.trim(),
    color: values.color,
    status: values.status
  };
}

export function createDefaultMilestoneValues(projectId = ""): MilestoneFormValues {
  return {
    projectId,
    title: "",
    dueDate: "",
    completed: false
  };
}

export function createMilestoneValuesFromItem(milestone: Milestone): MilestoneFormValues {
  return {
    projectId: milestone.projectId,
    title: milestone.title,
    dueDate: milestone.dueDate,
    completed: milestone.completed
  };
}

export function validateMilestoneValues(values: MilestoneFormValues) {
  const errors: Partial<Record<keyof MilestoneFormValues, string>> = {};

  if (!values.title.trim()) {
    errors.title = "Milestone title is required.";
  }

  if (!values.projectId) {
    errors.projectId = "Pick the project this milestone belongs to.";
  }

  if (!values.dueDate) {
    errors.dueDate = "A due date is required.";
  }

  return errors;
}

export function buildMilestoneFromValues(values: MilestoneFormValues, existingMilestone?: Milestone): Milestone {
  return {
    id: existingMilestone?.id ?? generateId("milestone"),
    projectId: values.projectId,
    title: values.title.trim(),
    dueDate: values.dueDate,
    completed: values.completed
  };
}

export function createDefaultTaskValues(): TaskFormValues {
  return {
    title: "",
    projectId: "",
    milestoneId: "",
    estimatedMinutes: "60",
    status: "todo",
    note: "",
    dueDate: ""
  };
}

export function createTaskValuesFromItem(task: Task): TaskFormValues {
  return {
    title: task.title,
    projectId: task.projectId ?? "",
    milestoneId: task.milestoneId ?? "",
    estimatedMinutes: String(task.estimatedMinutes),
    status: task.status,
    note: task.note ?? "",
    dueDate: task.dueDate ?? ""
  };
}

export function validateTaskValues(values: TaskFormValues) {
  const errors: Partial<Record<keyof TaskFormValues, string>> = {};

  if (!values.title.trim()) {
    errors.title = "Task title is required.";
  }

  if (!values.estimatedMinutes || Number(values.estimatedMinutes) <= 0) {
    errors.estimatedMinutes = "Estimated minutes must be greater than zero.";
  }

  return errors;
}

export function buildTaskFromValues(values: TaskFormValues, existingTask?: Task): Task {
  return {
    id: existingTask?.id ?? generateId("task"),
    projectId: values.projectId || undefined,
    // A milestone only makes sense within its project, so drop it if no project is set.
    milestoneId: values.projectId && values.milestoneId ? values.milestoneId : undefined,
    title: values.title.trim(),
    status: values.status,
    estimatedMinutes: normalizePositiveNumber(values.estimatedMinutes, existingTask?.estimatedMinutes ?? 60),
    note: values.note.trim() ? values.note.trim() : undefined,
    dueDate: values.dueDate || undefined
  };
}

export function createDefaultHabitValues(): HabitFormValues {
  return {
    name: "",
    targetPerWeek: "4",
    defaultDurationMinutes: "45",
    preferredDays: [0, 2, 4]
  };
}

export function createHabitValuesFromItem(habit: Habit): HabitFormValues {
  return {
    name: habit.name,
    targetPerWeek: String(habit.targetPerWeek),
    defaultDurationMinutes: String(habit.defaultDurationMinutes),
    preferredDays: [...habit.preferredDays]
  };
}

export function validateHabitValues(values: HabitFormValues) {
  const errors: Partial<Record<keyof HabitFormValues, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Habit name is required.";
  }

  if (!values.targetPerWeek || Number(values.targetPerWeek) <= 0) {
    errors.targetPerWeek = "Target per week must be greater than zero.";
  }

  if (!values.defaultDurationMinutes || Number(values.defaultDurationMinutes) <= 0) {
    errors.defaultDurationMinutes = "Default duration must be greater than zero.";
  }

  return errors;
}

export function buildHabitFromValues(values: HabitFormValues, existingHabit?: Habit): Habit {
  return {
    id: existingHabit?.id ?? generateId("habit"),
    name: values.name.trim(),
    targetPerWeek: normalizePositiveNumber(values.targetPerWeek, existingHabit?.targetPerWeek ?? 4),
    defaultDurationMinutes: normalizePositiveNumber(
      values.defaultDurationMinutes,
      existingHabit?.defaultDurationMinutes ?? 45
    ),
    preferredDays: [...values.preferredDays].sort((left, right) => left - right) as Weekday[]
  };
}

export function createDefaultCommitmentValues(): CommitmentFormValues {
  return {
    title: "",
    weekday: 0,
    startTime: "09:00",
    endTime: "10:00",
    location: ""
  };
}

export function createCommitmentValuesFromItem(commitment: Commitment): CommitmentFormValues {
  return {
    title: commitment.title,
    weekday: commitment.weekday,
    startTime: commitment.startTime,
    endTime: commitment.endTime,
    location: commitment.location ?? ""
  };
}

export function validateCommitmentValues(values: CommitmentFormValues) {
  const errors: Partial<Record<keyof CommitmentFormValues | "timeRange", string>> = {};

  if (!values.title.trim()) {
    errors.title = "Commitment title is required.";
  }

  if (values.startTime >= values.endTime) {
    errors.timeRange = "Start time must be before end time.";
  }

  return errors;
}

export function buildCommitmentFromValues(
  values: CommitmentFormValues,
  existingCommitment?: Commitment
): Commitment {
  return {
    id: existingCommitment?.id ?? generateId("commitment"),
    title: values.title.trim(),
    weekday: values.weekday,
    startTime: values.startTime,
    endTime: values.endTime,
    location: values.location.trim() ? values.location.trim() : undefined
  };
}

export function getProjectDeletionBlocker(projectId: string, tasks: Task[]) {
  const linkedTasks = tasks.filter((task) => task.projectId === projectId);

  if (linkedTasks.length === 0) {
    return null;
  }

  return linkedTasks.length === 1
    ? `This project still has 1 linked task. Unlink or reassign it before deleting the project.`
    : `This project still has ${linkedTasks.length} linked tasks. Unlink or reassign them before deleting the project.`;
}
