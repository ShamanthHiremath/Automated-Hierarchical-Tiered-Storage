"use client"

import { useState } from "react"
import { Settings, Clock, Zap, AlertTriangle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import type { ScenarioConfig, SimulationParams } from "@/lib/types"

interface ScenarioConfigDialogProps {
  scenario: ScenarioConfig
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (config: ScenarioConfig, params: SimulationParams) => void
}

export function ScenarioConfigDialog({ scenario, open, onOpenChange, onSave }: ScenarioConfigDialogProps) {
  const [duration, setDuration] = useState(scenario.params?.duration ?? 100)
  const [anomalyEnabled, setAnomalyEnabled] = useState(scenario.params?.anomalyEnabled ?? scenario.supportsChaos)
  const [iops, setIops] = useState(scenario.params?.iops ?? scenario.iops ?? 10000)

  const handleSave = () => {
    const customParams: SimulationParams = {
      duration,
      anomalyEnabled: anomalyEnabled && scenario.supportsChaos, // Only enable if scenario supports it
      iops,
    }
    
    // Create a modified copy of the scenario with custom params
    const customConfig: ScenarioConfig = {
      ...scenario,
      params: customParams,
      name: `${scenario.name} (Custom)`,
      id: `${scenario.id}-custom-${Date.now()}`,
    }
    
    onSave(customConfig, customParams)
    onOpenChange(false)
  }

  const handleReset = () => {
    setDuration(100)
    setAnomalyEnabled(scenario.supportsChaos)
    setIops(scenario.iops ?? 10000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Customize Simulation: {scenario.name}
          </DialogTitle>
          <DialogDescription>
            Adjust simulation parameters to customize the behavior. Changes will create a custom configuration that doesn't affect the original scenario.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Duration */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="duration" className="flex items-center gap-2 text-sm font-medium">
                <Clock className="w-4 h-4" />
                Simulation Duration
              </Label>
              <span className="text-sm text-muted-foreground font-mono">{duration}s</span>
            </div>
            <div className="space-y-2">
              <Slider
                id="duration"
                value={[duration]}
                onValueChange={(value) => setDuration(value[0])}
                min={10}
                max={300}
                step={10}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>10s</span>
                <span>300s</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              How long the simulation should run. Longer durations allow for more comprehensive analysis.
            </p>
          </div>

          {/* IOPS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="iops" className="flex items-center gap-2 text-sm font-medium">
                <Zap className="w-4 h-4" />
                Target IOPS
              </Label>
              <Input
                id="iops"
                type="number"
                value={iops}
                onChange={(e) => setIops(parseInt(e.target.value) || 0)}
                className="w-24 h-8 text-sm font-mono"
                min={1000}
                max={100000}
                step={1000}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Target Input/Output Operations Per Second for this simulation.
            </p>
          </div>

          {/* Chaos Mode / Anomaly */}
          {scenario.supportsChaos && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="anomaly" className="flex items-center gap-2 text-sm font-medium">
                  <AlertTriangle className="w-4 h-4 text-san-warning" />
                  Chaos Mode (Anomaly Detection)
                </Label>
                <Switch
                  id="anomaly"
                  checked={anomalyEnabled}
                  onCheckedChange={setAnomalyEnabled}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Enable to simulate controller failures and network anomalies. This helps test resilience and failover mechanisms.
              </p>
            </div>
          )}

          {!scenario.supportsChaos && (
            <div className="rounded-lg bg-muted/50 p-3 border border-border">
              <p className="text-xs text-muted-foreground">
                This scenario doesn't support Chaos Mode. Use scenarios marked "Chaos Ready" to test failure scenarios.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
            Save & Launch
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

