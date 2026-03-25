import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Mic, MicOff } from "lucide-react";

interface CompilerInputProps {
  onSubmit: (input: string) => void;
  isProcessing: boolean;
}

export default function CompilerInput({ onSubmit, isProcessing }: CompilerInputProps) {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  
  // Type trick for window.SpeechRecognition
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true; // Enable live feedback
        
        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = "";
          let isFinal = false;
          
          for (let i = 0; i < event.results.length; i++) {
              currentTranscript += event.results[i][0].transcript;
              if (event.results[i].isFinal) isFinal = true;
          }
          
          setValue(currentTranscript);
          
          if (isFinal) {
              setIsListening(false);
              // Auto-submit after voice finished
              setTimeout(() => {
                 if (currentTranscript && !isProcessing) {
                     onSubmit(currentTranscript);
                     setValue("");
                 }
              }, 400);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          if (event.error === 'not-allowed') {
              alert("Microphone access blocked. Please allow permissions in your browser.");
          }
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
        
        setIsSupported(true);
      }
    }
  }, [onSubmit, isProcessing]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setValue(""); // clear current if we are recording new voice
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isProcessing) {
      onSubmit(value.trim());
      setValue("");
    }
  };

  return (
    <div className={`relative rounded-xl transition-all duration-300 ${isFocused || isListening ? 'glow-primary shadow-[0_0_30px_rgba(30,229,155,0.2)]' : ''}`}>
      {/* Animated gradient border underneath */}
      <div className={`absolute -inset-0.5 rounded-xl bg-gradient-to-r ${isListening ? 'from-destructive to-destructive/50 animate-pulse' : 'from-primary/50 to-pipeline/50'} opacity-0 blur transition duration-500 ${isFocused || isListening ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`}></div>
      
      <form onSubmit={handleSubmit} className="relative z-10 flex items-center bg-secondary/80 backdrop-blur-md rounded-xl p-1 border border-border/40 shadow-xl">
        <Sparkles className={`absolute left-4 h-4 w-4 transition-colors duration-300 ${isFocused ? 'text-primary' : 'text-muted-foreground'}`} />
        <input
          type="text"
          value={isListening ? "Listening... Speak naturally." : value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Speak your intent naturally..."
          className={`w-full bg-transparent px-11 py-3 font-mono text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-0 ${isListening ? 'text-destructive italic' : 'text-foreground'}`}
          disabled={isProcessing || isListening}
        />
        
        <div className="flex items-center gap-1 shrink-0 p-1">
          {isSupported && (
            <button
              type="button"
              onClick={toggleListening}
              className={`rounded-lg p-2.5 transition-all duration-300 ${isListening ? 'bg-destructive/20 text-destructive animate-pulse shadow-[0_0_15px_hsl(var(--destructive)/0.5)]' : 'bg-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground'}`}
              title="Voice Compile"
            >
              {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 opacity-70" />}
            </button>
          )}

          <button
            type="submit"
            disabled={!value.trim() || isProcessing || isListening}
            className={`rounded-lg p-2.5 transition-all duration-300 ${value.trim() && !isProcessing && !isListening ? 'bg-primary text-primary-foreground hover:scale-105 shadow-[0_0_15px_hsl(var(--primary)/0.5)]' : 'bg-transparent text-muted-foreground disabled:opacity-30'}`}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
