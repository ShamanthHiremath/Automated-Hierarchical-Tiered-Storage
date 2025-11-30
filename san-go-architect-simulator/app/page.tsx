"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Sidebar } from "@/components/sidebar"
import { ScenarioLibrary } from "@/components/scenario-library"
import { ArchitectStudio } from "@/components/architect-studio"
import { Documentation } from "@/components/documentation"
import { SimulationView } from "@/components/simulation-view"
import type { ScenarioConfig, CanvasNode, CanvasConnection } from "@/lib/types"

export type ViewType = "scenarios" | "architect" | "docs"

export default function SANgoApp() {
  const [currentView, setCurrentView] = useState<ViewType>("scenarios")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [simulationActive, setSimulationActive] = useState(false)
  const [simulationConfig, setSimulationConfig] = useState<ScenarioConfig | null>(null)

  const handleLaunchScenario = (config: ScenarioConfig) => {
    setSimulationConfig(config)
    setSimulationActive(true)
  }

  const handleRunCustomSimulation = (nodes: CanvasNode[], connections: CanvasConnection[]) => {
    setSimulationConfig({
      id: "custom",
      name: "Custom Design",
      description: "User-designed topology",
      nodes,
      connections,
      supportsChaos: true,
    })
    setSimulationActive(true)
  }

  const handleExitSimulation = () => {
    setSimulationActive(false)
    setSimulationConfig(null)
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {simulationActive && simulationConfig ? (
            <SimulationView key="simulation" config={simulationConfig} onExit={handleExitSimulation} />
          ) : (
            <>
              {currentView === "scenarios" && <ScenarioLibrary key="scenarios" onLaunch={handleLaunchScenario} />}
              {currentView === "architect" && (
                <ArchitectStudio key="architect" onRunSimulation={handleRunCustomSimulation} />
              )}
              {currentView === "docs" && <Documentation key="docs" />}
            </>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
