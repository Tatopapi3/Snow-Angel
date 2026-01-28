import { motion } from "framer-motion";
import { Snowflake, Flame } from "lucide-react";

interface VibeCheckProps {
  vibe: "chill" | "hustle";
  onVibeChange: (vibe: "chill" | "hustle") => void;
}

export function VibeCheck({ vibe, onVibeChange }: VibeCheckProps) {
  return (
    <div className="glass-card rounded-xl p-3" data-testid="vibe-check">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-foreground/80">Vibe Check</span>
        
        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => onVibeChange("chill")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              vibe === "chill"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
            whileTap={{ scale: 0.95 }}
            data-testid="button-vibe-chill"
          >
            <Snowflake className="w-4 h-4" />
            Chill
          </motion.button>
          
          <motion.button
            onClick={() => onVibeChange("hustle")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              vibe === "hustle"
                ? "bg-secondary text-secondary-foreground shadow-md animate-priority-pulse"
                : "text-muted-foreground hover:text-foreground"
            }`}
            whileTap={{ scale: 0.95 }}
            data-testid="button-vibe-hustle"
          >
            <Flame className="w-4 h-4" />
            Hustle
          </motion.button>
        </div>
      </div>
    </div>
  );
}
