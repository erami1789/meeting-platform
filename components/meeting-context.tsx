"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type CalendarView = "weekly" | "daily" | "monthly" | "recurring-weekly"
export type MeetingType = "recurring" | "date-specific" // New type for meeting schedule

interface MeetingData {
  id: string
  title: string
  isJoining: boolean
  selectedSlots: Set<string>
  currentDate: Date
  calendarView: CalendarView
  timeBlockSize?: string
  creatorId?: string
  participantId?: string
  code?: string
  creatorAvailableSlots?: Set<string>
  availabilityStartHour: number
  availabilityEndHour: number
  meetingType: MeetingType // Re-added this field
  mustJoin?: string[]
  mustIncludeOneOf?: string[]
  preferable?: string[]
}

interface MeetingContextType {
  meetingData: MeetingData
  updateMeetingData: (data: Partial<MeetingData>) => void
  createMeeting: (title: string) => void
  joinMeeting: (data: {
    id: string
    title: string
    creatorId?: string
    selectedSlots: Set<string>
    creatorSlots: Set<string>
    meetingType: MeetingType // Added meetingType to joinMeeting parameters
  }) => void
  resetMeeting: () => void
  updateCalendarDate: (date: Date) => void
}

const MeetingContext = createContext<MeetingContextType | undefined>(undefined)

const initialMeetingData: MeetingData = {
  id: "",
  title: "",
  isJoining: false,
  selectedSlots: new Set(),
  currentDate: new Date(),
  calendarView: "daily", // Changed default to daily
  timeBlockSize: "30",
  availabilityStartHour: 8,
  availabilityEndHour: 22,
  meetingType: "date-specific", // Added default meetingType
}

export function MeetingProvider({ children }: { children: ReactNode }) {
  const [meetingData, setMeetingData] = useState<MeetingData>(initialMeetingData)

  const updateMeetingData = (data: Partial<MeetingData>) => {
    setMeetingData((prev) => {
      const newMeetingData = { ...prev, ...data }

      // Logic to handle calendar view and slot clearing when meeting type changes
      if (data.meetingType && data.meetingType !== prev.meetingType) {
        newMeetingData.selectedSlots = new Set() // Clear slots if meeting type changes
        if (data.meetingType === "recurring") {
          newMeetingData.calendarView = "recurring-weekly" // Force recurring view
        } else {
          // If switching to date-specific, revert to a default date-based view
          if (prev.calendarView === "recurring-weekly") {
            newMeetingData.calendarView = "daily" // Or 'weekly', 'monthly' as a default
          }
        }
      }

      // Clear selected slots if availability time range changes
      if (data.availabilityStartHour !== undefined || data.availabilityEndHour !== undefined) {
        newMeetingData.selectedSlots = new Set()
      }

      return newMeetingData
    })
  }

  const createMeeting = (title: string) => {
    const id = Math.random().toString(36).substring(2, 12).toUpperCase()
    const creatorId = `user_${Math.random().toString(36).substring(2, 8)}`

    updateMeetingData({
      id,
      title,
      isJoining: false,
      selectedSlots: new Set(),
      creatorId,
      participantId: creatorId,
      // Keep default availabilityStartHour, availabilityEndHour, and meetingType
      // The meetingType will be set in MeetingDetailsForm
      calendarView: "daily", // Reset to daily when creating a new meeting
      meetingType: "date-specific", // Ensure this is set for new meetings
    })
  }

  const joinMeeting = ({
    id,
    title,
    creatorId,
    selectedSlots,
    creatorSlots,
    meetingType, // Destructure meetingType
  }: {
    id: string
    title: string
    creatorId?: string
    selectedSlots: Set<string>
    creatorSlots: Set<string>
    meetingType: MeetingType // Expect meetingType here
  }) => {
    const participantId = `user_${Math.random().toString(36).substring(2, 8)}`

    updateMeetingData({
      id,
      title,
      isJoining: true,
      selectedSlots,
      creatorId,
      participantId,
      creatorAvailableSlots: creatorSlots,
      meetingType, // Pass the received meetingType
      calendarView: meetingType === "recurring" ? "recurring-weekly" : "daily", // Set calendarView based on meetingType
    })
  }

  const resetMeeting = () => {
    setMeetingData(initialMeetingData)
  }

  const updateCalendarDate = (date: Date) => {
    setMeetingData((prev) => ({ ...prev, currentDate: new Date(date) }))
  }

  return (
    <MeetingContext.Provider
      value={{
        meetingData,
        updateMeetingData,
        createMeeting,
        joinMeeting,
        resetMeeting,
        updateCalendarDate,
      }}
    >
      {children}
    </MeetingContext.Provider>
  )
}

export function useMeeting() {
  const context = useContext(MeetingContext)
  if (context === undefined) {
    throw new Error("useMeeting must be used within a MeetingProvider")
  }
  return context
}
