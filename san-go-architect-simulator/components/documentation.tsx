"use client"

import { motion } from "framer-motion"
import { BookOpen, Layers, Cpu, HardDrive, Network, Shield } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const sections = [
  {
    icon: BookOpen,
    title: "Getting Started",
    description: "Introduction to SAN architecture concepts and the SANgo platform.",
  },
  {
    icon: Layers,
    title: "Topology Patterns",
    description: "Common SAN topologies including fabric, point-to-point, and arbitrated loop.",
  },
  {
    icon: Cpu,
    title: "Controllers",
    description: "Understanding storage controllers, caching strategies, and failover mechanisms.",
  },
  {
    icon: HardDrive,
    title: "Storage Tiers",
    description: "SSD vs HDD arrays, tiering policies, and performance characteristics.",
  },
  {
    icon: Network,
    title: "Fabric Configuration",
    description: "Fibre Channel zoning, ISLs, and multi-path I/O configuration.",
  },
  {
    icon: Shield,
    title: "High Availability",
    description: "Redundancy patterns, failover scenarios, and disaster recovery planning.",
  },
]

export function Documentation() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="h-full overflow-auto p-8"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Documentation</h1>
          <p className="text-muted-foreground mt-1">Reference materials for SAN architecture and simulation</p>
        </div>

        {/* Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((section, index) => {
            const Icon = section.icon
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="bg-card border-border hover:border-primary/30 transition-colors cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-secondary text-primary">
                        <Icon className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-base text-card-foreground">{section.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-muted-foreground text-sm">{section.description}</CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {/* Placeholder Content */}
        <Card className="mt-8 bg-secondary/30 border-border">
          <CardContent className="py-12 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">
              Full documentation content coming soon. Select a topic above to learn more.
            </p>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}
