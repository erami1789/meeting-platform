"use client"

import { Card } from "@/components/ui/card"
import { Users, Clock, Calendar } from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Multiple Participants",
    description: "Coordinate with your team",
    color: "text-blue-600",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    description: "Find the best time for everyone",
    color: "text-green-600",
  },
  {
    icon: Calendar,
    title: "Multiple Views",
    description: "Daily, weekly, and monthly options",
    color: "text-purple-600",
  },
]

export function FeatureCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {features.map((feature) => {
        const IconComponent = feature.icon
        return (
          <Card key={feature.title} className="text-center p-4">
            <IconComponent className={`h-8 w-8 ${feature.color} mx-auto mb-2`} />
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </Card>
        )
      })}
    </div>
  )
}
