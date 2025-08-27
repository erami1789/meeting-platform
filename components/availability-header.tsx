"use client"

import { Button } from "@/components/ui/button"
import { useMeeting } from "@/components/meeting-context"
import { ArrowLeft } from "lucide-react"

interface AvailabilityHeaderProps {
  onNavigateToHome: () => void
}

export function AvailabilityHeader({ onNavigateToHome }: AvailabilityHeaderProps) {
  const { meetingData, resetMeeting } = useMeeting()

  const handleGoBack = () => {
    resetMeeting()
    onNavigateToHome()
  }

  return (
    <div className="flex items-center justify-between mb-8">
      <Button variant="ghost" onClick={handleGoBack} className="flex items-center gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      <div className="text-center">
        <h1 className="text-2xl font-bold">
          {meetingData.isJoining ? `Join Meeting: ${meetingData.id}` : meetingData.title}
        </h1>
        <p className="text-muted-foreground">
          {meetingData.isJoining ? "Mark your availability" : "Set your availability for this meeting"}
        </p>
      </div>
      <div className="w-20" />
    </div>
  )
}
