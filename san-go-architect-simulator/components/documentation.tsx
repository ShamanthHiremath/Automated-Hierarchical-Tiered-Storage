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
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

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
            const id = section.title.toLowerCase().replace(/\s+/g, "-")
            return (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card
                  className="bg-card border-border hover:border-primary/30 transition-colors cursor-pointer h-full hover:bg-secondary/10"
                  onClick={() => scrollToSection(id)}
                >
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

        {/* Detailed Content */}
        <div className="space-y-12 mt-12">
          {/* Getting Started */}
          <section id="getting-started" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <BookOpen className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">Getting Started</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  Welcome to the SAN Architect Simulator. This platform allows you to design, analyze, and simulate Storage Area Networks (SANs) in a risk-free environment.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <h3 className="font-medium text-foreground mb-2">1. Design</h3>
                    <p className="text-sm">Use the Architect Studio to drag and drop hosts, switches, and storage arrays to build your topology.</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <h3 className="font-medium text-foreground mb-2">2. Analyze</h3>
                    <p className="text-sm">Leverage our AI Assistant to validate your design against best practices and identify single points of failure.</p>
                  </div>
                  <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                    <h3 className="font-medium text-foreground mb-2">3. Simulate</h3>
                    <p className="text-sm">Run real-time 3D simulations to visualize data flow, latency, and failover scenarios.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Topology Patterns */}
          <section id="topology-patterns" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Layers className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">Topology Patterns</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  Understanding standard SAN topologies is crucial for designing robust storage networks.
                </p>
                <ul className="space-y-4 mt-2">
                  <li className="flex gap-3">
                    <span className="h-6 w-6 flex items-center justify-center rounded-full bg-accent/10 text-accent text-xs font-mono shrink-0">01</span>
                    <div>
                      <strong className="text-foreground block">Core-Edge Fabric</strong>
                      <p className="text-sm mt-1">A scalable design where servers connect to edge switches, which in turn connect to core switches attached to storage. Ideal for large enterprise environments.</p>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="h-6 w-6 flex items-center justify-center rounded-full bg-accent/10 text-accent text-xs font-mono shrink-0">02</span>
                    <div>
                      <strong className="text-foreground block">Collapsed Core</strong>
                      <p className="text-sm mt-1">Combines core and edge functions into a single switch layer. Cost-effective for small to medium deployments but less scalable.</p>
                    </div>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          {/* Controllers */}
          <section id="controllers" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Cpu className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">Controllers</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  Storage controllers are the brains of the SAN. They manage I/O requests, RAID logic, and caching.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="bg-secondary/30 p-4 rounded-lg border border-border">
                    <h3 className="font-medium text-foreground mb-2">Active-Active</h3>
                    <p className="text-sm">Both controllers process I/O simultaneously. If one fails, the other takes over the full load (potentially with reduced performance).</p>
                  </div>
                  <div className="bg-secondary/30 p-4 rounded-lg border border-border">
                    <h3 className="font-medium text-foreground mb-2">Active-Passive</h3>
                    <p className="text-sm">One controller handles I/O while the other stands by. Failover involves a brief pause as the passive controller takes ownership.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Storage Tiers */}
          <section id="storage-tiers" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <HardDrive className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">Storage Tiers</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  Tiering optimizes cost and performance by placing data on the appropriate media type.
                </p>
                <div className="space-y-3 mt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-20 text-xs font-mono py-1 px-2 bg-san-warning/20 text-san-warning rounded text-center shrink-0">Tier 0</div>
                    <div>
                      <strong className="text-foreground text-sm block">NVMe / SSD</strong>
                      <p className="text-xs mt-0.5">Ultra-low latency for mission-critical databases and high-frequency trading.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-20 text-xs font-mono py-1 px-2 bg-primary/20 text-primary rounded text-center shrink-0">Tier 1</div>
                    <div>
                      <strong className="text-foreground text-sm block">SAS SSD</strong>
                      <p className="text-xs mt-0.5">High performance for general virtualization and business apps.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-20 text-xs font-mono py-1 px-2 bg-secondary text-muted-foreground rounded text-center shrink-0">Tier 2</div>
                    <div>
                      <strong className="text-foreground text-sm block">NL-SAS / SATA</strong>
                      <p className="text-xs mt-0.5">High capacity, lower cost for backups, archives, and file shares.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Fabric Configuration */}
          <section id="fabric-configuration" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Network className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">Fabric Configuration</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  Proper fabric configuration ensures security and traffic isolation.
                </p>
                <div className="bg-secondary/30 p-4 rounded-lg border border-border">
                  <h3 className="font-medium text-foreground mb-2">Zoning</h3>
                  <p className="text-sm mb-2">
                    Zoning logically groups devices that are allowed to communicate. It prevents a faulty device from disrupting the entire fabric (RSCN storms).
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm ml-1 text-muted-foreground/80">
                    <li><strong>Hard Zoning:</strong> Port-based (Domain, Port).</li>
                    <li><strong>Soft Zoning:</strong> WWN-based (World Wide Name). Preferred for flexibility.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* High Availability */}
          <section id="high-availability" className="scroll-mt-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Shield className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold">High Availability</h2>
            </div>
            <Card>
              <CardContent className="p-6 space-y-4 text-muted-foreground">
                <p>
                  High Availability (HA) ensures your storage network remains accessible even during component failures.
                </p>
                <div className="bg-secondary/30 p-4 rounded-lg border border-border">
                  <h3 className="font-medium text-foreground flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-san-success" />
                    Best Practices
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-sm ml-1">
                    <li>Dual-fabric design (Fabric A / Fabric B) for physical isolation.</li>
                    <li>Multipath I/O (MPIO) software on hosts to manage redundant paths.</li>
                    <li>Redundant storage controllers with cache mirroring.</li>
                    <li>RAID configuration for disk-level redundancy.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </motion.div>
  )
}
