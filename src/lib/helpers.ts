import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday, parseISO, subDays } from "date-fns";
import type { Activity, StudySession, CodingProblem, GymWorkout } from "./types";

export const today = () => format(new Date(), "yyyy-MM-dd");

export const generateId = () => crypto.randomUUID();

export function getWeekDays(): string[] {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map(d => format(d, "yyyy-MM-dd"));
}

export function getWeekLabels(): string[] {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map(d => format(d, "EEE"));
}

export function getStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const sorted = [...new Set(dates)].sort().reverse();
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = format(subDays(new Date(), i), "yyyy-MM-dd");
    if (sorted.includes(d)) streak++;
    else if (i > 0) break; // allow today to be missing
    else continue;
  }
  return streak;
}

export function todayActivities(activities: Activity[]) {
  return activities.filter(a => a.date === today());
}

export function weeklyStudyData(sessions: StudySession[]) {
  const days = getWeekDays();
  const labels = getWeekLabels();
  return labels.map((label, i) => ({
    day: label,
    hours: +(sessions.filter(s => s.date === days[i]).reduce((sum, s) => sum + s.duration, 0) / 60).toFixed(1),
  }));
}

export function weeklyCodingData(problems: CodingProblem[]) {
  const days = getWeekDays();
  const labels = getWeekLabels();
  return labels.map((label, i) => ({
    day: label,
    problems: problems.filter(p => p.date === days[i] && p.solved).length,
  }));
}

export function weeklyGymData(workouts: GymWorkout[]) {
  const days = getWeekDays();
  const labels = getWeekLabels();
  return labels.map((label, i) => ({
    day: label,
    workouts: workouts.filter(w => w.date === days[i]).length,
  }));
}

export function productivityScore(activities: Activity[]): number {
  const todayActs = todayActivities(activities);
  if (!todayActs.length) return 0;
  const completed = todayActs.filter(a => a.completed).length;
  return Math.round((completed / todayActs.length) * 100);
}
