"use client"

import type React from "react"

import { useState, useRef, useCallback, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Server,
  Network,
  HardDrive,
  Database,
  MonitorSpeaker,
  Trash2,
  Play,
  CheckCircle2,
  AlertCircle,
  Bot,
  Send,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { NodeType, CanvasNode, CanvasConnection, DragItem } from "@/lib/types"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"

interface ArchitectStudioProps {
  onRunSimulation: (nodes: CanvasNode[], connections: CanvasConnection[]) => void
}

const paletteItems: DragItem[] = [
  { type: "host", label: "Host Server" },
  { type: "switch", label: "FC Switch" },
  { type: "controller", label: "Controller" },
  { type: "ssd-array", label: "SSD Array" },
  { type: "hdd-array", label: "HDD Array" },
]

const nodeIcons: Record<NodeType, typeof Server> = {
  host: MonitorSpeaker,
  switch: Network,
  controller: Server,
  "ssd-array": Database,
  "hdd-array": HardDrive,
}

const nodeColors: Record<NodeType, string> = {
  host: "bg-san-indigo/20 border-san-indigo/50 text-san-indigo",
  switch: "bg-san-cyan/20 border-san-cyan/50 text-san-cyan",
  controller: "bg-san-success/20 border-san-success/50 text-san-success",
  "ssd-array": "bg-san-warning/20 border-san-warning/50 text-san-warning",
  "hdd-array": "bg-primary/20 border-primary/50 text-primary",
}

interface AIMessage {
  role: "assistant" | "user"
  content: string
}

export function ArchitectStudio({ onRunSimulation }: ArchitectStudioProps) {
  const [nodes, setNodes] = useState<CanvasNode[]>([])
  const [connections, setConnections] = useState<CanvasConnection[]>([])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [validated, setValidated] = useState<boolean | null>(null)
  const [aiMessages, setAiMessages] = useState<AIMessage[]>([
    {
      role: "assistant",
      content: "Hello! I'm your SAN design assistant. Drop components on the canvas and I'll help you identify issues.",
    },
  ])
  const [aiInput, setAiInput] = useState("")
  const canvasRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Small timeout to ensure DOM is updated before scrolling
    const timeoutId = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
    }, 100)
    return () => clearTimeout(timeoutId)
  }, [aiMessages])

  const handleDragStart = (e: React.DragEvent, item: DragItem) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item))
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const data = e.dataTransfer.getData("application/json")
      if (!data || !canvasRef.current) return

      const item: DragItem = JSON.parse(data)
      const rect = canvasRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      const newNode: CanvasNode = {
        id: `${item.type}-${Date.now()}`,
        type: item.type,
        x,
        y,
        label: item.label,
      }

      setNodes((prev) => [...prev, newNode])
      setValidated(null)

      // AI response
      if (nodes.length === 0) {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Great start! You've added a ${item.label}. Consider adding redundant paths for high availability.`,
          },
        ])
      }
    },
    [nodes.length],
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleNodeClick = (nodeId: string) => {
    if (connectingFrom) {
      if (connectingFrom !== nodeId) {
        const newConnection: CanvasConnection = {
          id: `conn-${Date.now()}`,
          from: connectingFrom,
          to: nodeId,
        }
        setConnections((prev) => [...prev, newConnection])
        setValidated(null)
      }
      setConnectingFrom(null)
    } else {
      setSelectedNode(selectedNode === nodeId ? null : nodeId)
    }
  }

  const handleStartConnect = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setConnectingFrom(nodeId)
  }

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId))
    setConnections((prev) => prev.filter((c) => c.from !== nodeId && c.to !== nodeId))
    setSelectedNode(null)
    setValidated(null)
  }

  const handleValidate = () => {
    const hasController = nodes.some((n) => n.type === "controller")
    const hasStorage = nodes.some((n) => n.type === "ssd-array" || n.type === "hdd-array")
    const hasHost = nodes.some((n) => n.type === "host")

    const isValid = hasController && hasStorage && hasHost && connections.length >= 2

    setValidated(isValid)

    if (!isValid) {
      const issues: string[] = []
      if (!hasHost) issues.push("No host servers")
      if (!hasController) issues.push("No storage controllers")
      if (!hasStorage) issues.push("No storage arrays")
      if (connections.length < 2) issues.push("Insufficient connections")

      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Design validation failed. Issues found: ${issues.join(", ")}. Please address these before running the simulation.`,
        },
      ])
    } else {
      // Check for single points of failure
      const controllerCount = nodes.filter((n) => n.type === "controller").length
      if (controllerCount === 1) {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "⚠️ Warning: I see a single point of failure. You have only one controller. Consider adding a redundant controller for high availability.",
          },
        ])
      } else {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "✅ Design validated successfully! Your topology looks good. Ready to run the simulation.",
          },
        ])
      }
    }
  }

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!aiInput.trim()) return

    const userQuery = aiInput
    setAiMessages((prev) => [...prev, { role: "user", content: userQuery }])
    setAiInput("")

    // Prepare topology for API
    const topology = {
      nodes: nodes.map(n => ({
        id: n.id,
        type: (n.type === "ssd-array" || n.type === "hdd-array") ? "disk" : n.type
      })),
      links: connections.map(c => [c.from, c.to]),
      params: { duration: 100, anomaly_enabled: false }
    }

    try {
      const response = await fetch("http://localhost:8000/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topology, user_query: userQuery }),
      })

      if (!response.ok) throw new Error("AI Service unavailable")

      const data = await response.json()

      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.analysis,
        },
      ])
    } catch (error) {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't reach the AI service. Please ensure the backend is running.",
        },
      ])
    }
  }

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId)
    return node ? { x: node.x, y: node.y } : null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-xl font-bold text-foreground">Architect Studio</h1>
          <p className="text-sm text-muted-foreground">Drag components to design your SAN topology</p>
        </div>
        <div className="flex items-center gap-2">
          {validated !== null && (
            <Badge variant={validated ? "default" : "destructive"} className="gap-1">
              {validated ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
              {validated ? "Valid" : "Invalid"}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Palette */}
        <div className="w-48 border-r border-border p-4 space-y-2 bg-secondary/30">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Components</p>
          {paletteItems.map((item) => {
            const Icon = nodeIcons[item.type]
            return (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handleDragStart(e, item)}
                className={cn(
                  "flex items-center gap-2 p-2.5 rounded-lg border cursor-grab active:cursor-grabbing transition-all",
                  nodeColors[item.type],
                  "hover:scale-105",
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            )
          })}
        </div>

        {/* Center Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={canvasRef}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => {
              setSelectedNode(null)
              setConnectingFrom(null)
            }}
            className="absolute inset-0 canvas-grid"
          >
            {/* Connection Lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {connections.map((conn) => {
                const from = getNodePosition(conn.from)
                const to = getNodePosition(conn.to)
                if (!from || !to) return null
                return (
                  <line
                    key={conn.id}
                    x1={from.x + 40}
                    y1={from.y + 20}
                    x2={to.x + 40}
                    y2={to.y + 20}
                    stroke="oklch(0.75 0.15 195)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )
              })}
            </svg>

            {/* Nodes */}
            {nodes.map((node) => {
              const Icon = nodeIcons[node.type]
              const isSelected = selectedNode === node.id
              const isConnecting = connectingFrom === node.id

              return (
                <motion.div
                  key={node.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    "absolute flex flex-col items-center justify-center w-20 h-14 rounded-lg border-2 cursor-pointer transition-all",
                    nodeColors[node.type],
                    isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                    isConnecting && "ring-2 ring-accent animate-pulse",
                  )}
                  style={{ left: node.x, top: node.y }}
                  onTap={(e) => {
                    handleNodeClick(node.id)
                  }}
                  drag
                  dragMomentum={false}
                  onDrag={(_, info) => {
                    setNodes((prev) =>
                      prev.map((n) => (n.id === node.id ? { ...n, x: n.x + info.delta.x, y: n.y + info.delta.y } : n)),
                    )
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium mt-0.5 truncate max-w-full px-1">
                    {node.label.split(" ")[0]}
                  </span>

                  {isSelected && (
                    <div
                      className="absolute -top-8 flex gap-1"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <Button
                        size="icon"
                        variant="secondary"
                        className="w-6 h-6"
                        onClick={(e) => handleStartConnect(node.id, e)}
                      >
                        <Network className="w-3 h-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="w-6 h-6"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteNode(node.id)
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </motion.div>
              )
            })}

            {/* Empty State */}
            {nodes.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Database className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Drag components here to build your topology</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right AI Panel */}
        <div className="w-96 border-l border-border flex flex-col bg-secondary/30 flex-shrink-0">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            <span className="font-medium text-sm text-foreground">AI Assistant</span>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden">
            <ScrollArea className="h-full w-full">
              <div className="space-y-3 p-4">
                {aiMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      "text-xs p-3 rounded-lg break-words",
                      msg.role === "assistant"
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-primary/20 text-foreground ml-4",
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-xs dark:prose-invert max-w-none break-words">
                        <ReactMarkdown
                          components={{
                            p: ({ node, ...props }) => (
                              <p className="mb-2 last:mb-0 break-words" {...props} />
                            ),
                            pre: ({ node, ...props }) => (
                              <div className="overflow-x-auto w-full my-2 bg-background/50 p-2 rounded-md max-w-full">
                                <pre className="whitespace-pre-wrap break-words" {...props} />
                              </div>
                            ),
                            code: ({ node, inline, ...props }) =>
                              inline ? (
                                <code className="bg-background/50 px-1 py-0.5 rounded break-words" {...props} />
                              ) : (
                                <code className="block bg-background/50 px-2 py-1 rounded break-words whitespace-pre-wrap" {...props} />
                              ),
                            ul: ({ node, ...props }) => (
                              <ul className="list-disc list-inside mb-2 space-y-1" {...props} />
                            ),
                            ol: ({ node, ...props }) => (
                              <ol className="list-decimal list-inside mb-2 space-y-1" {...props} />
                            ),
                            li: ({ node, ...props }) => (
                              <li className="break-words" {...props} />
                            ),
                            strong: ({ node, ...props }) => (
                              <strong className="font-semibold break-words" {...props} />
                            ),
                            em: ({ node, ...props }) => (
                              <em className="italic break-words" {...props} />
                            ),
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="break-words">{msg.content}</div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
          </div>

          <form onSubmit={handleAiSubmit} className="p-3 border-t border-border flex-shrink-0">
            <div className="flex gap-2">
              <Input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask about your design..."
                className="text-xs h-8 bg-input flex-1 min-w-0"
              />
              <Button type="submit" size="icon" className="h-8 w-8 shrink-0">
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-t border-border bg-secondary/30">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            Nodes: <span className="text-foreground font-mono">{nodes.length}</span>
          </span>
          <span>
            Connections: <span className="text-foreground font-mono">{connections.length}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleValidate} disabled={nodes.length === 0}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Validate Design
          </Button>
          <Button
            onClick={() => onRunSimulation(nodes, connections)}
            disabled={!validated}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <Play className="w-4 h-4 mr-2" />
            Run Simulation
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
