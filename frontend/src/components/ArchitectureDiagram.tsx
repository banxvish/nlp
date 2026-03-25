import { ArrowRight } from "lucide-react";

const stages = [
  { label: "NL Input", color: "text-foreground", border: "border-border/60", bg: "bg-background/80", desc: "Natural Language" },
  { label: "Intent Engine", color: "text-intent", border: "border-intent/40", bg: "bg-intent/5", desc: "Classification" },
  { label: "NER Model", color: "text-entity", border: "border-entity/40", bg: "bg-entity/5", desc: "Extraction" },
  { label: "Tree IR", color: "text-pipeline", border: "border-pipeline/40", bg: "bg-pipeline/5", desc: "Intermediate AST" },
  { label: "Runtime", color: "text-execution", border: "border-execution/40", bg: "bg-execution/5", desc: "Action execution" },
];

export default function ArchitectureDiagram() {
  return (
    <div className="relative flex items-center justify-center gap-2 overflow-x-auto py-8 [&::-webkit-scrollbar]:hidden">
      {stages.map((stage, i) => (
        <div key={stage.label} className="flex items-center gap-2 group">
          <div className={`relative flex flex-col items-center justify-center min-w-[120px] rounded-xl border ${stage.border} ${stage.bg} px-4 py-3 text-center backdrop-blur-md transition-all duration-500 hover:scale-[1.15] hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] cursor-default`}>
             {/* Glow effect on hover */}
            <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-lg ${stage.bg === 'bg-background/80' ? 'bg-white/5' : stage.bg}`} />
            
            <span className={`relative z-10 font-mono text-[13px] font-bold tracking-tight ${stage.color}`}>{stage.label}</span>
            <span className="relative z-10 text-[9px] text-muted-foreground uppercase tracking-widest mt-1 font-semibold opacity-70 group-hover:opacity-100 transition-opacity">{stage.desc}</span>
          </div>
          {i < stages.length - 1 && (
            <div className="relative flex items-center justify-center">
              <ArrowRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0 z-10" />
              <div className="absolute inset-0 w-2 h-2 m-auto rounded-full bg-primary/50 blur-sm animate-ping duration-1000" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
