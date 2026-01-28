import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { SnowfallBackground } from "@/components/snowfall-background";
import { YetiMascot } from "@/components/yeti-mascot";
import { RoleSelector } from "@/components/role-selector";
import { VibeCheck } from "@/components/vibe-check";
import { JobForm } from "@/components/job-form";
import { JobCard } from "@/components/job-card";
import { SortTabs, type SortOption } from "@/components/sort-tabs";
import { JobDetailsModal } from "@/components/job-details-modal";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";
import type { Job } from "@shared/schema";

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function Home() {
  const { toast } = useToast();
  const [role, setRole] = useState<"requester" | "helper">("helper");
  const [vibe, setVibe] = useState<"chill" | "hustle">("chill");
  const [sort, setSort] = useState<SortOption>("priority"); // Default to priority sorting
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Mock user location (San Francisco)
  const userLocation = { lat: 37.7749, lng: -122.4194 };

  const { data: jobs = [], isLoading: isLoadingJobs } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const createJobMutation = useMutation({
    mutationFn: async (data: {
      services: string[];
      priorityTags: string[];
      isPriority: boolean;
      price: number;
      address: string;
      requesterName: string;
      notes?: string;
    }) => {
      return apiRequest("POST", "/api/jobs", {
        ...data,
        requesterId: "demo-user-1",
        lat: userLocation.lat + (Math.random() - 0.5) * 0.1,
        lng: userLocation.lng + (Math.random() - 0.5) * 0.1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Snow Removal Request Posted!",
        description: "Your request has been posted. Helpers will see it soon!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post your request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const claimJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("PATCH", `/api/jobs/${jobId}/claim`, {
        helperId: "demo-helper-1",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setSelectedJob(null);
      toast({
        title: "Job Claimed!",
        description: "You've claimed this job. Head to the address to complete it!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to claim job. It may have been taken.",
        variant: "destructive",
      });
    },
  });

  const completeJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("PATCH", `/api/jobs/${jobId}/complete`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Great Work!",
        description: "Job marked as complete. Payment will be processed!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete job. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Filter and sort jobs based on vibe and sort selection
  const filteredAndSortedJobs = useMemo(() => {
    let filtered = jobs.filter((job) => job.status === "available" || job.status === "claimed");

    // Vibe filter
    if (vibe === "hustle") {
      filtered = filtered.filter((job) => job.isPriority || job.price >= 40);
    } else {
      filtered = filtered.filter((job) => !job.isPriority);
    }

    // Calculate distances
    const withDistance = filtered.map((job) => ({
      ...job,
      distance: calculateDistance(userLocation.lat, userLocation.lng, job.lat, job.lng),
    }));

    // Sort
    switch (sort) {
      case "nearest":
        return withDistance.sort((a, b) => a.distance - b.distance);
      case "highest_paid":
        return withDistance.sort((a, b) => b.price - a.price);
      case "priority":
        return withDistance.sort((a, b) => {
          if (a.isPriority && !b.isPriority) return -1;
          if (!a.isPriority && b.isPriority) return 1;
          return a.distance - b.distance;
        });
      default:
        return withDistance;
    }
  }, [jobs, vibe, sort, userLocation.lat, userLocation.lng]);

  // Get user's claimed jobs
  const myClaimedJobs = useMemo(() => {
    return jobs
      .filter((job) => job.status === "claimed" && job.helperId === "demo-helper-1")
      .map((job) => ({
        ...job,
        distance: calculateDistance(userLocation.lat, userLocation.lng, job.lat, job.lng),
      }));
  }, [jobs, userLocation.lat, userLocation.lng]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <SnowfallBackground />

      {/* Main Content */}
      <div className="relative z-10 max-w-lg mx-auto px-4 py-6 pb-24">
        {/* Header */}
        <header className="text-center mb-6">
          <motion.div
            className="flex justify-center mb-2"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", duration: 0.8 }}
          >
            <YetiMascot size="lg" mood={vibe} />
          </motion.div>
          <motion.h1
            className="text-2xl font-bold text-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-testid="text-app-title"
          >
            SnowAngel
          </motion.h1>
          <motion.p
            className="text-sm text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Accessibility-first snow removal
          </motion.p>
        </header>

        {/* Role Selector */}
        <motion.div
          className="flex justify-center mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <RoleSelector role={role} onRoleChange={setRole} />
        </motion.div>

        {/* Content based on role */}
        <AnimatePresence mode="wait">
          {role === "requester" ? (
            <motion.div
              key="requester"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
            >
              <JobForm
                onSubmit={(data) => createJobMutation.mutate(data)}
                isLoading={createJobMutation.isPending}
              />
            </motion.div>
          ) : (
            <motion.div
              key="helper"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Vibe Check */}
              <VibeCheck vibe={vibe} onVibeChange={setVibe} />

              {/* My Claimed Jobs */}
              {myClaimedJobs.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-lg font-bold text-foreground" data-testid="text-my-jobs-header">
                    My Active Jobs
                  </h2>
                  {myClaimedJobs.map((job) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      distance={job.distance}
                      onComplete={(id) => completeJobMutation.mutate(id)}
                      showActions={true}
                    />
                  ))}
                </div>
              )}

              {/* Available Jobs Header */}
              <h2 className="text-lg font-bold text-foreground pt-2" data-testid="text-available-jobs-header">
                Available Shoveling Jobs
              </h2>

              {/* Sort Tabs */}
              <SortTabs activeSort={sort} onSortChange={setSort} />

              {/* Job List */}
              <div className="space-y-4">
                {isLoadingJobs ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : filteredAndSortedJobs.length === 0 ? (
                  <motion.div
                    className="glass-card rounded-xl p-8 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <YetiMascot size="md" mood="chill" className="mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-1">No Jobs Right Now</h3>
                    <p className="text-sm text-muted-foreground">
                      {vibe === "hustle"
                        ? "No urgent jobs available. Try switching to Chill mode!"
                        : "Check back soon for new snow removal requests!"}
                    </p>
                  </motion.div>
                ) : (
                  filteredAndSortedJobs.map((job, index) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <JobCard
                        job={job}
                        distance={job.distance}
                        onClaim={(id) => claimJobMutation.mutate(id)}
                        onViewDetails={setSelectedJob}
                        showActions={true}
                      />
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onClaim={(id) => claimJobMutation.mutate(id)}
          isLoading={claimJobMutation.isPending}
        />
      )}
    </div>
  );
}
