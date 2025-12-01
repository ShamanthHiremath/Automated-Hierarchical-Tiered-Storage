"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Play, Activity, AlertTriangle, Zap, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { presetScenarios } from "@/lib/scenarios"
import { ScenarioConfigDialog } from "@/components/scenario-config-dialog"
import type { ScenarioConfig, SimulationParams } from "@/lib/types"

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
  const [configDialogOpen, setConfigDialogOpen] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState<ScenarioConfig | null>(null)

  useEffect(() => {
    const fetchPresets = async () => {
      try {
        const response = await fetch("http://localhost:8000/presets")
        if (!response.ok) return
        const data = await response.json()

        // Type mapping from backend to frontend
        const typeMap: Record<string, string> = {
          host: "host",
          switch: "switch",
          controller: "controller",
          disk: "ssd-array", // Default disk type to ssd-array
        }

        const backendScenarios: ScenarioConfig[] = Object.entries(data)
          .filter(([name, config]: [string, any]) => {
            // Validate that config has required fields
            return config && Array.isArray(config.nodes) && Array.isArray(config.links) && config.nodes.length > 0
          })
          .map(([name, config]: [string, any]) => {
            // Create node ID set for validation
            const nodeIds = new Set(config.nodes.map((n: any) => n?.id).filter(Boolean))

            // Map nodes with type conversion and normalized layout
            const filteredNodes = config.nodes.filter((n: any) => n && n.id && n.type)
            const nodeCount = filteredNodes.length
            
            // Normalize coordinates to match preset scenarios (x: 0-6, y: 0-2)
            // Use a layout similar to preset scenarios for consistency
            const nodes = filteredNodes.map((n: any, i: number) => {
                const frontendType = typeMap[n.type] || n.type
                
                // Create a grid layout that fits within 0-6 x and 0-2 y range
                // For small topologies, use a horizontal layout
                let normalizedX: number
                let normalizedY: number
                
                if (nodeCount <= 3) {
                  // Horizontal layout for small topologies
                  normalizedX = i * 3 // 0, 3, 6
                  normalizedY = 1 // Center vertically
                } else if (nodeCount <= 6) {
                  // 2-row layout
                  const cols = 3
                  const col = i % cols
                  const row = Math.floor(i / cols)
                  normalizedX = col * 3 // 0, 3, 6
                  normalizedY = row * 2 // 0, 2
                } else {
                  // Grid layout for larger topologies
                  const cols = Math.min(4, Math.ceil(Math.sqrt(nodeCount)))
                  const rows = Math.ceil(nodeCount / cols)
                  const col = i % cols
                  const row = Math.floor(i / cols)
                  normalizedX = cols > 1 ? (col / (cols - 1)) * 6 : 3
                  normalizedY = rows > 1 ? (row / (rows - 1)) * 2 : 1
                }
                
                return {
                  id: n.id,
                  type: frontendType as any,
                  x: normalizedX,
                  y: normalizedY,
                  label: n.id.split("-")[0] || n.id, // Better label
                }
              })

            // Map connections and filter out invalid ones
            const connections = config.links
              .filter((link: [string, string]) => {
                return (
                  Array.isArray(link) &&
                  link.length === 2 &&
                  link[0] &&
                  link[1] &&
                  nodeIds.has(link[0]) &&
                  nodeIds.has(link[1])
                )
              })
              .map((link: [string, string], i: number) => ({
                id: `conn-${i}`,
                from: link[0],
                to: link[1],
              }))

            return {
              id: name.toLowerCase().replace(/\s+/g, "-"),
              name: name,
              description: `Backend preset: ${name} (${nodes.length} nodes, ${connections.length} connections)`,
              nodes,
              connections,
              supportsChaos: config.params?.anomaly_enabled || false,
              iops: 10000, // Default placeholder
            }
          })
          .filter((scenario: ScenarioConfig) => {
            // Only include scenarios with valid nodes and connections
            return scenario.nodes.length > 0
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
                      {scenario.nodes.length > 0 ? (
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
                      ) : (
                        <div className="text-center text-muted-foreground">
                          <p className="text-xs">No topology available</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedScenario(scenario)
                          setConfigDialogOpen(true)
                        }}
                        disabled={scenario.nodes.length === 0}
                        className="flex-1 gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Settings className="w-4 h-4" />
                        Customize
                      </Button>
                      <Button
                        onClick={() => onLaunch(scenario)}
                        disabled={scenario.nodes.length === 0}
                        className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Play className="w-4 h-4" />
                        Launch
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Custom Configuration Dialog */}
      {selectedScenario && (
        <ScenarioConfigDialog
          scenario={selectedScenario}
          open={configDialogOpen}
          onOpenChange={setConfigDialogOpen}
          onSave={(customConfig, params) => {
            // Launch the customized scenario
            onLaunch(customConfig)
          }}
        />
      )}
    </motion.div>
  )
}
