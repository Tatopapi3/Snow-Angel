import { motion } from "framer-motion";
import { MapPin, DollarSign, AlertCircle } from "lucide-react";

export type SortOption = "nearest" | "highest_paid" | "urgency";

interface SortTabsProps {
  activeSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const sortOptions: { id: SortOption; label: string; icon: typeof MapPin }[] = [
  { id: "nearest", label: "Nearest", icon: MapPin },
  { id: "highest_paid", label: "Highest Paid", icon: DollarSign },
  { id: "urgency", label: "Tier 1 Urgency", icon: AlertCircle },
];

export function SortTabs({ activeSort, onSortChange }: SortTabsProps) {
  return (
    <div className="glass-card rounded-xl p-1.5 flex gap-1" data-testid="sort-tabs">
      {sortOptions.map((option) => {
        const isActive = activeSort === option.id;
        const Icon = option.icon;
        
        return (
          <motion.button
            key={option.id}
            onClick={() => onSortChange(option.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              isActive
                ? option.id === "urgency"
                  ? "bg-secondary text-secondary-foreground shadow-md"
                  : "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground"
            }`}
            whileTap={{ scale: 0.97 }}
            data-testid={`button-sort-${option.id}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{option.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
