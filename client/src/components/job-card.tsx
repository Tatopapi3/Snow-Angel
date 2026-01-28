import { motion } from "framer-motion";
import { MapPin, Clock, DollarSign, Home, Footprints, Route, ArrowUpDown, Zap, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Job } from "@shared/schema";

interface JobCardProps {
  job: Job;
  distance?: number;
  onClaim?: (jobId: string) => void;
  onComplete?: (jobId: string) => void;
  onViewDetails?: (job: Job) => void;
  showActions?: boolean;
}

const serviceIcons: Record<string, typeof Home> = {
  driveway: Home,
  sidewalk: Footprints,
  walkway: Route,
  stairs: ArrowUpDown,
  generator: Zap,
};

export function JobCard({ job, distance, onClaim, onComplete, onViewDetails, showActions = true }: JobCardProps) {
  const isUrgent = job.isPriority;
  const tier = isUrgent ? 1 : 2;

  return (
    <motion.div
      className={`glass-card rounded-xl p-4 relative overflow-visible ${
        isUrgent ? "ring-2 ring-secondary/50 animate-priority-pulse" : ""
      }`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
      data-testid={`card-job-${job.id}`}
    >
      {/* Tier Badge */}
      <div className="absolute -top-2 -right-2">
        <Badge 
          className={`${tier === 1 ? "tier-1" : "tier-2"} px-2 py-0.5 text-xs font-bold`}
          data-testid={`badge-tier-${job.id}`}
        >
          Tier {tier} Urgency
        </Badge>
      </div>

      {/* Status Badge */}
      {job.status !== "available" && (
        <div className="absolute -top-2 left-2">
          <Badge 
            variant={job.status === "completed" ? "default" : "secondary"}
            className="px-2 py-0.5 text-xs font-semibold"
            data-testid={`badge-status-${job.id}`}
          >
            {job.status === "claimed" ? "In Progress" : "Completed"}
          </Badge>
        </div>
      )}

      <div className="space-y-3 mt-2">
        {/* Title and Requester */}
        <div>
          <h3 className="font-bold text-foreground text-base leading-tight" data-testid={`text-job-title-${job.id}`}>
            {isUrgent ? "URGENT: " : ""}
            {job.services.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" + ")} Needed
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5" data-testid={`text-requester-${job.id}`}>
            - {job.requesterName}
          </p>
        </div>

        {/* Services Icons */}
        <div className="flex flex-wrap gap-2">
          {job.services.map((service) => {
            const Icon = serviceIcons[service] || Home;
            return (
              <div
                key={service}
                className="glass rounded-lg p-2.5 flex flex-col items-center gap-1 min-w-[60px]"
                data-testid={`service-${service}-${job.id}`}
              >
                <Icon className="w-5 h-5 text-primary" />
                <span className="text-xs text-muted-foreground capitalize">{service}</span>
              </div>
            );
          })}
        </div>

        {/* Info Row */}
        <div className="flex items-center justify-between text-sm">
          {distance !== undefined && (
            <div className="flex items-center gap-1 text-muted-foreground" data-testid={`text-distance-${job.id}`}>
              <MapPin className="w-4 h-4" />
              <span>{distance.toFixed(1)} miles away</span>
            </div>
          )}
          
          <div className="flex items-center gap-1 font-bold text-primary" data-testid={`text-price-${job.id}`}>
            <DollarSign className="w-4 h-4" />
            <span>${job.price.toFixed(0)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        {showActions && job.status === "available" && (
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onViewDetails?.(job)}
              data-testid={`button-view-${job.id}`}
            >
              View Details
            </Button>
            <Button
              size="sm"
              className="flex-1"
              onClick={() => onClaim?.(job.id)}
              data-testid={`button-claim-${job.id}`}
            >
              Claim Job
            </Button>
          </div>
        )}

        {showActions && job.status === "claimed" && (
          <Button
            size="sm"
            className="w-full bg-green-500 hover:bg-green-600"
            onClick={() => onComplete?.(job.id)}
            data-testid={`button-complete-${job.id}`}
          >
            <Check className="w-4 h-4 mr-2" />
            Mark Complete
          </Button>
        )}
      </div>
    </motion.div>
  );
}
