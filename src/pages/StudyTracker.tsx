import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { StudySession } from "@/lib/types";
import { today, generateId, weeklyStudyData, getStreak } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatCard from "@/components/StatCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Plus, Trash2, BookOpen, Clock, Flame } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const COLORS = ["hsl(172,66%,50%)", "hsl(265,60%,58%)", "hsl(38,92%,50%)", "hsl(142,71%,45%)", "hsl(0,72%,51%)"];

export default function StudyTracker() {
  const [sessions, setSessions] = useLocalStorage<StudySession[]>("studySessions", []);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("60");

  const addSession = () => {
    if (!subject.trim()) { toast.error("Enter a subject"); return; }
    setSessions(prev => [...prev, { id: generateId(), subject, topic, duration: parseInt(duration), date: today() }]);
    setSubject(""); setTopic(""); setDuration("60");
    toast.success("Session logged");
  };

  const deleteSession = (id: string) => setSessions(prev => prev.filter(s => s.id !== id));

  const totalHours = (sessions.reduce((s, x) => s + x.duration, 0) / 60).toFixed(1);
  const streak = useMemo(() => getStreak(sessions.map(s => s.date)), [sessions]);
  const weekData = useMemo(() => weeklyStudyData(sessions), [sessions]);

  const subjectData = useMemo(() => {
    const map: Record<string, number> = {};
    sessions.forEach(s => { map[s.subject] = (map[s.subject] || 0) + s.duration; });
    return Object.entries(map).map(([name, value]) => ({ name, value: +(value / 60).toFixed(1) }));
  }, [sessions]);

  const recentSessions = sessions.filter(s => s.date === today());

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Study Tracker</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Hours" value={totalHours} icon={<Clock className="w-4 h-4" />} />
        <StatCard title="Sessions" value={sessions.length} icon={<BookOpen className="w-4 h-4" />} />
        <StatCard title="Streak" value={`${streak} days`} icon={<Flame className="w-4 h-4" />} />
      </div>

      {/* Add */}
      <div className="glass-card p-5 space-y-3">
        <h2 className="section-title">Log Study Session</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input placeholder="Subject" value={subject} onChange={e => setSubject(e.target.value)} className="bg-secondary/50 border-border" />
          <Input placeholder="Topic" value={topic} onChange={e => setTopic(e.target.value)} className="bg-secondary/50 border-border" />
          <Input type="number" placeholder="Minutes" value={duration} onChange={e => setDuration(e.target.value)} className="bg-secondary/50 border-border" />
          <Button onClick={addSession}><Plus className="w-4 h-4 mr-1" /> Log</Button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Weekly Study</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
              <Bar dataKey="hours" fill="hsl(172,66%,50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Subject Breakdown</h2>
          {subjectData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={subjectData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}h`}>
                  {subjectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-3">Today's Sessions</h2>
        {recentSessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No sessions today.</p>
        ) : (
          <div className="space-y-2">
            {recentSessions.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/20">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-sm flex-1 font-medium">{s.subject}</span>
                <span className="text-xs text-muted-foreground">{s.topic}</span>
                <span className="text-xs font-mono text-primary">{s.duration}m</span>
                <button onClick={() => deleteSession(s.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
