"use client"

import { useState } from "react"
import { CalendarViewSelector } from "@/components/calendar-view-selector"
import { CalendarNavigation } from "@/components/calendar-navigation"
import { CalendarContainer } from "@/components/calendar-container"
import { AvailabilityActions } from "@/components/availability-actions"
import { MeetingDetailsForm } from "@/components/meeting-details-form"
import { useMeeting } from "@/components/meeting-context"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { TimeBlockSelector } from "@/components/time-block-selector"
import { AvailabilityTimeRangeSelector } from "@/components/availability-time-range-selector"

interface AvailabilityPageProps {
  onNavigateToHome: () => void
}

export function AvailabilityPage({ onNavigateToHome }: AvailabilityPageProps) {
  const { meetingData, resetMeeting } = useMeeting()
  const [showDetailsForm, setShowDetailsForm] = useState(!meetingData.isJoining)

  const handleBackToHome = () => {
    resetMeeting()
    onNavigateToHome()
  }

  const handleContinueToAvailability = () => {
    setShowDetailsForm(false)
  }

  const handleBackToDetails = () => {
    setShowDetailsForm(true)
  }

  if (showDetailsForm && !meetingData.isJoining) {
    return <MeetingDetailsForm onContinueToAvailability={handleContinueToAvailability} onBack={handleBackToHome} />
  }

  return (
    <div className="container mx-auto px-4 py-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={meetingData.isJoining ? handleBackToHome : handleBackToDetails}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {meetingData.isJoining ? "Back to Home" : "Back to Details"}
        </Button>
        <div className="text-center">
          <h1 className="text-2xl font-bold">
            {meetingData.isJoining ? `Join Meeting: ${meetingData.id}` : meetingData.title}
          </h1>
          <p className="text-muted-foreground">
            {meetingData.isJoining
              ? "Mark your availability for this meeting"
              : "Set your availability for this meeting"}
          </p>
          {meetingData.isJoining && (
            <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                You're joining an existing meeting. Select your available time slots below.
              </p>
            </div>
          )}
        </div>
        <div className="w-20" />
      </div>

      {/* Time Block Selector and Availability Time Range Selector - Both at the top */}
      <TimeBlockSelector />
      <AvailabilityTimeRangeSelector />

      {/* Calendar View Selector - Moved back to the top level, not in a sidebar */}
      <CalendarViewSelector />

      <div className="max-w-6xl mx-auto">
        <CalendarNavigation />
        <CalendarContainer />
        <AvailabilityActions />
      </div>
    </div>
  )
}
