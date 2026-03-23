import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  className?: string;
}

export default function ProgressBar({ value, label, className }: ProgressBarProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono text-primary">{Math.min(100, Math.round(value))}%</span>
        </div>
      )}
      <div className="progress-bar h-2">
        <div className="progress-bar-fill h-full" style={{ width: `${Math.min(100, value)}%` }} />
      </div>
    </div>
  );
}
