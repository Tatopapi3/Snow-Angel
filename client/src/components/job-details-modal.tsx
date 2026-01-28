import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, DollarSign, Home, Footprints, Route, ArrowUpDown, Zap, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Job } from "@shared/schema";

interface JobDetailsModalProps {
  job: Job | null;
  onClose: () => void;
  onClaim: (jobId: string) => void;
  isLoading?: boolean;
}

const serviceIcons: Record<string, typeof Home> = {
  driveway: Home,
  sidewalk: Footprints,
  walkway: Route,
  stairs: ArrowUpDown,
  generator: Zap,
};

export function JobDetailsModal({ job, onClose, onClaim, isLoading }: JobDetailsModalProps) {
  if (!job) return null;

  const tier = job.isPriority ? 1 : 2;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* Modal */}
        <motion.div
          className="relative glass-strong rounded-2xl p-6 max-w-md w-full shadow-2xl"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          data-testid="modal-job-details"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors"
            data-testid="button-close-modal"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Tier Badge */}
          <div className="mb-4">
            <Badge 
              className={`${tier === 1 ? "tier-1" : "tier-2"} px-3 py-1 font-bold`}
            >
              Tier {tier} Urgency
            </Badge>
          </div>

          {/* Title */}
          <h2 className="text-xl font-bold text-foreground mb-1" data-testid="text-modal-title">
            {job.isPriority ? "URGENT: " : ""}
            {job.services.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" + ")} Needed
          </h2>

          {/* Requester Info */}
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <User className="w-4 h-4" />
            <span className="text-sm">{job.requesterName}</span>
          </div>

          {/* Services */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-foreground/80">Services Requested</h3>
            <div className="flex flex-wrap gap-2">
              {job.services.map((service) => {
                const Icon = serviceIcons[service] || Home;
                return (
                  <div
                    key={service}
                    className="glass rounded-lg p-3 flex items-center gap-2"
                  >
                    <Icon className="w-5 h-5 text-primary" />
                    <span className="text-sm capitalize font-medium">{service}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Address */}
          <div className="glass rounded-xl p-4 mb-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-foreground">Address</h3>
                <p className="text-sm text-muted-foreground" data-testid="text-modal-address">
                  {job.address}
                </p>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="glass rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-green-500" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Reward</h3>
                  <p className="text-xs text-muted-foreground">Paid upon completion</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-green-500" data-testid="text-modal-price">
                ${job.price.toFixed(0)}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-testid="button-modal-cancel"
            >
              Maybe Later
            </Button>
            <Button
              className="flex-1"
              onClick={() => onClaim(job.id)}
              disabled={isLoading}
              data-testid="button-modal-claim"
            >
              {isLoading ? "Claiming..." : "Claim This Job"}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
