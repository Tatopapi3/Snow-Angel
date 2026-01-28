import { motion } from "framer-motion";
import { Home, Shovel } from "lucide-react";

interface RoleSelectorProps {
  role: "requester" | "helper";
  onRoleChange: (role: "requester" | "helper") => void;
}

export function RoleSelector({ role, onRoleChange }: RoleSelectorProps) {
  return (
    <div className="flex gap-3 p-1.5 rounded-xl glass-card" data-testid="role-selector">
      <motion.button
        onClick={() => onRoleChange("requester")}
        className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
          role === "requester"
            ? "bg-primary text-primary-foreground shadow-lg"
            : "hover-elevate text-foreground/70 hover:text-foreground"
        }`}
        whileTap={{ scale: 0.97 }}
        data-testid="button-role-requester"
      >
        <div className={`p-1.5 rounded-md ${role === "requester" ? "bg-white/20" : "bg-primary/10"}`}>
          <Home className="w-4 h-4" />
        </div>
        <div className="text-left">
          <div className="text-sm font-bold leading-tight">GET HELP</div>
          <div className="text-xs opacity-75">(My Home)</div>
        </div>
      </motion.button>
      
      <motion.button
        onClick={() => onRoleChange("helper")}
        className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold transition-all ${
          role === "helper"
            ? "bg-secondary text-secondary-foreground shadow-lg"
            : "hover-elevate text-foreground/70 hover:text-foreground"
        }`}
        whileTap={{ scale: 0.97 }}
        data-testid="button-role-helper"
      >
        <div className={`p-1.5 rounded-md ${role === "helper" ? "bg-white/20" : "bg-secondary/10"}`}>
          <Shovel className="w-4 h-4" />
        </div>
        <div className="text-left">
          <div className="text-sm font-bold leading-tight">I CAN</div>
          <div className="text-xs opacity-75">SHOVEL</div>
        </div>
      </motion.button>
    </div>
  );
}
