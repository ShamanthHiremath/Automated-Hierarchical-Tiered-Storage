"use client"

import { useState, useRef, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Text, Line, Environment } from "@react-three/drei"
import { ArrowLeft, Activity, Zap, AlertTriangle, Info, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import type { ScenarioConfig, CanvasNode, NodeType } from "@/lib/types"
import * as THREE from "three"

interface SimulationViewProps {
  config: ScenarioConfig
  onExit: () => void
}

// 3D Node Component
function Node3D({
  node,
  position,
  isHighlighted,
  isFailed,
}: {
  node: CanvasNode
  position: [number, number, number]
  isHighlighted?: boolean
  isFailed?: boolean
}) {
  const meshRef = useRef<THREE.Group>(null!)
  const glowRef = useRef<THREE.Mesh>(null!)

  const colors: Record<NodeType, string> = {
    host: "#6366f1",
    switch: "#22d3ee",
    controller: "#22c55e",
    "ssd-array": "#eab308",
    "hdd-array": "#8b5cf6",
  }

  const color = isFailed ? "#ef4444" : colors[node.type]

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1
      if (isHighlighted) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.02)
      }
    }
    if (glowRef.current && isHighlighted) {
      glowRef.current.scale.setScalar(1.2 + Math.sin(state.clock.elapsedTime * 2) * 0.1)
    }
  })

  const renderModel = () => {
    switch (node.type) {
      case "host":
        // 1U Server
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1, 0.2, 0.8]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Front Panel */}
            <mesh position={[0, 0, 0.41]}>
              <planeGeometry args={[0.9, 0.15]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Lights */}
            <mesh position={[-0.4, 0, 0.42]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshBasicMaterial color="#22c55e" />
            </mesh>
          </group>
        )
      case "switch":
        // Network Switch with ports
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1, 0.2, 0.6]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.5} />
            </mesh>
            {/* Ports */}
            {Array.from({ length: 8 }).map((_, i) => (
              <mesh key={i} position={[-0.35 + i * 0.1, 0, 0.31]}>
                <boxGeometry args={[0.06, 0.06, 0.02]} />
                <meshStandardMaterial color="#000000" />
              </mesh>
            ))}
          </group>
        )
      case "controller":
        // 2U Controller
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1, 0.4, 0.8]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Front Grille */}
            <mesh position={[0, 0, 0.41]}>
              <planeGeometry args={[0.95, 0.35]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            {/* Status Light */}
            <mesh position={[0.4, 0.1, 0.42]}>
              <circleGeometry args={[0.04, 16]} />
              <meshBasicMaterial color={isFailed ? "#ef4444" : "#22c55e"} />
            </mesh>
          </group>
        )
      case "ssd-array":
      case "hdd-array":
        // Storage Array with Drive Bays
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1, 0.6, 0.8]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
            </mesh>
            {/* Drive Bays */}
            {Array.from({ length: 12 }).map((_, i) => {
              const row = Math.floor(i / 4)
              const col = i % 4
              return (
                <mesh key={i} position={[-0.3 + col * 0.2, 0.15 - row * 0.15, 0.41]}>
                  <boxGeometry args={[0.15, 0.1, 0.02]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
              )
            })}
            {/* Active Lights (Random flicker) */}
            <mesh position={[0.4, 0.2, 0.42]}>
              <circleGeometry args={[0.02, 8]} />
              <meshBasicMaterial color="#eab308" />
            </mesh>
          </group>
        )
      default:
        return <boxGeometry args={[0.5, 0.5, 0.5]} />
    }
  }

  return (
    <group position={position}>
      {/* Glow effect */}
      {isHighlighted && (
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.8, 16, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.15} />
        </mesh>
      )}

      {/* Main node */}
      <group ref={meshRef}>
        {renderModel()}
      </group>

      {/* Label */}
      <Text
        position={[0, -0.6, 0]}
        fontSize={0.15}
        color="#94a3b8"
        anchorX="center"
        anchorY="top"
      >
        {node.label}
      </Text>

      {/* Status indicator */}
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshBasicMaterial color={isFailed ? "#ef4444" : "#22c55e"} />
      </mesh>
    </group>
  )
}

