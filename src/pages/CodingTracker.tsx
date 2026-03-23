import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { CodingProblem } from "@/lib/types";
import { today, generateId, weeklyCodingData, getStreak } from "@/lib/helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatCard from "@/components/StatCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Plus, Trash2, Code, Flame, Trophy } from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const PLATFORMS = ["LeetCode", "Codeforces", "HackerRank", "GeeksforGeeks", "AtCoder", "Other"];
const TOPICS = ["Arrays", "Strings", "Linked List", "Trees", "Graphs", "DP", "Greedy", "Binary Search", "Stack/Queue", "Sorting", "Math", "Other"];
const DIFF_COLORS = { easy: "hsl(142,71%,45%)", medium: "hsl(38,92%,50%)", hard: "hsl(0,72%,51%)" };

export default function CodingTracker() {
  const [problems, setProblems] = useLocalStorage<CodingProblem[]>("codingProblems", []);
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("LeetCode");
  const [difficulty, setDifficulty] = useState<CodingProblem["difficulty"]>("medium");
  const [topic, setTopic] = useState("Arrays");

  const addProblem = () => {
    if (!title.trim()) { toast.error("Enter problem title"); return; }
    setProblems(prev => [...prev, { id: generateId(), title, platform, difficulty, topic, solved: true, date: today() }]);
    setTitle(""); toast.success("Problem logged");
  };

  const deleteProblem = (id: string) => setProblems(prev => prev.filter(p => p.id !== id));

  const totalSolved = problems.filter(p => p.solved).length;
  const streak = useMemo(() => getStreak(problems.filter(p => p.solved).map(p => p.date)), [problems]);
  const weekData = useMemo(() => weeklyCodingData(problems), [problems]);

  const topicData = useMemo(() => {
    const map: Record<string, number> = {};
    problems.filter(p => p.solved).forEach(p => { map[p.topic] = (map[p.topic] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [problems]);

  const diffData = useMemo(() => {
    const d = { easy: 0, medium: 0, hard: 0 };
    problems.filter(p => p.solved).forEach(p => d[p.difficulty]++);
    return Object.entries(d).map(([name, value]) => ({ name, value }));
  }, [problems]);

  const COLORS = ["hsl(172,66%,50%)", "hsl(265,60%,58%)", "hsl(38,92%,50%)", "hsl(142,71%,45%)", "hsl(0,72%,51%)", "hsl(200,70%,50%)"];

  return (
    <div className="page-container">
      <h1 className="page-title pt-12 md:pt-0">Coding / DSA Tracker</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Solved" value={totalSolved} icon={<Trophy className="w-4 h-4" />} />
        <StatCard title="Streak" value={`${streak} days`} icon={<Flame className="w-4 h-4" />} />
        <StatCard title="Today" value={problems.filter(p => p.date === today() && p.solved).length} icon={<Code className="w-4 h-4" />} />
      </div>

      {/* Add */}
      <div className="glass-card p-5 space-y-3">
        <h2 className="section-title">Log Problem</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input placeholder="Problem title" value={title} onChange={e => setTitle(e.target.value)} className="bg-secondary/50 border-border" />
          <Select value={platform} onValueChange={setPlatform}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>{PLATFORMS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={difficulty} onValueChange={v => setDifficulty(v as CodingProblem["difficulty"])}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="bg-secondary/50 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>{TOPICS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button onClick={addProblem}><Plus className="w-4 h-4 mr-1" /> Log Problem</Button>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">Weekly Problems</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData}>
              <XAxis dataKey="day" tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(215,12%,50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
              <Bar dataKey="problems" fill="hsl(265,60%,58%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-5">
          <h2 className="section-title mb-4">By Topic</h2>
          {topicData.length === 0 ? <p className="text-sm text-muted-foreground">No data yet</p> : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={topicData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`}>
                  {topicData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(220,18%,13%)", border: "1px solid hsl(220,14%,22%)", borderRadius: 8, color: "hsl(210,20%,92%)" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Difficulty breakdown */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-3">Difficulty Breakdown</h2>
        <div className="flex gap-4">
          {diffData.map(d => (
            <div key={d.name} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: DIFF_COLORS[d.name as keyof typeof DIFF_COLORS] }} />
              <span className="text-sm capitalize">{d.name}: <strong>{d.value}</strong></span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent */}
      <div className="glass-card p-5">
        <h2 className="section-title mb-3">Recent Problems</h2>
        <div className="space-y-2">
          {problems.slice(-10).reverse().map(p => (
            <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/20">
              <Code className="w-4 h-4 text-accent" />
              <span className="text-sm flex-1">{p.title}</span>
              <span className="text-xs text-muted-foreground">{p.platform}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                p.difficulty === "easy" ? "bg-success/20 text-success" :
                p.difficulty === "medium" ? "bg-warning/20 text-warning" : "bg-destructive/20 text-destructive"
              }`}>{p.difficulty}</span>
              <span className="text-xs text-muted-foreground">{p.topic}</span>
              <button onClick={() => deleteProblem(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
