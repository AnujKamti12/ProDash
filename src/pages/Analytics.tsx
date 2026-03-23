import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Activity, StudySession, CodingProblem, GymWorkout } from "@/lib/types";
import { weeklyStudyData, weeklyCodingData, weeklyGymData, productivityScore, getWeekLabels } from "@/lib/helpers";
import StatCard from "@/components/StatCard";
import ProgressBar from "@/components/ProgressBar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { BarChart3, TrendingUp, Target, Activity as ActivityIcon } from "lucide-react";
import { useMemo } from "react";

export default function Analytics() {
  const [activities] = useLocalStorage<Activity[]>("activities", []);
  const [sessions] = useLocalStorage<StudySession[]>("studySessions", []);
  const [problems] = useLocalStorage<CodingProblem[]>("codingProblems", []);
  const [workouts] = useLocalStorage<GymWorkout[]>("gymWorkouts", []);

  const score = productivityScore(activities);
  const totalStudy = (sessions.reduce((s, x) => s + x.duration, 0) / 60).toFixed(1);
  const totalProblems = problems.filter(p => p.solved).length;
  const totalWorkouts = workouts.length;
  const completionRate = activities.length ? Math.round((activities.filter(a => a.completed).length / activities.length) * 100) : 0;

  const weekStudy = useMemo(() => weeklyStudyData(sessions), [sessions]);
  const weekCoding = useMemo(() => weeklyCodingData(problems), [problems]);
  const weekGym = useMemo(() => weeklyGymData(workouts), [workouts]);

  const combinedWeek = useMemo(() => {
    const labels = getWeekLabels();
    return labels.map((day, i) => ({
      day,
      study: weekStudy[i]?.hours || 0,
      coding: weekCoding[i]?.problems || 0,
      gym: weekGym[i]?.workouts || 0,
    }));
  }, [weekStudy, weekCoding, weekGym]);

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Progress Analytics</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Productivity" value={`${score}%`} icon={<Target className="w-4 h-4" />} />
        <StatCard title="Study Hours" value={totalStudy} icon={<BarChart3 className="w-4 h-4" />} />
        <StatCard title="Problems Solved" value={totalProblems} icon={<TrendingUp className="w-4 h-4" />} />
        <StatCard title="Workouts" value={totalWorkouts} icon={<ActivityIcon className="w-4 h-4" />} />
      </div>

      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title">Overall Progress</h2>
        <ProgressBar label="Task Completion Rate" value={completionRate} />
        <ProgressBar label="Today's Productivity" value={score} />
      </div>

      <div className="glass-card p-5">
        <h2 className="section-title mb-4">Weekly Overview</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={combinedWeek}>
            <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
            <Legend />
            <Bar dataKey="study" name="Study (hrs)" fill="hsl(172,66%,50%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="coding" name="Coding" fill="hsl(265,60%,58%)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="gym" name="Gym" fill="hsl(142,71%,45%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Study Trend</h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={weekStudy}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Line type="monotone" dataKey="hours" stroke="hsl(172,66%,50%)" strokeWidth={2} dot={{ fill: "hsl(172,66%,50%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Coding Trend</h2>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={weekCoding}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Line type="monotone" dataKey="problems" stroke="hsl(265,60%,58%)" strokeWidth={2} dot={{ fill: "hsl(265,60%,58%)" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Gym Frequency</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weekGym}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Bar dataKey="workouts" fill="hsl(142,71%,45%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
