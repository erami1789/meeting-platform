"use client"

import { Card, CardContent } from "@/components/ui/card"
import { EnhancedDailyView } from "@/components/calendar-views/enhanced-daily-view"
import { EnhancedWeeklyView } from "@/components/calendar-views/enhanced-weekly-view"
import { EnhancedMonthlyView } from "@/components/calendar-views/enhanced-monthly-view"
import { RecurringWeeklyView } from "@/components/calendar-views/recurring-weekly-view"
import { useMeeting } from "@/components/meeting-context"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { useMemo } from "react" // Import useMemo

export function CalendarContainer() {
  const { meetingData } = useMeeting()
  const { getWeekDates, getMonthDays } = useRealCalendar()

  // Extract creator's available recurring days if joining a meeting
  const creatorAvailableRecurringDays = useMemo(() => {
    if (!meetingData.isJoining || !meetingData.creatorAvailableSlots) {
      return new Set<number>()
    }
    const days = new Set<number>()
    meetingData.creatorAvailableSlots.forEach((slotKey) => {
      if (slotKey.startsWith("recurring_")) {
        const dayIndexStr = slotKey.split("_")[1].split("-")[0]
        days.add(Number.parseInt(dayIndexStr))
      }
    })
    return days
  }, [meetingData.isJoining, meetingData.creatorAvailableSlots])

  return (
    <Card className="mb-6 shadow-sm">
      <CardContent className="p-6">
        {meetingData.calendarView === "daily" && <EnhancedDailyView date={meetingData.currentDate} />}
        {meetingData.calendarView === "weekly" && (
          <EnhancedWeeklyView weekDates={getWeekDates(meetingData.currentDate)} />
        )}
        {meetingData.calendarView === "monthly" && <EnhancedMonthlyView days={getMonthDays(meetingData.currentDate)} />}
        {meetingData.calendarView === "recurring-weekly" && (
          <RecurringWeeklyView creatorAvailableDays={creatorAvailableRecurringDays} />
        )}
      </CardContent>
    </Card>
  )
}
