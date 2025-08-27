"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useMeeting } from "@/components/meeting-context"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { ChevronLeft, ChevronRight, Calendar, Home } from "lucide-react"

export function CalendarNavigation() {
  const { meetingData, updateCalendarDate } = useMeeting()
  const { navigateDate, getNavigationTitle, goToToday, today } = useRealCalendar()

  const handleNavigate = (direction: "prev" | "next") => {
    const newDate = navigateDate(meetingData.calendarView, direction, meetingData.currentDate)
    updateCalendarDate(newDate)
  }

  const handleGoToToday = () => {
    const todayDate = goToToday()
    updateCalendarDate(todayDate)
  }

  const isCurrentMonth =
    meetingData.currentDate.getMonth() === today.getMonth() &&
    meetingData.currentDate.getFullYear() === today.getFullYear()

  const isToday = meetingData.currentDate.toDateString() === today.toDateString()

  const isRecurringView = meetingData.calendarView === "recurring-weekly" // Check for new view

  return (
    <div className="flex items-center justify-between mb-6 p-4 bg-white rounded-lg border shadow-sm">
      <div className="flex items-center gap-3">
        {!isRecurringView && ( // Hide navigation buttons for recurring view
          <Button variant="outline" onClick={() => handleNavigate("prev")} className="hover:bg-blue-50">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}

        <div className="text-center min-w-[200px]">
          <h2 className="text-xl font-semibold">
            {getNavigationTitle(meetingData.calendarView, meetingData.currentDate)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {meetingData.calendarView === "monthly" && `${meetingData.currentDate.getFullYear()}`}
            {meetingData.calendarView === "weekly" && "Week View"}
            {meetingData.calendarView === "daily" && "Day View"}
            {isRecurringView && "Set your weekly recurring availability"} {/* Subtitle for new view */}
          </p>
        </div>

        {!isRecurringView && ( // Hide navigation buttons for recurring view
          <Button variant="outline" onClick={() => handleNavigate("next")} className="hover:bg-blue-50">
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {(!isCurrentMonth || !isToday) &&
          !isRecurringView && ( // Hide "Today" button for recurring view
            <Button variant="outline" onClick={handleGoToToday} className="flex items-center gap-2 bg-transparent">
              <Home className="h-4 w-4" />
              Today
            </Button>
          )}

        {!isRecurringView && ( // Hide date badge for recurring view
          <Badge variant="secondary" className="flex items-center gap-2">
            <Calendar className="h-3 w-3" />
            {today.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            })}
          </Badge>
        )}
      </div>
    </div>
  )
}
