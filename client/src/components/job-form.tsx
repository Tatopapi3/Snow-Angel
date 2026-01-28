import { useState } from "react";
import { motion } from "framer-motion";
import { Home, Footprints, Route, ArrowUpDown, DollarSign, MapPin, AlertTriangle, Clock, User, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { serviceOptions, priorityTagOptions } from "@shared/schema";

interface JobFormProps {
  onSubmit: (data: {
    services: string[];
    priorityTags: string[];
    isPriority: boolean;
    price: number;
    address: string;
    requesterName: string;
    notes?: string;
  }) => void;
  isLoading?: boolean;
}

const serviceIcons: Record<string, typeof Home> = {
  driveway: Home,
  sidewalk: Footprints,
  curb_ramp: Route,
  stairs: ArrowUpDown,
};

const priorityTagIcons: Record<string, typeof Accessibility> = {
  accessibility: Accessibility,
  elderly: User,
  urgent: Clock,
};

export function JobForm({ onSubmit, isLoading }: JobFormProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedPriorityTags, setSelectedPriorityTags] = useState<string[]>([]);
  const [price, setPrice] = useState<string>("25");
  const [address, setAddress] = useState("");
  const [requesterName, setRequesterName] = useState("");
  const [notes, setNotes] = useState("");

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((s) => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const togglePriorityTag = (tagId: string) => {
    setSelectedPriorityTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((t) => t !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0 || !address || !requesterName) return;

    // Determine if this is a priority job based on selected tags
    const isPriority = selectedPriorityTags.some(tag => tag === "accessibility" || tag === "elderly");

    onSubmit({
      services: selectedServices,
      priorityTags: selectedPriorityTags,
      isPriority,
      price: parseFloat(price) || 25,
      address,
      requesterName,
      notes,
    });
  };

  return (
    <Card className="glass-card border-0 shadow-xl" data-testid="form-job-post">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-center text-foreground">
          Request Snow Removal Help
        </CardTitle>
        <p className="text-sm text-muted-foreground text-center">Restore your mobility and dignity</p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Requester Name */}
          <div className="space-y-2">
            <Label htmlFor="requesterName" className="text-sm font-medium">
              Your Name
            </Label>
            <Input
              id="requesterName"
              placeholder="e.g., Mrs. Thompson"
              value={requesterName}
              onChange={(e) => setRequesterName(e.target.value)}
              className="glass"
              data-testid="input-requester-name"
            />
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address" className="text-sm font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Address
            </Label>
            <Input
              id="address"
              placeholder="123 Snowy Lane"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="glass"
              data-testid="input-address"
            />
          </div>

          {/* Services Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Select Areas to Clear</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {serviceOptions.map((service) => {
                const Icon = serviceIcons[service.id];
                const isSelected = selectedServices.includes(service.id);

                return (
                  <motion.button
                    key={service.id}
                    type="button"
                    onClick={() => toggleService(service.id)}
                    className={`p-3 rounded-xl flex flex-col items-center gap-2 transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground shadow-lg"
                        : "glass hover-elevate"
                    }`}
                    whileTap={{ scale: 0.95 }}
                    data-testid={`button-service-${service.id}`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-xs font-medium">{service.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Priority Tags */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Priority Tags (Optional)</Label>
            <p className="text-xs text-muted-foreground">Apply tags to provide context about your situation</p>
            <div className="grid grid-cols-3 gap-2">
              {priorityTagOptions.map((tag) => {
                const Icon = priorityTagIcons[tag.id];
                const isSelected = selectedPriorityTags.includes(tag.id);

                return (
                  <motion.button
                    key={tag.id}
                    type="button"
                    onClick={() => togglePriorityTag(tag.id)}
                    className={`p-3 rounded-xl flex flex-col items-center gap-2 transition-all ${
                      isSelected
                        ? "bg-secondary text-secondary-foreground shadow-lg"
                        : "glass hover-elevate"
                    }`}
                    whileTap={{ scale: 0.95 }}
                    data-testid={`button-priority-tag-${tag.id}`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-xs font-medium">{tag.label.split(' ')[1]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium">
              Additional Information
            </Label>
            <Textarea
              id="notes"
              placeholder="Any special instructions or accessibility needs..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="glass"
              rows={3}
              data-testid="textarea-notes"
            />
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price" className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Offered Amount
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="price"
                type="number"
                min="5"
                step="5"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="glass pl-8"
                data-testid="input-price"
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            size="lg"
            className="w-full font-bold"
            disabled={selectedServices.length === 0 || !address || !requesterName || isLoading}
            data-testid="button-submit-job"
          >
            {isLoading ? "Posting..." : "Request Help Now"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
