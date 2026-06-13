import {
  combineDateAndTime,
  combineWeekdayAndTime,
  differenceInCalendarDays,
  formatDateInput,
  getEndOfWeek,
  getStartOfWeek
} from "./date";
import type { Commitment, Habit, Task, TimeBlock, TimeBlockKind } from "../types/planner";

export interface TimeBlockFormValues {
  title: string;
  kind: TimeBlockKind;
  date: string;
  startTime: string;
  endTime: string;
  note: string;
  completed: boolean;
}

export interface TimeBlockFormErrors {
  title?: string;
  date?: string;
  timeRange?: string;
}

export interface TimeBlockCreateMetadata {
  originalKind: TimeBlockKind;
  sourceId?: string;
  projectId?: string;
}

export interface TimeBlockCreatePreset {
  values: TimeBlockFormValues;
  metadata: TimeBlockCreateMetadata | null;
}

export const TIME_BLOCK_KIND_OPTIONS: Array<{ value: TimeBlockKind; label: string }> = [
  { value: "task", label: "Task" },
  { value: "habit", label: "Habit" },
  { value: "commitment", label: "Commitment" },
  { value: "focus", label: "Focus" },
  { value: "break", label: "Break" },
  { value: "custom", label: "Custom" }
];

function generateTimeBlockId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `time-block-${crypto.randomUUID()}`;
  }

  return `time-block-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function formatTimeInput(date: Date) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function addMinutesToDate(date: Date, minutes: number) {
  const next = new Date(date);
  next.setMinutes(next.getMinutes() + minutes);
  return next;
}

function getDefaultSchedulingDate(weekStart: Date) {
  const today = new Date();

  return differenceInCalendarDays(today, weekStart) >= 0 && differenceInCalendarDays(today, weekStart) <= 6
    ? today
    : weekStart;
}

function isDateWithinWeek(dateInput: string, weekStart: Date) {
  const blockDate = combineDateAndTime(dateInput, "00:00");
  const start = getStartOfWeek(weekStart);
  const end = getEndOfWeek(weekStart);
  return blockDate >= start && blockDate <= end;
}

export function createDefaultTimeBlockValues(weekStart: Date) {
  const fallbackDate = getDefaultSchedulingDate(weekStart);

  return {
    title: "",
    kind: "focus",
    date: formatDateInput(fallbackDate),
    startTime: "09:00",
    endTime: "10:00",
    note: "",
    completed: false
  } satisfies TimeBlockFormValues;
}

export function createTimeBlockValuesFromBlock(timeBlock: TimeBlock): TimeBlockFormValues {
  const start = new Date(timeBlock.startAt);
  const end = new Date(timeBlock.endAt);

  return {
    title: timeBlock.title,
    kind: timeBlock.kind,
    date: formatDateInput(start),
    startTime: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
    endTime: `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`,
    note: timeBlock.note ?? "",
    completed: timeBlock.completed
  };
}

export function validateTimeBlockValues(values: TimeBlockFormValues, weekStart: Date): TimeBlockFormErrors {
  const errors: TimeBlockFormErrors = {};

  if (!values.title.trim()) {
    errors.title = "Title is required.";
  }

  if (!values.date) {
    errors.date = "Date is required.";
  } else if (!isDateWithinWeek(values.date, weekStart)) {
    errors.date = "Date must stay within the visible week.";
  }

  if (!values.startTime || !values.endTime) {
    errors.timeRange = "Start and end time are required.";
  } else {
    const start = combineDateAndTime(values.date, values.startTime);
    const end = combineDateAndTime(values.date, values.endTime);

    if (start >= end) {
      errors.timeRange = "Start time must be before end time.";
    }
  }

  return errors;
}

export function buildTimeBlockFromValues(
  values: TimeBlockFormValues,
  existingTimeBlock?: TimeBlock,
  createMetadata?: TimeBlockCreateMetadata | null
): TimeBlock {
  const startAt = combineDateAndTime(values.date, values.startTime).toISOString();
  const endAt = combineDateAndTime(values.date, values.endTime).toISOString();
  const kindChanged = existingTimeBlock ? existingTimeBlock.kind !== values.kind : false;
  const createKindChanged = createMetadata ? createMetadata.originalKind !== values.kind : false;

  return {
    id: existingTimeBlock?.id ?? generateTimeBlockId(),
    title: values.title.trim(),
    kind: values.kind,
    startAt,
    endAt,
    completed: values.completed,
    projectId: existingTimeBlock
      ? kindChanged
        ? undefined
        : existingTimeBlock?.projectId
      : createKindChanged
        ? undefined
        : createMetadata?.projectId,
    sourceId: existingTimeBlock
      ? kindChanged
        ? undefined
        : existingTimeBlock?.sourceId
      : createKindChanged
        ? undefined
        : createMetadata?.sourceId,
    color: kindChanged ? undefined : existingTimeBlock?.color,
    note: values.note.trim() ? values.note.trim() : undefined
  };
}

export function createTaskSchedulePreset(task: Task, weekStart: Date): TimeBlockCreatePreset {
  const defaultDate = getDefaultSchedulingDate(weekStart);
  const start = new Date(defaultDate);
  start.setHours(9, 0, 0, 0);

  const durationMinutes = task.estimatedMinutes > 0 ? task.estimatedMinutes : 60;
  const end = addMinutesToDate(start, durationMinutes);

  return {
    values: {
      title: task.title,
      kind: "task",
      date: formatDateInput(defaultDate),
      startTime: formatTimeInput(start),
      endTime: formatTimeInput(end),
      note: task.note ?? "",
      completed: false
    },
    metadata: {
      originalKind: "task",
      sourceId: task.id,
      projectId: task.projectId
    }
  };
}

export function createHabitSchedulePreset(habit: Habit, weekStart: Date): TimeBlockCreatePreset {
  const defaultDate = getDefaultSchedulingDate(weekStart);
  const start = new Date(defaultDate);
  start.setHours(9, 0, 0, 0);

  const durationMinutes = habit.defaultDurationMinutes > 0 ? habit.defaultDurationMinutes : 30;
  const end = addMinutesToDate(start, durationMinutes);

  return {
    values: {
      title: habit.name,
      kind: "habit",
      date: formatDateInput(defaultDate),
      startTime: formatTimeInput(start),
      endTime: formatTimeInput(end),
      note: "",
      completed: false
    },
    metadata: {
      originalKind: "habit",
      sourceId: habit.id
    }
  };
}

export function createCommitmentSchedulePreset(
  commitment: Commitment,
  weekStart: Date
): TimeBlockCreatePreset {
  const matchingDate = combineWeekdayAndTime(weekStart, commitment.weekday, commitment.startTime);

  return {
    values: {
      title: commitment.title,
      kind: "commitment",
      date: formatDateInput(matchingDate),
      startTime: commitment.startTime,
      endTime: commitment.endTime,
      note: commitment.location ?? "",
      completed: false
    },
    metadata: {
      originalKind: "commitment",
      sourceId: commitment.id
    }
  };
}

export function sortTimeBlocks(timeBlocks: TimeBlock[]) {
  return [...timeBlocks].sort((left, right) => {
    const startDelta = new Date(left.startAt).getTime() - new Date(right.startAt).getTime();

    if (startDelta !== 0) {
      return startDelta;
    }

    return new Date(left.endAt).getTime() - new Date(right.endAt).getTime();
  });
}

export function findOverlappingTimeBlocks(
  candidate: TimeBlock,
  timeBlocks: TimeBlock[],
  excludedId?: string
) {
  const candidateStart = new Date(candidate.startAt).getTime();
  const candidateEnd = new Date(candidate.endAt).getTime();

  return timeBlocks.filter((timeBlock) => {
    if (timeBlock.id === excludedId) {
      return false;
    }

    const blockStart = new Date(timeBlock.startAt).getTime();
    const blockEnd = new Date(timeBlock.endAt).getTime();
    return candidateStart < blockEnd && candidateEnd > blockStart;
  });
}
