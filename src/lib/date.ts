import type { Weekday } from "../types/planner";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const weekdayIndexByNativeDay = [6, 0, 1, 2, 3, 4, 5] as const;
const shortMonthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit"
});

export const WEEKDAY_SHORT_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const WEEKDAY_FULL_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

function atStartOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function parseClockTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return { hours, minutes };
}

function toUtcDayValue(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getStartOfWeek(date: Date) {
  const start = atStartOfDay(date);
  const weekdayOffset = weekdayIndexByNativeDay[start.getDay()];
  start.setDate(start.getDate() - weekdayOffset);
  return start;
}

export function addWeeks(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount * 7);
  return next;
}

export function getDaysOfWeek(weekStart: Date) {
  return Array.from({ length: 7 }, (_, dayIndex) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + dayIndex);
    return day;
  });
}

export function isSameCalendarDay(left: Date, right: Date) {
  return differenceInCalendarDays(left, right) === 0;
}

export function differenceInCalendarDays(left: Date, right: Date) {
  return Math.round((toUtcDayValue(left) - toUtcDayValue(right)) / MS_PER_DAY);
}

export function formatWeekRange(weekStart: Date) {
  const end = new Date(weekStart);
  end.setDate(weekStart.getDate() + 6);

  const startMonth = shortMonthFormatter.format(weekStart);
  const endMonth = shortMonthFormatter.format(end);
  const year = end.getFullYear();

  if (weekStart.getMonth() === end.getMonth()) {
    return `${startMonth} ${weekStart.getDate()} - ${end.getDate()}, ${year}`;
  }

  return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${end.getDate()}, ${year}`;
}

export function combineWeekdayAndTime(weekStart: Date, weekday: Weekday, time: string) {
  const next = new Date(weekStart);
  const { hours, minutes } = parseClockTime(time);
  next.setDate(weekStart.getDate() + weekday);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

export function formatHourLabel(hour24: number) {
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const normalizedHour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${normalizedHour} ${suffix}`;
}

export function formatClockTime(time: string) {
  const date = combineWeekdayAndTime(new Date(2026, 0, 5), 0, time);
  return timeFormatter.format(date);
}

export function formatClockRange(startTime: string, endTime: string) {
  return `${formatClockTime(startTime)} - ${formatClockTime(endTime)}`;
}

export function formatTimeRange(startAt: string, endAt: string) {
  return `${timeFormatter.format(new Date(startAt))} - ${timeFormatter.format(new Date(endAt))}`;
}

export function formatDateInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getEndOfWeek(weekStart: Date) {
  const end = new Date(weekStart);
  end.setDate(weekStart.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function combineDateAndTime(dateInput: string, time: string) {
  const [year, month, day] = dateInput.split("-").map(Number);
  const { hours, minutes } = parseClockTime(time);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export function getWeekStorageKey(weekStart: Date) {
  return formatDateInput(weekStart);
}
