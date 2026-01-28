import { useMemo } from "react";
import { motion } from "framer-motion";

interface SnowflakeProps {
  delay: number;
  duration: number;
  left: number;
  size: number;
  opacity: number;
}

function Snowflake({ delay, duration, left, size, opacity }: SnowflakeProps) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: `${left}%`,
        top: -20,
        width: size,
        height: size,
      }}
      initial={{ y: -20, x: 0, opacity }}
      animate={{
        y: ["0vh", "110vh"],
        x: [0, Math.random() > 0.5 ? 20 : -20, 0],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-full h-full text-white/60 dark:text-slate-300/40">
        <path
          fill="currentColor"
          d="M12 2L12 22M2 12L22 12M5.64 5.64L18.36 18.36M18.36 5.64L5.64 18.36"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    </motion.div>
  );
}

export function SnowfallBackground() {
  const snowflakes = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      delay: Math.random() * 10,
      duration: 8 + Math.random() * 8,
      left: Math.random() * 100,
      size: 8 + Math.random() * 16,
      opacity: 0.3 + Math.random() * 0.4,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-200 via-sky-100 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900" />
      
      {/* Mountain silhouettes */}
      <div className="absolute bottom-0 left-0 right-0 h-64">
        <svg viewBox="0 0 1200 200" className="w-full h-full" preserveAspectRatio="none">
          <path
            d="M0 200 L0 120 L150 60 L250 100 L400 40 L550 90 L650 30 L800 80 L950 20 L1100 70 L1200 50 L1200 200 Z"
            fill="currentColor"
            className="text-sky-300/30 dark:text-slate-700/50"
          />
          <path
            d="M0 200 L0 140 L100 90 L200 130 L350 70 L500 110 L600 60 L750 100 L900 50 L1050 90 L1200 80 L1200 200 Z"
            fill="currentColor"
            className="text-sky-200/50 dark:text-slate-800/60"
          />
        </svg>
      </div>
      
      {/* Snow particles */}
      {snowflakes.map((flake) => (
        <Snowflake key={flake.id} {...flake} />
      ))}
    </div>
  );
}
