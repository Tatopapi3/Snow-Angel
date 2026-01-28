import { motion } from "framer-motion";

interface YetiMascotProps {
  size?: "sm" | "md" | "lg";
  mood?: "chill" | "hustle";
  className?: string;
}

export function YetiMascot({ size = "md", mood = "chill", className = "" }: YetiMascotProps) {
  const sizeMap = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  };

  return (
    <motion.div
      className={`${sizeMap[size]} ${className}`}
      animate={mood === "hustle" ? { rotate: [0, -5, 5, -5, 0] } : {}}
      transition={{ duration: 0.5, repeat: mood === "hustle" ? Infinity : 0, repeatDelay: 2 }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <defs>
          <linearGradient id="yetiBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f0f9ff" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id="yetiShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        
        {/* Body */}
        <ellipse cx="50" cy="62" rx="32" ry="28" fill="url(#yetiBody)" stroke="#93c5fd" strokeWidth="2" />
        
        {/* Head */}
        <circle cx="50" cy="35" r="25" fill="url(#yetiBody)" stroke="#93c5fd" strokeWidth="2" />
        
        {/* Fur texture on head */}
        <path d="M30 25 Q35 15 40 22" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
        <path d="M45 20 Q50 10 55 20" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 22 Q65 15 70 25" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
        
        {/* Sunglasses */}
        <rect x="30" y="30" width="16" height="12" rx="3" fill="#1e3a5f" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="54" y="30" width="16" height="12" rx="3" fill="#1e3a5f" stroke="#0f172a" strokeWidth="1.5" />
        <path d="M46 35 L54 35" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
        <line x1="30" y1="33" x2="25" y2="31" stroke="#0f172a" strokeWidth="2" />
        <line x1="70" y1="33" x2="75" y2="31" stroke="#0f172a" strokeWidth="2" />
        
        {/* Sunglasses reflection */}
        <path d="M32 32 L36 32 L32 36" fill="none" stroke="#60a5fa" strokeWidth="1" strokeLinecap="round" />
        <path d="M56 32 L60 32 L56 36" fill="none" stroke="#60a5fa" strokeWidth="1" strokeLinecap="round" />
        
        {/* Nose */}
        <ellipse cx="50" cy="45" rx="4" ry="3" fill="#7dd3fc" stroke="#38bdf8" strokeWidth="1" />
        
        {/* Smile */}
        <path 
          d={mood === "hustle" ? "M40 50 Q50 58 60 50" : "M40 50 Q50 55 60 50"} 
          fill="none" 
          stroke="#1e3a5f" 
          strokeWidth="2" 
          strokeLinecap="round" 
        />
        
        {/* Arms */}
        <ellipse cx="22" cy="60" rx="8" ry="12" fill="url(#yetiBody)" stroke="#93c5fd" strokeWidth="2" />
        <ellipse cx="78" cy="60" rx="8" ry="12" fill="url(#yetiBody)" stroke="#93c5fd" strokeWidth="2" />
        
        {/* Shovel (for hustle mode) */}
        {mood === "hustle" && (
          <g>
            <rect x="82" y="35" width="4" height="35" rx="2" fill="#a78bfa" stroke="#7c3aed" strokeWidth="1" />
            <rect x="78" y="68" width="12" height="8" rx="2" fill="#6b7280" stroke="#4b5563" strokeWidth="1" />
          </g>
        )}
        
        {/* Snowflake accessory (for chill mode) */}
        {mood === "chill" && (
          <g transform="translate(75, 20)">
            <circle cx="0" cy="0" r="6" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1" />
            <path d="M0 -6 L0 6 M-5 -3 L5 3 M-5 3 L5 -3" stroke="#38bdf8" strokeWidth="1.5" />
          </g>
        )}
        
        {/* Feet */}
        <ellipse cx="38" cy="88" rx="10" ry="6" fill="url(#yetiShade)" stroke="#7dd3fc" strokeWidth="1.5" />
        <ellipse cx="62" cy="88" rx="10" ry="6" fill="url(#yetiShade)" stroke="#7dd3fc" strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}
