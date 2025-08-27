"use client"

import { ChevronRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BreadcrumbItem {
  label: string
  href?: string
  onClick?: () => void
}

interface NavbarBreadcrumbProps {
  items: BreadcrumbItem[]
  className?: string
}

export function NavbarBreadcrumb({ items, className }: NavbarBreadcrumbProps) {
  return (
    <nav className={`flex items-center space-x-1 text-sm text-muted-foreground ${className}`}>
      <Button variant="ghost" size="sm" className="h-6 px-2">
        <Home className="h-3 w-3" />
      </Button>

      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-1">
          <ChevronRight className="h-3 w-3" />
          {item.onClick ? (
            <Button variant="ghost" size="sm" className="h-6 px-2 font-medium" onClick={item.onClick}>
              {item.label}
            </Button>
          ) : (
            <span className={index === items.length - 1 ? "font-medium text-foreground" : ""}>{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  )
}