// Data Packet Particle
function DataPacket({
  start,
  end,
  speed,
  delay,
}: {
  start: [number, number, number]
  end: [number, number, number]
  speed: number
  delay: number
}) {
  const ref = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    if (ref.current) {
      const t = (state.clock.elapsedTime * speed + delay) % 1
      ref.current.position.lerpVectors(new THREE.Vector3(...start), new THREE.Vector3(...end), t)
      ref.current.scale.setScalar(0.8 + Math.sin(t * Math.PI) * 0.4)
    }
  })

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshBasicMaterial color="#22d3ee" />
    </mesh>
  )
}

// Connection Line with Particles
function Connection3D({
  from,
  to,
  particleCount = 3,
}: {
  from: [number, number, number]
  to: [number, number, number]
  particleCount?: number
}) {
  return (
    <group>
      <Line points={[from, to]} color="#334155" lineWidth={1.5} dashed dashSize={0.1} gapSize={0.05} />
      {Array.from({ length: particleCount }).map((_, i) => (
        <DataPacket key={i} start={from} end={to} speed={0.3 + Math.random() * 0.2} delay={i / particleCount} />
      ))}
    </group>
  )
}

// Latency Sparkline Component
function LatencySparkline({ chaosEnabled }: { chaosEnabled: boolean }) {
  const [data, setData] = useState<number[]>(Array(30).fill(2))

  useFrame(() => {
    if (Math.random() > 0.9) {
      setData((prev) => {
        const newData = [...prev.slice(1)]
        const baseLatency = chaosEnabled ? 15 : 2
        const variance = chaosEnabled ? 25 : 3
        newData.push(baseLatency + Math.random() * variance)
        return newData
      })
    }
  })

  const maxVal = Math.max(...data, 10)
  const points = data.map(
    (val, i) => [(i / (data.length - 1)) * 2 - 1, (val / maxVal) * 0.5 - 0.25, 0] as [number, number, number],
  )

  return (
    <group position={[0, 0, 0]}>
      <Line points={points} color={chaosEnabled ? "#ef4444" : "#22d3ee"} lineWidth={2} />
    </group>
  )
}

// Scene Component
function SimulationScene({
  config,
  chaosEnabled,
}: {
  config: ScenarioConfig
  chaosEnabled: boolean
}) {
  // Convert 2D positions to 3D with auto-scaling
  const nodePositions = useMemo(() => {
    if (config.nodes.length === 0) return {}

    // Calculate bounding box
    let minX = Infinity, maxX = -Infinity
    let minY = Infinity, maxY = -Infinity

    config.nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      maxX = Math.max(maxX, node.x)
      minY = Math.min(minY, node.y)
      maxY = Math.max(maxY, node.y)
    })

    const width = maxX - minX || 1
    const height = maxY - minY || 1
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2

    // Target view area (approx -5 to 5 horizontally)
    const targetWidth = 10
    const scale = Math.min(targetWidth / width, 6 / height) * 0.8 // 0.8 padding factor

    const positions: Record<string, [number, number, number]> = {}

    // Validate and calculate positions
    if (!config.nodes || config.nodes.length === 0) {
      return positions
    }

    config.nodes.forEach((node) => {
      // Ensure node has valid x and y coordinates
      const x = typeof node.x === 'number' && !isNaN(node.x) ? node.x : 3
      const y = typeof node.y === 'number' && !isNaN(node.y) ? node.y : 1

      // Transform to 3D coordinates using auto-scaling
      // Invert Y because screen Y is down, 3D Y is up
      positions[node.id] = [
        (x - centerX) * scale,
        -(y - centerY) * scale,
        0
      ]
    })
    return positions
  }, [config.nodes])

  // Find failed controller for chaos mode
  const failedControllerId = chaosEnabled ? config.nodes.find((n) => n.type === "controller")?.id : null

  return (
    <>
      <Environment preset="night" />
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#22d3ee" />

      {/* Grid floor */}
      <gridHelper args={[20, 40, "#1e293b", "#0f172a"]} position={[0, -2, 0]} />

      {/* Nodes */}
      {config.nodes.map((node) => (
        <Node3D
          key={node.id}
          node={node}
          position={nodePositions[node.id]}
          isHighlighted={node.type === "controller"}
          isFailed={node.id === failedControllerId}
        />
      ))}

      {/* Connections */}
      {config.connections.map((conn) => {
        const fromPos = nodePositions[conn.from]
        const toPos = nodePositions[conn.to]
        if (!fromPos || !toPos) return null

        // Reduce particles on failed connections
        const isFailed = conn.from === failedControllerId || conn.to === failedControllerId
        const particleCount = chaosEnabled && isFailed ? 0 : 3

        return <Connection3D key={conn.id} from={fromPos} to={toPos} particleCount={particleCount} />
      })}

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={3}
        maxDistance={15}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </>
  )
}

