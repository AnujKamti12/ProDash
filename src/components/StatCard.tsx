import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
  glowColor?: string;
}

export default function StatCard({ title, value, subtitle, icon, className }: StatCardProps) {
  return (
    <div className={cn("glass-card-hover p-4 flex flex-col gap-1 animate-slide-up", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">{title}</span>
        {icon && <span className="text-primary">{icon}</span>}
      </div>
      <span className="text-2xl font-bold font-display">{value}</span>
      {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
    </div>
  );
}
