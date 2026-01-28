import { useState } from "react";
import { motion } from "framer-motion";
import { Home, Footprints, Route, ArrowUpDown, Zap, DollarSign, MapPin, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { serviceOptions } from "@shared/schema";

interface JobFormProps {
  onSubmit: (data: {
    services: string[];
    isPriority: boolean;
    price: number;
    address: string;
    requesterName: string;
  }) => void;
  isLoading?: boolean;
}

const serviceIcons: Record<string, typeof Home> = {
  driveway: Home,
  sidewalk: Footprints,
  walkway: Route,
  stairs: ArrowUpDown,
  generator: Zap,
};

export function JobForm({ onSubmit, isLoading }: JobFormProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isPriority, setIsPriority] = useState(false);
  const [price, setPrice] = useState<string>("25");
  const [address, setAddress] = useState("");
  const [requesterName, setRequesterName] = useState("");

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((s) => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0 || !address || !requesterName) return;
    
    onSubmit({
      services: selectedServices,
      isPriority,
      price: parseFloat(price) || 25,
      address,
      requesterName,
    });
  };

  return (
    <Card className="glass-card border-0 shadow-xl" data-testid="form-job-post">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-center text-foreground">
          Start a Snow Quest
        </CardTitle>
        <p className="text-sm text-muted-foreground text-center">(Get Help)</p>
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
            <Label className="text-sm font-medium">Select Services Needed</Label>
            <div className="grid grid-cols-3 gap-2">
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

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price" className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Reward Price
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

          {/* Priority Toggle */}
          <div className={`glass rounded-xl p-4 transition-all ${isPriority ? "ring-2 ring-secondary" : ""}`}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isPriority ? "bg-secondary text-secondary-foreground" : "bg-muted"}`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <Label htmlFor="priority" className="text-sm font-semibold cursor-pointer">
                    Accessibility Priority
                  </Label>
                  <p className="text-xs text-muted-foreground">Tier 1 Urgency - Get help faster</p>
                </div>
              </div>
              <Switch
                id="priority"
                checked={isPriority}
                onCheckedChange={setIsPriority}
                data-testid="switch-priority"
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
            {isLoading ? "Posting..." : "Post Snow Quest"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
