import { useState, useRef, useEffect } from "react";
import { compile, type CompilerResult, EXAMPLE_QUERIES } from "@/lib/compiler";
import CompilerInput from "@/components/CompilerInput";
import CompilerOutput from "@/components/CompilerOutput";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import LiveDatabase from "@/components/LiveDatabase";
import { Terminal, Database, Brain, Cpu, Eraser, Code2, Sun, Moon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Index() {
  const [results, setResults] = useState<CompilerResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLight, setIsLight] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Futuristic Telemetry Data
  const [telemetry, setTelemetry] = useState({ cpu: 12, ping: 14, activeNodes: 4 });
  useEffect(() => {
    const int = setInterval(() => {
        setTelemetry({
            cpu: Math.floor(Math.random() * 20) + 10,
            ping: Math.floor(Math.random() * 5) + 12,
            activeNodes: Math.random() > 0.8 ? 5 : 4
        });
    }, 2000);
    return () => clearInterval(int);
  }, []);

  // Native Synthesized UI Audio
  const playTechSound = (type: 'process' | 'success') => {
      try {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (!AudioContext) return;
          const ctx = new AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          if (type === 'process') {
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(150, ctx.currentTime);
              osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
              gain.gain.setValueAtTime(0.05, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
              osc.start();
              osc.stop(ctx.currentTime + 0.1);
          } else {
              osc.type = 'sine';
              osc.frequency.setValueAtTime(800, ctx.currentTime);
              osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
              gain.gain.setValueAtTime(0.1, ctx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
              osc.start();
              osc.stop(ctx.currentTime + 0.3);
          }
      } catch (e) {}
  };

  const toggleTheme = () => {
      setIsLight(!isLight);
      document.body.classList.toggle('light');
  };

  const handleSubmit = async (input: string) => {
    setIsProcessing(true);
    playTechSound('process');
    try {
      const result = await compile(input);
      // Append strictly to bottom of chat
      setResults((prev) => [...prev, result]);
      setRefreshTrigger((v) => v + 1);
      playTechSound('success');
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Scroll to bottom when results alter
  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [results, isProcessing]);

  return (
    <div className={`flex h-screen w-full bg-background text-foreground overflow-hidden font-sans ${isLight ? 'light' : ''}`}>
      
      {/* 1. Left Sidebar: Compiler Terminal & Input */}
      <div className="flex flex-col w-full md:w-[450px] lg:w-[500px] border-r border-border bg-card/20 backdrop-blur-xl shrink-0 h-full relative z-20 shadow-2xl shadow-black/50">
        
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50 bg-background/50 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-pipeline/20 border border-primary/20 shadow-[0_0_15px_hsl(var(--primary)/0.2)]">
                <Terminal className="h-5 w-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <h1 className="font-mono text-lg font-bold tracking-tight">
                  NL<span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-pipeline">Compiler</span>
                </h1>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Workspace</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={toggleTheme} title="Toggle Theme" className="hover:bg-primary/10 hover:text-primary transition-colors">
                    {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </Button>
                {results.length > 0 && (
                  <Button variant="ghost" size="icon" onClick={() => setResults([])} title="Clear Terminal Logs" className="hover:bg-destructive/10 hover:text-destructive transition-colors">
                      <Eraser className="h-4 w-4" />
                  </Button>
                )}
            </div>
        </div>

        {/* Scrollable Output Terminal Log */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-6 custom-scrollbar scroll-smooth">
            {results.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                    <Code2 className="h-12 w-12 text-muted-foreground/30" />
                    <p className="text-sm font-mono text-muted-foreground max-w-[250px]">
                        The terminal is empty. Enter a natural language query below to generate AST and Actions.
                    </p>
                </div>
            ) : (
                results.map((result, i) => (
                    <div key={i} className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                       <CompilerOutput result={result} />
                    </div>
                ))
            )}
            {isProcessing && (
                <div className="flex items-center gap-3 opacity-70 animate-pulse mt-4">
                     <span className="flex h-2 w-2 rounded-full bg-primary" />
                     <span className="text-xs font-mono text-primary">Compiling execution graph...</span>
                </div>
            )}
        </div>

        {/* Sticky Input Footer */}
        <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-xl">
             <CompilerInput onSubmit={handleSubmit} isProcessing={isProcessing} />
             
             {/* Pills underneath input */}
             <div className="mt-3 flex gap-2 overflow-x-auto pb-1 hide-scrollbar [&::-webkit-scrollbar]:hidden">
                {EXAMPLE_QUERIES.map((query) => (
                   <Badge 
                      key={query} 
                      variant="outline" 
                      className="cursor-pointer shrink-0 border-border/40 bg-secondary/50 hover:bg-primary/20 hover:border-primary/50 hover:text-primary transition-all px-3 py-1.5 font-sans text-xs font-medium" 
                      onClick={() => !isProcessing && handleSubmit(query)}
                   >
                      {query}
                   </Badge>
                ))}
            </div>
        </div>

      </div>

      {/* 2. Main Right Section: Visualizations */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative overflow-y-auto overflow-x-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden">
        
        {/* Dynamic Background Splats & Holographic Grid */}
        <div className="absolute top-0 w-full h-[600px] pointer-events-none -z-10 overflow-hidden">
            <div className="absolute inset-0 bg-holo-grid opacity-20 [mask-image:linear-gradient(to_bottom,white,transparent)] mix-blend-screen" />
            <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] mix-blend-screen" />
            <div className="absolute top-20 left-10 w-[400px] h-[400px] rounded-full bg-pipeline/5 blur-[100px] mix-blend-screen" />
        </div>

        <div className="flex-1 max-w-5xl w-full mx-auto p-8 lg:p-12 space-y-10 pb-20">
            
            {/* Top Dashboard Hero Row */}
            <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center justify-between">
                <div className="space-y-3">
                    <h2 className="text-3xl lg:text-5xl font-extrabold tracking-tight">
                        Pipeline <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-entity animate-gradient-x bg-[length:200%_auto]">Engine</span>
                    </h2>
                    <p className="text-muted-foreground max-w-md leading-relaxed text-sm">
                        Witness natural parsing transforming speech into structured intermediate representations before final runtime execution.
                    </p>
                </div>
                
                {/* Stats row inside header side */}
                <div className="flex gap-4 self-stretch xl:self-auto min-w-max">
                    {[
                      { icon: Brain, label: "CPU Sync", value: `${telemetry.cpu}%`, color: "text-intent", bg: "bg-intent/5", border: "border-intent/20" },
                      { icon: Database, label: "Latency", value: `${telemetry.ping}ms`, color: "text-entity", bg: "bg-entity/5", border: "border-entity/20" },
                      { icon: Cpu, label: "Live Nodes", value: telemetry.activeNodes, color: "text-execution", bg: "bg-execution/5", border: "border-execution/20" },
                    ].map(({ icon: Icon, label, value, color, bg, border }) => (
                      <div key={label} className={`rounded-xl border ${border} ${bg} p-4 flex flex-col justify-center min-w-[100px] backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]`}>
                        <div className="flex items-center justify-between mb-2">
                            <Icon className={`h-4 w-4 ${color}`} />
                        </div>
                        <p className={`font-mono text-xl font-bold ${color} leading-none`}>{value}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1.5 font-medium">{label}</p>
                      </div>
                    ))}
                </div>
            </div>

            {/* Architecture Flow */}
            <div className="w-full relative z-10 py-2">
                <div className="absolute inset-0 bg-secondary/10 border border-white/5 rounded-2xl backdrop-blur-3xl -z-10 shadow-[inset_0_0_20px_rgba(30,229,155,0.05)]" />
                <ArchitectureDiagram />
            </div>

            {/* Live Database Data Grid */}
            <div className="flex-1 w-full h-[600px] relative z-10">
                <LiveDatabase refreshTrigger={refreshTrigger} />
            </div>

        </div>

        {/* HUD Overlay Telemetry Footer */}
        <div className="fixed bottom-0 right-0 w-[calc(100%-500px)] h-10 border-t border-border/50 bg-background/50 backdrop-blur-md flex items-center justify-between px-6 pointer-events-none z-50">
            <div className="flex items-center gap-3">
               <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
               <span className="text-[9px] font-mono uppercase tracking-widest text-primary font-bold">System Online &bull; NL-Engine V2.0</span>
            </div>
            <div className="text-[9px] font-mono text-muted-foreground tracking-wider opacity-70">
                SECURE SQL CONNECTION &bull; END-TO-END ENCRYPTED
            </div>
        </div>
      </div>
    </div>
  );
}
