import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Goals } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { Save, Trash2, Download, Target } from "lucide-react";

export default function SettingsPage() {
  const [goals, setGoals] = useLocalStorage<Goals>("goals", {
    dailyStudyHours: 4, dailyCodingProblems: 5, weeklyGymDays: 5, dailyActivities: 8,
  });

  const [study, setStudy] = useState(String(goals.dailyStudyHours));
  const [coding, setCoding] = useState(String(goals.dailyCodingProblems));
  const [gym, setGym] = useState(String(goals.weeklyGymDays));
  const [acts, setActs] = useState(String(goals.dailyActivities));

  const saveGoals = () => {
    setGoals({
      dailyStudyHours: parseFloat(study) || 4,
      dailyCodingProblems: parseInt(coding) || 5,
      weeklyGymDays: parseInt(gym) || 5,
      dailyActivities: parseInt(acts) || 8,
    });
    toast.success("Goals saved!");
  };

  const resetAllData = () => {
    if (!confirm("Are you sure? This will delete ALL your data.")) return;
    ["activities", "studySessions", "codingProblems", "gymWorkouts", "goals"].forEach(k => localStorage.removeItem(k));
    toast.success("All data reset");
    window.location.reload();
  };

  const exportData = () => {
    const data = {
      activities: JSON.parse(localStorage.getItem("activities") || "[]"),
      studySessions: JSON.parse(localStorage.getItem("studySessions") || "[]"),
      codingProblems: JSON.parse(localStorage.getItem("codingProblems") || "[]"),
      gymWorkouts: JSON.parse(localStorage.getItem("gymWorkouts") || "[]"),
      goals: JSON.parse(localStorage.getItem("goals") || "{}"),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `prodash-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(url);
    toast.success("Data exported!");
  };

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Settings</h1>

      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title flex items-center gap-2"><Target className="w-4 h-4 text-primary" /> Daily & Weekly Goals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Daily Study Hours</label>
            <Input type="number" value={study} onChange={e => setStudy(e.target.value)} className="bg-secondary/50 border-border" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Daily Coding Problems</label>
            <Input type="number" value={coding} onChange={e => setCoding(e.target.value)} className="bg-secondary/50 border-border" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Weekly Gym Days</label>
            <Input type="number" value={gym} onChange={e => setGym(e.target.value)} className="bg-secondary/50 border-border" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Daily Activities Target</label>
            <Input type="number" value={acts} onChange={e => setActs(e.target.value)} className="bg-secondary/50 border-border" />
          </div>
        </div>
        <Button onClick={saveGoals}><Save className="w-4 h-4 mr-1" /> Save Goals</Button>
      </div>

      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title">Data Management</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={exportData}><Download className="w-4 h-4 mr-1" /> Export Data</Button>
          <Button variant="destructive" onClick={resetAllData}><Trash2 className="w-4 h-4 mr-1" /> Reset All Data</Button>
        </div>
      </div>
    </div>
  );
}
