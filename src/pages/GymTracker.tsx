import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { GymWorkout, GymExercise } from "@/lib/types";
import { today, generateId, weeklyGymData } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatCard from "@/components/StatCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Plus, Trash2, Dumbbell, Flame, TrendingUp } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const WORKOUT_TYPES = ["Push", "Pull", "Legs", "Upper Body", "Lower Body", "Full Body", "Cardio", "HIIT", "Yoga", "Custom"];

export default function GymTracker() {
  const [workouts, setWorkouts] = useLocalStorage<GymWorkout[]>("gymWorkouts", []);
  const [type, setType] = useState("Push");
  const [bodyWeight, setBodyWeight] = useState("");
  const [exercises, setExercises] = useState<GymExercise[]>([{ name: "", sets: 3, reps: 10, weight: 0 }]);

  const addExercise = () => setExercises(prev => [...prev, { name: "", sets: 3, reps: 10, weight: 0 }]);
  const updateExercise = (i: number, field: keyof GymExercise, value: string | number) => {
    setExercises(prev => prev.map((e, idx) => idx === i ? { ...e, [field]: value } : e));
  };
  const removeExercise = (i: number) => setExercises(prev => prev.filter((_, idx) => idx !== i));

  const logWorkout = () => {
    const validEx = exercises.filter(e => e.name.trim());
    if (!validEx.length) { toast.error("Add at least one exercise"); return; }
    setWorkouts(prev => [...prev, {
      id: generateId(), type, exercises: validEx, date: today(),
      bodyWeight: bodyWeight ? parseFloat(bodyWeight) : undefined,
    }]);
    setExercises([{ name: "", sets: 3, reps: 10, weight: 0 }]);
    setBodyWeight("");
    toast.success("Workout logged!");
  };

  const deleteWorkout = (id: string) => setWorkouts(prev => prev.filter(w => w.id !== id));

  const totalWorkouts = workouts.length;
  const weekData = useMemo(() => weeklyGymData(workouts), [workouts]);
  const weightData = useMemo(() =>
    workouts.filter(w => w.bodyWeight).map(w => ({ date: w.date, weight: w.bodyWeight })).slice(-14),
  [workouts]);

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Gym Tracker</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Workouts" value={totalWorkouts} icon={<Dumbbell className="w-4 h-4" />} />
        <StatCard title="This Week" value={weekData.reduce((s, d) => s + d.workouts, 0)} icon={<Flame className="w-4 h-4" />} />
        <StatCard title="Latest Weight" value={weightData.length ? `${weightData[weightData.length - 1].weight} kg` : "—"} icon={<TrendingUp className="w-4 h-4" />} />
      </div>

      {/* Log workout */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title">Log Workout</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>{WORKOUT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
          <Input type="number" placeholder="Body weight (kg)" value={bodyWeight} onChange={e => setBodyWeight(e.target.value)} className="bg-secondary/50 border-border" />
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Exercises</h3>
          {exercises.map((ex, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 items-center">
              <Input placeholder="Exercise" value={ex.name} onChange={e => updateExercise(i, "name", e.target.value)} className="bg-secondary/50 border-border col-span-2" />
              <Input type="number" placeholder="Sets" value={ex.sets} onChange={e => updateExercise(i, "sets", parseInt(e.target.value) || 0)} className="bg-secondary/50 border-border" />
              <Input type="number" placeholder="Reps" value={ex.reps} onChange={e => updateExercise(i, "reps", parseInt(e.target.value) || 0)} className="bg-secondary/50 border-border" />
              <div className="flex gap-1">
                <Input type="number" placeholder="kg" value={ex.weight} onChange={e => updateExercise(i, "weight", parseFloat(e.target.value) || 0)} className="bg-secondary/50 border-border" />
                {exercises.length > 1 && <button onClick={() => removeExercise(i)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>}
              </div>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={addExercise}><Plus className="w-3 h-3 mr-1" /> Add Exercise</Button>
        </div>
        <Button onClick={logWorkout}><Dumbbell className="w-4 h-4 mr-1" /> Log Workout</Button>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Weekly Workouts</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
              <Bar dataKey="workouts" fill="hsl(142,71%,45%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Body Weight Trend</h2>
          {weightData.length < 2 ? <p className="text-sm text-muted-foreground">Log more workouts with body weight to see trend</p> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weightData}>
                <XAxis dataKey="date" tick={{ fill: "hsl(215,12%,50%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={["dataMin - 2", "dataMax + 2"]} tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
                <Line type="monotone" dataKey="weight" stroke="hsl(172,66%,50%)" strokeWidth={2} dot={{ fill: "hsl(172,66%,50%)" }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* History */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-3">Workout History</h2>
        <div className="space-y-2">
          {workouts.slice(-10).reverse().map(w => (
            <div key={w.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20">
              <Dumbbell className="w-4 h-4 text-success" />
              <span className="text-sm font-medium flex-1">{w.type}</span>
              <span className="text-xs text-muted-foreground">{w.exercises.length} exercises</span>
              <span className="text-xs font-mono text-muted-foreground">{w.date}</span>
              {w.bodyWeight && <span className="text-xs text-primary">{w.bodyWeight}kg</span>}
              <button onClick={() => deleteWorkout(w.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
