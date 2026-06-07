import {
  combineDateAndTime,
  differenceInCalendarDays,
  formatDateInput,
  getEndOfWeek,
  getStartOfWeek
} from "./date";
import type { TimeBlock, TimeBlockKind } from "../types/planner";

export interface TimeBlockFormValues {
  title: string;
  kind: TimeBlockKind;
  date: string;
  startTime: string;
  endTime: string;
  note: string;
}

export interface TimeBlockFormErrors {
  title?: string;
  date?: string;
  timeRange?: string;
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

function isDateWithinWeek(dateInput: string, weekStart: Date) {
  const blockDate = combineDateAndTime(dateInput, "00:00");
  const start = getStartOfWeek(weekStart);
  const end = getEndOfWeek(weekStart);
  return blockDate >= start && blockDate <= end;
}

export function createDefaultTimeBlockValues(weekStart: Date) {
  const today = new Date();
  const fallbackDate = differenceInCalendarDays(today, weekStart) >= 0 && differenceInCalendarDays(today, weekStart) <= 6
    ? today
    : weekStart;

  return {
    title: "",
    kind: "focus",
    date: formatDateInput(fallbackDate),
    startTime: "09:00",
    endTime: "10:00",
    note: ""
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
    note: timeBlock.note ?? ""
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
  existingTimeBlock?: TimeBlock
): TimeBlock {
  const startAt = combineDateAndTime(values.date, values.startTime).toISOString();
  const endAt = combineDateAndTime(values.date, values.endTime).toISOString();
  const kindChanged = existingTimeBlock ? existingTimeBlock.kind !== values.kind : false;

  return {
    id: existingTimeBlock?.id ?? generateTimeBlockId(),
    title: values.title.trim(),
    kind: values.kind,
    startAt,
    endAt,
    completed: existingTimeBlock?.completed ?? false,
    projectId: kindChanged ? undefined : existingTimeBlock?.projectId,
    sourceId: kindChanged ? undefined : existingTimeBlock?.sourceId,
    color: kindChanged ? undefined : existingTimeBlock?.color,
    note: values.note.trim() ? values.note.trim() : undefined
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
