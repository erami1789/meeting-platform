"use client"

import { Video } from "lucide-react"

export function Header() {
  return (
    <div className="text-center mb-12">
      <div className="flex items-center justify-center mb-4">
        <div className="bg-blue-600 p-3 rounded-full mr-3">
          <Video className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          MeetSpace
        </h1>
      </div>
      <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
        Connect with anyone, anywhere. Create meetings and coordinate schedules with ease.
      </p>
    </div>
  )
}
