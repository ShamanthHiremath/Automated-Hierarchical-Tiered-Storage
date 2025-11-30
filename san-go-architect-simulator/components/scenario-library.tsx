"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Play, Activity, AlertTriangle, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { presetScenarios } from "@/lib/scenarios"
import type { ScenarioConfig } from "@/lib/types"

interface ScenarioLibraryProps {
  onLaunch: (config: ScenarioConfig) => void
}

const scenarioIcons = {
  baseline: Activity,
  vesnin: AlertTriangle,
  "cache-contention": Zap,
}

const scenarioColors = {
  baseline: "text-san-success",
  vesnin: "text-san-warning",
  "cache-contention": "text-accent",
}

export function ScenarioLibrary({ onLaunch }: ScenarioLibraryProps) {
  const [scenarios, setScenarios] = useState<ScenarioConfig[]>(presetScenarios)

  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const response = await fetch("http://localhost:8000/presets")
        if (!response.ok) return
        const data = await response.json()

        const backendScenarios: ScenarioConfig[] = Object.entries(data).map(([name, config]: [string, any]) => {
          // Simple auto-layout
          const nodes = config.nodes.map((n: any, i: number) => ({
            id: n.id,
            type: n.type,
            x: (i % 4) * 150 + 50,
            y: Math.floor(i / 4) * 100 + 50,
            label: n.id
          }))

          const connections = config.links.map((link: [string, string], i: number) => ({
            id: `conn-${i}`,
            from: link[0],
            to: link[1]
          }))

          return {
            id: name.toLowerCase().replace(/\s+/g, "-"),
            name: name,
            description: `Backend preset: ${name}`,
            nodes,
            connections,
            supportsChaos: config.params.anomaly_enabled,
            iops: 10000 // Default placeholder
          }
        })

        // Merge with local presets or replace
        setScenarios([...presetScenarios, ...backendScenarios])
      } catch (e) {
        console.error("Failed to fetch presets", e)
      }
    }

    fetchPresets()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="h-full overflow-auto p-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Scenario Library</h1>
          <p className="text-muted-foreground mt-1">Pre-configured research experiments for SAN topology analysis</p>
        </div>

        {/* Scenario Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scenarios.map((scenario, index) => {
            const Icon = scenarioIcons[scenario.id as keyof typeof scenarioIcons] || Activity
            const colorClass = scenarioColors[scenario.id as keyof typeof scenarioColors] || "text-primary"

            return (
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="group relative overflow-hidden bg-card border-border hover:border-primary/50 transition-all duration-300 h-full">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <CardHeader className="relative">
                    <div className="flex items-start justify-between">
                      <div className={`p-2.5 rounded-lg bg-secondary ${colorClass}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      {scenario.supportsChaos && (
                        <Badge variant="outline" className="text-xs border-san-warning/50 text-san-warning">
                          Chaos Ready
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg mt-4 text-card-foreground">{scenario.name}</CardTitle>
                    <CardDescription className="text-muted-foreground">{scenario.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="relative">
                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-6 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Nodes:</span>
                        <span className="font-mono text-foreground">{scenario.nodes.length}</span>
                      </div>
                      {scenario.iops && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">IOPS:</span>
                          <span className="font-mono text-accent">{scenario.iops.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Mini Topology Preview */}
                    <div className="h-20 mb-4 rounded-lg bg-secondary/50 border border-border flex items-center justify-center overflow-hidden">
                      <div className="flex items-center gap-3">
                        {scenario.nodes.slice(0, 5).map((node, i) => (
                          <div
                            key={node.id}
                            className="w-3 h-3 rounded-sm bg-primary/60"
                            style={{ opacity: 1 - i * 0.15 }}
                          />
                        ))}
                        {scenario.nodes.length > 5 && (
                          <span className="text-xs text-muted-foreground font-mono">+{scenario.nodes.length - 5}</span>
                        )}
                      </div>
                    </div>

                    <Button
                      onClick={() => onLaunch(scenario)}
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
                    >
                      <Play className="w-4 h-4" />
                      Launch Simulation
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
