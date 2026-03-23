import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Activity } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { today, generateId } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Check, GripVertical, Edit2 } from "lucide-react";
import { useState, useCallback } from "react";
import { toast } from "sonner";

const TIME_SLOTS = Array.from({ length: 18 }, (_, i) => {
  const h = i + 5;
  return `${h.toString().padStart(2, "0")}:00`;
});

export default function Planner() {
  const [activities, setActivities] = useLocalStorage<Activity[]>("activities", []);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Activity["category"]>("study");
  const [duration, setDuration] = useState("60");
  const [priority, setPriority] = useState<Activity["priority"]>("medium");
  const [time, setTime] = useState("08:00");
  const [notes, setNotes] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const todayItems = activities.filter(a => a.date === today()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const addActivity = useCallback(() => {
    if (!title.trim()) { toast.error("Please enter a title"); return; }
    if (editId) {
      setActivities(prev => prev.map(a => a.id === editId ? { ...a, title, category, duration: parseInt(duration), priority, notes } : a));
      setEditId(null);
      toast.success("Activity updated");
    } else {
      const newAct: Activity = {
        id: generateId(), title, category, duration: parseInt(duration), priority,
        notes, completed: false, date: today(), createdAt: `${today()}T${time}`,
      };
      setActivities(prev => [...prev, newAct]);
      toast.success("Activity added");
    }
    setTitle(""); setNotes("");
  }, [title, category, duration, priority, time, notes, editId, setActivities]);

  const deleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    toast.success("Deleted");
  };

  const toggleComplete = (id: string) => {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, completed: !a.completed } : a));
  };

  const startEdit = (act: Activity) => {
    setTitle(act.title); setCategory(act.category); setDuration(String(act.duration));
    setPriority(act.priority); setNotes(act.notes || ""); setEditId(act.id);
  };

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Daily Planner</h1>

      {/* Add form */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="section-title">{editId ? "Edit Activity" : "Add Activity"}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Input placeholder="Activity title" value={title} onChange={e => setTitle(e.target.value)} className="bg-secondary/50 border-border" />
          <Select value={category} onValueChange={v => setCategory(v as Activity["category"])}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORIES).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Input type="number" placeholder="Min" value={duration} onChange={e => setDuration(e.target.value)} className="bg-secondary/50 border-border w-24" />
            <Select value={priority} onValueChange={v => setPriority(v as Activity["priority"])}>
              <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} className="bg-secondary/50 border-border md:col-span-2" />
        </div>
        <Button onClick={addActivity} className="gap-2">
          {editId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {editId ? "Update" : "Add Activity"}
        </Button>
      </div>

      {/* Timeline */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-4">Today's Timeline</h2>
        {todayItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activities planned for today.</p>
        ) : (
          <div className="space-y-2">
            {todayItems.map(act => (
              <div key={act.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20 hover:bg-secondary/40 transition-colors group">
                <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="text-xs font-mono text-muted-foreground w-12">
                  {act.createdAt.split("T")[1]?.slice(0, 5) || ""}
                </span>
                <div className={`w-2 h-2 rounded-full ${act.completed ? "bg-success" : "bg-warning"}`} />
                <span className={`flex-1 text-sm ${act.completed ? "line-through text-muted-foreground" : ""}`}>{act.title}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{act.category}</span>
                <span className="text-xs font-mono text-muted-foreground">{act.duration}m</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${
                  act.priority === "high" ? "bg-destructive/20 text-destructive" :
                  act.priority === "medium" ? "bg-warning/20 text-warning" : "bg-muted text-muted-foreground"
                }`}>{act.priority}</span>
                <button onClick={() => toggleComplete(act.id)} className="text-muted-foreground hover:text-success transition-colors"><Check className="w-4 h-4" /></button>
                <button onClick={() => startEdit(act)} className="text-muted-foreground hover:text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => deleteActivity(act.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
