import { type CompilerResult } from "@/lib/compiler";
import { CheckCircle2, Clock, Code2, Play } from "lucide-react";
import { useState, useEffect } from "react";
import PipelineStage from "./PipelineStage";

// Micro Typewriter Component for Matrix hacking effect HTML
const TypewriterText = ({ htmlContent, delay = 0 }: { htmlContent: string; delay?: number }) => {
   const [visiblePercent, setVisiblePercent] = useState(0);
   
   useEffect(() => {
       const to = setTimeout(() => {
           let perc = 0;
           const int = setInterval(() => {
               perc += 5; // Reveal speed
               setVisiblePercent(perc);
               if (perc >= 100) clearInterval(int);
           }, 20);
           return () => clearInterval(int);
       }, delay);
       return () => clearTimeout(to);
   }, [delay]);

   return (
       <div style={{ clipPath: `inset(0 ${100 - visiblePercent}% 0 0)`, transition: 'clip-path 0.05s linear', minHeight: '1.5rem', opacity: visiblePercent > 0 ? 1 : 0 }} dangerouslySetInnerHTML={{ __html: htmlContent }} />
   );
};

// True LLM ChatGPT-Style Token Streamer
const LLMStreamText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
   const [displayed, setDisplayed] = useState("");
   const [done, setDone] = useState(false);

   useEffect(() => {
       const to = setTimeout(() => {
           let i = 0;
           setDisplayed("");
           // Stream organically word-by-word/char-by-char mimicking an LLM Token generator
           const int = setInterval(() => {
               // ... (rest is handled safely below)
               const chunk = text.substring(0, i + 1);
               setDisplayed(chunk);
               i += Math.floor(Math.random() * 3) + 1; // Variable token speed 1-3 chars
               if (i >= text.length) {
                   setDisplayed(text);
                   clearInterval(int);
                   setDone(true);
               }
           }, 15); // Fast token streaming
           return () => clearInterval(int);
       }, delay);
       return () => clearTimeout(to);
   }, [text, delay]);

   return (
       <span>
           {displayed}
           {!done && <span className="animate-pulse inline-block w-[6px] h-[14px] ml-1 bg-primary/70 align-middle" />}
       </span>
   );
};

export default function CompilerOutput({ result }: { result: CompilerResult }) {
  // Use sequential cascading delays for stages
  return (
    <div className="animate-slide-up space-y-4">
      {/* Input Echo */}
      <div className="flex flex-col space-y-3 rounded-xl border border-primary/20 bg-card/40 backdrop-blur-xl p-4 shadow-[0_0_20px_rgba(30,229,155,0.05)] text-sm">
        <span className="text-muted-foreground">$&gt; </span>
        <span className="text-foreground">{result.input}</span>
      </div>

      {/* Pipeline Stages */}
      <div className="grid gap-3 md:grid-cols-3">
        <PipelineStage label="Intent Recognition" color="intent" active delay={100}>
          <p className="text-lg font-bold">{result.intent.name}</p>
          <p className="text-xs text-muted-foreground">
            Confidence: {(result.intent.confidence * 100).toFixed(0)}%
          </p>
        </PipelineStage>

        <PipelineStage label="Entity Extraction" color="entity" active delay={300}>
          {result.entities.length > 0 ? (
            <ul className="space-y-1">
              {result.entities.map((e, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="rounded bg-entity/20 px-1.5 py-0.5 text-xs text-entity">{e.type}</span>
                  <span>{e.value}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground italic">No entities detected</p>
          )}
        </PipelineStage>

        <PipelineStage label="IR Generation" color="pipeline" active delay={500}>
          <pre className="text-xs leading-relaxed font-mono">
{`{
  action: "${result.ir.action}",
  target: "${result.ir.target}",
  params: ${JSON.stringify(result.ir.params)}
}`}
          </pre>
          {result.ir.sql_query && (() => {
             // Simple regex syntax highligher for SQL
             let sqlText = result.ir.sql_query || '';
             // Highlight Keywords
             const keywords = /\b(SELECT|FROM|WHERE|AND|OR|INSERT|INTO|VALUES|UPDATE|SET|DELETE|COUNT|AVG|LIKE)\b/g;
             sqlText = sqlText.replace(keywords, '<span class="text-primary font-bold">$1</span>');
             // Highlight Strings
             const strings = /'([^']*)'/g;
             sqlText = sqlText.replace(strings, '<span class="text-entity">\'$1\'</span>');
             
             return (
                <div className="mt-2 border-t border-pipeline/20 pt-2">
                    <p className="text-[10px] uppercase tracking-wider text-pipeline/70 font-bold mb-1">Generated Execution Script</p>
                    <pre className="text-[11px] leading-relaxed font-mono text-foreground break-all whitespace-pre-wrap bg-background/50 p-2 rounded border border-border/50">
                        <TypewriterText htmlContent={sqlText} delay={800} />
                    </pre>
                </div>
             );
          })()}
        </PipelineStage>
      </div>

      {/* Execution Output */}
      <PipelineStage label="Execution Result" color="execution" active delay={700}>
        <div className="whitespace-pre-wrap leading-relaxed font-sans text-sm font-medium">
           <LLMStreamText text={result.output} delay={800} />
        </div>
        <p className="mt-4 text-[10px] text-muted-foreground uppercase tracking-widest flex items-center gap-1.5 opacity-70">
          <Code2 className="h-3 w-3" />
          Execution time: {result.executionTime.toFixed(2)}ms
        </p>
      </PipelineStage>
    </div>
  );
}
