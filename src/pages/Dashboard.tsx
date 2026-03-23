import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Activity, StudySession, CodingProblem, GymWorkout, Goals } from "@/lib/types";
import { MOTIVATIONAL_QUOTES, CATEGORIES } from "@/lib/types";
import { todayActivities, productivityScore, today, getStreak, generateId } from "@/lib/helpers";
import StatCard from "@/components/StatCard";
import ProgressBar from "@/components/ProgressBar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";
import { BookOpen, Code, Dumbbell, CheckCircle, Flame, Zap, Plus, Square, CheckSquare, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { weeklyStudyData, weeklyCodingData, weeklyGymData, getWeekLabels } from "@/lib/helpers";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function Dashboard() {
  const [activities, setActivities] = useLocalStorage<Activity[]>("activities", []);
  const [sessions] = useLocalStorage<StudySession[]>("studySessions", []);
  const [problems] = useLocalStorage<CodingProblem[]>("codingProblems", []);
  const [workouts] = useLocalStorage<GymWorkout[]>("gymWorkouts", []);
  const [goals] = useLocalStorage<Goals>("goals", {
    dailyStudyHours: 4, dailyCodingProblems: 5, weeklyGymDays: 5, dailyActivities: 8,
  });

  const [quickTitle, setQuickTitle] = useState("");
  const [quickCategory, setQuickCategory] = useState<Activity["category"]>("study");
  const [quickDuration, setQuickDuration] = useState("30");

  const toggleActivity = (id: string) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, completed: !a.completed } : a));
  };

  const deleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
  };

  const quickAdd = () => {
    if (!quickTitle.trim()) { toast.error("Enter a task title"); return; }
    setActivities(prev => [...prev, {
      id: generateId(), title: quickTitle, category: quickCategory,
      duration: parseInt(quickDuration) || 30, priority: "medium",
      completed: false, date: today(), createdAt: new Date().toISOString(),
    }]);
    setQuickTitle("");
    toast.success("Task added!");
  };

  const todayActs = todayActivities(activities);
  const completed = todayActs.filter(a => a.completed).length;
  const score = productivityScore(activities);

  const todayStudyMins = sessions.filter(s => s.date === today()).reduce((s, x) => s + x.duration, 0);
  const todayCoding = problems.filter(p => p.date === today() && p.solved).length;
  const todayGym = workouts.filter(w => w.date === today()).length;

  const streak = useMemo(() => getStreak(activities.filter(a => a.completed).map(a => a.date)), [activities]);
  const quote = useMemo(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)], []);
  const weekStudy = useMemo(() => weeklyStudyData(sessions), [sessions]);
  const weekCoding = useMemo(() => weeklyCodingData(problems), [problems]);
  const weekGym = useMemo(() => weeklyGymData(workouts), [workouts]);

  const weeklyProductivity = useMemo(() => {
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-12 md:pt-0">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground italic mt-1">"{quote}"</p>
        </div>
        <div className="flex items-center gap-2 glass-card px-4 py-2">
          <Flame className="w-4 h-4 text-warning" />
          <span className="text-sm font-mono font-bold">{streak} day streak</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Productivity" value={`${score}%`} subtitle="Today's score" icon={<Zap className="w-4 h-4" />} />
        <StatCard title="Study" value={`${(todayStudyMins / 60).toFixed(1)}h`} subtitle={`Goal: ${goals.dailyStudyHours}h`} icon={<BookOpen className="w-4 h-4" />} />
        <StatCard title="Problems" value={todayCoding} subtitle={`Goal: ${goals.dailyCodingProblems}`} icon={<Code className="w-4 h-4" />} />
        <StatCard title="Gym" value={todayGym > 0 ? "Done ✓" : "Pending"} subtitle="Today" icon={<Dumbbell className="w-4 h-4" />} />
      </div>

      {/* Progress */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5 space-y-4">
          <h2 className="section-title flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Today's Progress</h2>
          <ProgressBar label="Tasks Completed" value={todayActs.length ? (completed / todayActs.length) * 100 : 0} />
          <ProgressBar label="Study Goal" value={(todayStudyMins / 60 / goals.dailyStudyHours) * 100} />
          <ProgressBar label="Coding Goal" value={(todayCoding / goals.dailyCodingProblems) * 100} />
          <div className="text-xs text-muted-foreground">{completed}/{todayActs.length} tasks done today</div>
        </div>

        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Weekly Study Hours</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weekStudy}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 14%, 22%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
              <Bar dataKey="hours" fill="hsl(172, 66%, 50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Productivity Line Graph */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-4">Weekly Productivity Trend</h2>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={weeklyProductivity}>
            <XAxis dataKey="day" tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "hsl(220, 18%, 13%)", border: "1px solid hsl(220, 14%, 22%)", borderRadius: 8, color: "hsl(210, 20%, 92%)" }} />
            <Legend />
            <Line type="monotone" dataKey="study" name="Study (hrs)" stroke="hsl(172, 66%, 50%)" strokeWidth={2} dot={{ fill: "hsl(172, 66%, 50%)", r: 4 }} />
            <Line type="monotone" dataKey="coding" name="Coding" stroke="hsl(265, 60%, 58%)" strokeWidth={2} dot={{ fill: "hsl(265, 60%, 58%)", r: 4 }} />
            <Line type="monotone" dataKey="gym" name="Gym" stroke="hsl(142, 71%, 45%)" strokeWidth={2} dot={{ fill: "hsl(142, 71%, 45%)", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Add & Today's Tasks */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> Today's Tasks</h2>
        
        {/* Quick Add */}
        <div className="flex flex-col sm:flex-row gap-2 p-3 rounded-lg bg-secondary/20 border border-border">
          <Input
            placeholder="Quick add a task..."
            value={quickTitle}
            onChange={e => setQuickTitle(e.target.value)}
            onKeyDown={e => e.key === "Enter" && quickAdd()}
            className="bg-secondary/50 border-border flex-1"
          />
          <Select value={quickCategory} onValueChange={v => setQuickCategory(v as Activity["category"])}>
            <SelectTrigger className="bg-secondary/50 border-border w-full sm:w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input
            type="number"
            placeholder="Min"
            value={quickDuration}
            onChange={e => setQuickDuration(e.target.value)}
            className="bg-secondary/50 border-border w-full sm:w-20"
          />
          <button
            onClick={quickAdd}
            className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        {/* Task List */}
        {todayActs.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No tasks for today yet. Add one above!</p>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground px-2 mb-2">
              <span>{completed}/{todayActs.length} completed</span>
              <span className="font-mono">{todayActs.length > 0 ? Math.round((completed / todayActs.length) * 100) : 0}%</span>
            </div>
            {todayActs.map(act => (
              <div
                key={act.id}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer group ${
                  act.completed
                    ? "bg-success/5 border border-success/20"
                    : "bg-secondary/20 border border-transparent hover:border-primary/20 hover:bg-secondary/30"
                }`}
              >
                <button
                  onClick={() => toggleActivity(act.id)}
                  className="flex-shrink-0 transition-colors"
                >
                  {act.completed ? (
                    <CheckSquare className="w-5 h-5 text-success" />
                  ) : (
                    <Square className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                  )}
                </button>
                <span className={`text-sm flex-1 transition-all ${act.completed ? "line-through text-muted-foreground" : "font-medium"}`}>
                  {act.title}
                </span>
                <span className="text-xs font-mono text-muted-foreground">{act.duration}m</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  act.category === "study" ? "bg-primary/10 text-primary" :
                  act.category === "coding" ? "bg-accent/10 text-accent" :
                  act.category === "gym" ? "bg-success/10 text-success" :
                  "bg-warning/10 text-warning"
                }`}>{act.category}</span>
                <button
                  onClick={() => deleteActivity(act.id)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
