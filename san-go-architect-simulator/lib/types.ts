export type NodeType = "host" | "switch" | "controller" | "ssd-array" | "hdd-array"

export interface CanvasNode {
  id: string
  type: NodeType
  x: number
  y: number
  label: string
}

export interface CanvasConnection {
  id: string
  from: string
  to: string
}

export interface SimulationParams {
  duration: number // Simulation duration in time units
  anomalyEnabled: boolean // Chaos mode / anomaly enabled
  iops?: number // Target IOPS
}

export interface ScenarioConfig {
  id: string
  name: string
  description: string
  nodes: CanvasNode[]
  connections: CanvasConnection[]
  supportsChaos: boolean
  iops?: number
  params?: SimulationParams // Optional custom parameters
}

export interface DragItem {
  type: NodeType
  label: string
}
