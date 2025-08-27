"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useMeeting } from "@/components/meeting-context"
import type { CalendarView } from "@/components/meeting-context"

export function CalendarViewSelector() {
  const { meetingData, updateMeetingData } = useMeeting()

  const handleViewChange = (value: string) => {
    if (meetingData.meetingType === "date-specific") {
      updateMeetingData({ calendarView: value as CalendarView })
    }
    // If it's a recurring meeting, the view is fixed to 'recurring-weekly'
    // No need to update calendarView if it's already 'recurring-weekly'
  }

  // Determine which tabs to show based on meetingType
  const showRecurringTab = meetingData.meetingType === "recurring"
  const showDateSpecificTabs = meetingData.meetingType === "date-specific"

  return (
    <div className="flex justify-center mb-6">
      <Tabs value={showRecurringTab ? "recurring-weekly" : meetingData.calendarView} onValueChange={handleViewChange}>
        <TabsList>
          {showDateSpecificTabs && (
            <>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </>
          )}
          {showRecurringTab && <TabsTrigger value="recurring-weekly">Recurring Weekly</TabsTrigger>}
        </TabsList>
      </Tabs>
    </div>
  )
}
