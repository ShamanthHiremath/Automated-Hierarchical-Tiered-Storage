"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import type { ViewType } from "@/app/page"
import { Database, Layers, FileText, ChevronLeft, ChevronRight, Hexagon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface SidebarProps {
  currentView: ViewType
  onViewChange: (view: ViewType) => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const navItems = [
  { id: "scenarios" as ViewType, label: "Scenario Library", icon: Database },
  { id: "architect" as ViewType, label: "Architect Studio", icon: Layers },
  { id: "docs" as ViewType, label: "Documentation", icon: FileText },
]

export function Sidebar({ currentView, onViewChange, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className="relative flex flex-col h-full bg-sidebar border-r border-sidebar-border"
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20 text-primary">
            <Hexagon className="w-6 h-6" />
            <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-primary/30" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col"
            >
              <span className="text-sm font-bold tracking-tight text-foreground">SANgo</span>
              <span className="text-xs text-muted-foreground font-mono">Enterprise Twin</span>
            </motion.div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.id
            const Icon = item.icon

            const button = (
              <Button
                key={item.id}
                variant="ghost"
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full justify-start gap-3 h-11 px-3 transition-all",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground border border-primary/30"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50",
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", isActive && "text-primary")} />
                {!collapsed && <span className="truncate text-sm">{item.label}</span>}
                {isActive && !collapsed && (
                  <motion.div layoutId="activeIndicator" className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Button>
            )

            if (collapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  <TooltipContent side="right" className="bg-popover text-popover-foreground">
                    {item.label}
                  </TooltipContent>
                </Tooltip>
              )
            }

            return button
          })}
        </nav>

        {/* System Status */}
        {!collapsed && (
          <div className="px-4 py-3 border-t border-sidebar-border">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-2 h-2 rounded-full bg-san-success animate-pulse" />
              <span className="font-mono">System Online</span>
            </div>
          </div>
        )}

        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-sidebar border border-sidebar-border hover:bg-sidebar-accent z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </Button>
      </motion.aside>
    </TooltipProvider>
  )
}
