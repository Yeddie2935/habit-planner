export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type PlannerColor = "sky" | "amber" | "emerald" | "rose" | "slate";

export type ProjectStatus = "active" | "planned" | "maintenance";
export type TaskStatus = "todo" | "scheduled" | "done";
export type TimeBlockKind = "task" | "habit" | "commitment" | "focus" | "break" | "custom";

export interface Project {
  id: string;
  name: string;
  color: PlannerColor;
  status: ProjectStatus;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Task {
  id: string;
  projectId?: string;
  milestoneId?: string;
  title: string;
  status: TaskStatus;
  estimatedMinutes: number;
  note?: string;
  dueDate?: string;
}

export interface Habit {
  id: string;
  name: string;
  targetPerWeek: number;
  preferredDays: Weekday[];
  defaultDurationMinutes: number;
}

export interface Commitment {
  id: string;
  title: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  location?: string;
}

export interface TimeBlock {
  id: string;
  title: string;
  kind: TimeBlockKind;
  startAt: string;
  endAt: string;
  completed: boolean;
  projectId?: string;
  sourceId?: string;
  color?: PlannerColor;
  note?: string;
}

export interface PlannerLibraryData {
  projects: Project[];
  milestones: Milestone[];
  tasks: Task[];
  habits: Habit[];
  commitments: Commitment[];
}

export interface PlannerSnapshot extends PlannerLibraryData {
  timeBlocks: TimeBlock[];
}
