import { cn } from "@/lib/utils";

interface PipelineStageProps {
  label: string;
  color: "intent" | "entity" | "execution" | "pipeline";
  active: boolean;
  children: React.ReactNode;
  delay?: number;
}

const colorMap = {
  intent: "border-intent text-intent",
  entity: "border-entity text-entity",
  execution: "border-execution text-execution",
  pipeline: "border-pipeline text-pipeline",
};

const bgMap = {
  intent: "bg-intent/10",
  entity: "bg-entity/10",
  execution: "bg-execution/10",
  pipeline: "bg-pipeline/10",
};

export default function PipelineStage({ label, color, active, children, delay = 0 }: PipelineStageProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 transition-all duration-500",
        active ? colorMap[color] : "border-border text-muted-foreground opacity-40",
        active && bgMap[color],
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="mb-2 flex items-center gap-2">
        <div
          className={cn(
            "h-2 w-2 rounded-full",
            active ? `bg-${color} animate-pulse-glow` : "bg-muted-foreground"
          )}
          style={{ backgroundColor: active ? `hsl(var(--${color}))` : undefined }}
        />
        <span className="font-mono text-xs font-semibold uppercase tracking-widest">{label}</span>
      </div>
      <div className="font-mono text-sm">{children}</div>
    </div>
  );
}