export function SimulationView({ config, onExit }: SimulationViewProps) {
  // Initialize chaos mode from custom params or default
  const initialChaosEnabled = config.params?.anomalyEnabled ?? false
  const [chaosEnabled, setChaosEnabled] = useState(initialChaosEnabled)
  const [visualPackets, setVisualPackets] = useState<Array<{ id: string, from: string, to: string }>>([])
  const wsRef = useRef<WebSocket | null>(null)

  // Get custom params or use defaults
  const simulationDuration = config.params?.duration ?? 100

  // Calculate failed connections when chaos mode is enabled
  const failedControllerId = chaosEnabled ? config.nodes.find((n) => n.type === "controller")?.id : null
  const failedConnections = useMemo(() => {
    if (!chaosEnabled || !failedControllerId) return { count: 0, nodes: [] }

    const failed = config.connections.filter(
      (conn) => conn.from === failedControllerId || conn.to === failedControllerId
    )
    const failedNodes = new Set<string>()
    config.connections.forEach((conn) => {
      if (conn.from === failedControllerId || conn.to === failedControllerId) {
        failedNodes.add(conn.from === failedControllerId ? conn.to : conn.from)
      }
    })
    return { count: failed.length, nodes: Array.from(failedNodes) }
  }, [chaosEnabled, failedControllerId, config.connections])

  useEffect(() => {
    // Connect to WebSocket
    const ws = new WebSocket("ws://localhost:8000/ws")
    wsRef.current = ws

    ws.onopen = () => {
      console.log("Connected to Simulation Backend")
      // Send INIT
      ws.send(JSON.stringify({
        type: "INIT",
        config: {
          nodes: config.nodes.map(n => ({ id: n.id, type: n.type })),
          links: config.connections.map(c => [c.from, c.to]),
          params: {
            duration: simulationDuration,
            anomaly_enabled: chaosEnabled && config.supportsChaos
          }
        }
      }))
    }

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      if (message.type === "UPDATE") {
        const events = message.data.events || []
        const newPackets = events
          .filter((e: any) => e.event === "packet_sent")
          .map((e: any) => ({
            id: `${e.source}-${e.target}-${e.time}-${Math.random()}`,
            from: e.source,
            to: e.target
          }))

        if (newPackets.length > 0) {
          setVisualPackets(prev => [...prev, ...newPackets])

          // Cleanup packets after animation
          setTimeout(() => {
            setVisualPackets(prev => prev.filter(p => !newPackets.find((np: any) => np.id === p.id)))
          }, 2000)
        }
      }
    }

    return () => {
      ws.close()
    }
  }, [config, chaosEnabled, simulationDuration])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className="absolute inset-0 bg-background"
    >
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 2, 8], fov: 50 }}
        className="w-full h-full"
        gl={{ antialias: true }}
        onCreated={({ camera }) => {
          // Ensure camera can see all nodes
          camera.lookAt(0, 0, 0)
        }}
      >
        <SimulationScene config={config} chaosEnabled={chaosEnabled} />
      </Canvas>

      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        {/* Back Button */}
        <Button variant="outline" onClick={onExit} className="gap-2 bg-background/80 backdrop-blur-sm border-border">
          <ArrowLeft className="w-4 h-4" />
          Exit Simulation
        </Button>

        <div className="flex items-center gap-2">
          {config.params && (
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30 gap-1.5 py-1.5 px-3">
              <Settings className="w-3 h-3" />
              Custom Config
            </Badge>
          )}
          <Badge className="bg-san-success/20 text-san-success border-san-success/30 gap-2 py-1.5 px-3">
            <Activity className="w-3 h-3 animate-pulse" />
            Simulation Active
          </Badge>
        </div>

        {/* Chaos Toggle */}
        {config.supportsChaos && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-background/80 backdrop-blur-sm border border-border">
            <AlertTriangle className={`w-4 h-4 ${chaosEnabled ? "text-destructive" : "text-muted-foreground"}`} />
            <Label htmlFor="chaos" className="text-sm text-foreground">
              Chaos Mode
            </Label>
            <Switch id="chaos" checked={chaosEnabled} onCheckedChange={setChaosEnabled} />
          </div>
        )}
      </div>

      {/* Bottom Right Latency Panel */}
      <div className="absolute bottom-4 right-4 w-64 h-32 rounded-lg bg-background/80 backdrop-blur-sm border border-border p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-muted-foreground">Latency (ms)</span>
          <Zap className={`w-3 h-3 ${chaosEnabled ? "text-destructive" : "text-accent"}`} />
        </div>
        <Canvas camera={{ position: [0, 0, 2] }} className="w-full h-16">
          <LatencySparkline chaosEnabled={chaosEnabled} />
        </Canvas>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>30s ago</span>
          <span>now</span>
        </div>
      </div>

      {/* Bottom Left Info Panel */}
      <div className="absolute bottom-4 left-4 px-4 py-3 rounded-lg bg-background/80 backdrop-blur-sm border border-border">
        <div className="text-sm font-medium text-foreground">{config.name}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{config.description}</div>
        <div className="flex flex-col gap-1 mt-2 text-xs">
          {(config.params?.iops ?? config.iops) && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Target IOPS:</span>
              <span className="font-mono text-accent">{(config.params?.iops ?? config.iops)?.toLocaleString()}</span>
            </div>
          )}
          {config.params && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Duration:</span>
              <span className="font-mono text-accent">{simulationDuration}s</span>
            </div>
          )}
        </div>
        {chaosEnabled && failedConnections.count > 0 && (
          <div className="flex items-start gap-2 mt-3 pt-3 border-t border-border">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-auto p-1 text-destructive hover:text-destructive">
                  <Info className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    <h4 className="font-semibold text-sm">Connection Failure Detected</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {failedConnections.count} connection{failedConnections.count > 1 ? 's' : ''} {failedConnections.count > 1 ? 'are' : 'is'} currently down due to controller failure in Chaos Mode.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Data packets cannot reach the affected node{failedConnections.nodes.length > 1 ? 's' : ''}: <span className="font-mono text-foreground">{failedConnections.nodes.join(", ")}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    This simulates a real-world failure scenario where traffic is disrupted until failover mechanisms activate.
                  </p>
                </div>
              </PopoverContent>
            </Popover>
            <div className="flex-1">
              <div className="text-xs text-destructive font-medium">
                {failedConnections.count} Connection{failedConnections.count > 1 ? 's' : ''} Failed
              </div>
              <div className="text-[10px] text-muted-foreground mt-0.5">
                Packets cannot reach affected nodes
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
