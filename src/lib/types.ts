export interface Activity {
  id: string;
  title: string;
  category: "study" | "coding" | "gym" | "project" | "reading" | "custom";
  duration: number; // minutes
  priority: "low" | "medium" | "high";
  deadline?: string;
  notes?: string;
  completed: boolean;
  date: string; // ISO date
  createdAt: string;
}

export interface StudySession {
  id: string;
  subject: string;
  topic: string;
  duration: number; // minutes
  date: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  platform: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  solved: boolean;
  date: string;
}

export interface GymWorkout {
  id: string;
  type: string;
  exercises: GymExercise[];
  date: string;
  bodyWeight?: number;
}

export interface GymExercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
}

export interface PlannerItem {
  id: string;
  time: string;
  title: string;
  category: Activity["category"];
  date: string;
  order: number;
}

export interface Goals {
  dailyStudyHours: number;
  dailyCodingProblems: number;
  weeklyGymDays: number;
  dailyActivities: number;
}

export const CATEGORIES = {
  study: { label: "Study", color: "hsl(var(--primary))" },
  coding: { label: "Coding / DSA", color: "hsl(var(--accent))" },
  gym: { label: "Gym", color: "hsl(var(--success))" },
  project: { label: "Projects", color: "hsl(var(--warning))" },
  reading: { label: "Reading", color: "hsl(172, 66%, 70%)" },
  custom: { label: "Custom", color: "hsl(var(--muted-foreground))" },
} as const;

export const MOTIVATIONAL_QUOTES = [
  "The only way to do great work is to love what you do.",
  "Success is the sum of small efforts, repeated day in and day out.",
  "Don't watch the clock; do what it does. Keep going.",
  "The future depends on what you do today.",
  "It always seems impossible until it's done.",
  "Discipline is the bridge between goals and accomplishment.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never come from comfort zones.",
  "Dream it. Wish it. Do it.",
  "Stay focused and never give up.",
];
