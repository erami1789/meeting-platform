"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { useMeeting } from "@/components/meeting-context"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface EnhancedWeeklyViewProps {
  weekDates: Date[]
}

export function EnhancedWeeklyView({ weekDates }: EnhancedWeeklyViewProps) {
  const { handleSlotMouseDown, isSlotSelected, formatSlotKey } = useSlotSelection()
  const { DAYS, isToday, isPastDate, isWeekend, formatDate } = useRealCalendar()
  const { generateTimeSlots, getTimeBlockLabel, timeBlockSize } = useTimeBlocks()
  const { meetingData } = useMeeting()

  // Generate time slots based on selected time block size and availability range
  const timeSlots = generateTimeSlots(meetingData.availabilityStartHour, meetingData.availabilityEndHour)

  // Helper function to determine time period for styling
  const getTimePeriod = (timeString: string) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    if (hour >= 0 && hour < 6) return "late-night"
    if (hour >= 6 && hour < 12) return "morning"
    if (hour >= 12 && hour < 18) return "afternoon"
    if (hour >= 18 && hour < 22) return "evening"
    return "night"
  }

  const isBusinessHour = (timeString: string) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    return hour >= 9 && hour <= 17 // 9 AM to 5 PM
  }

  // Filtered dates based on creator's availability when joining
  const displayedDates = weekDates.filter((date) => {
    if (meetingData.isJoining && meetingData.creatorAvailableSlots) {
      // Check if creator has ANY slot for this specific date
      return timeSlots.some((time) => meetingData.creatorAvailableSlots?.has(formatSlotKey(date, time, false)))
    }
    return true // If not joining (user is creator), show all days
  })

  // Calculate grid columns dynamically for the header and time slots
  // The first column is for time labels, subsequent columns for days
  const gridTemplateColumns = `minmax(100px, 0.5fr) repeat(${displayedDates.length}, minmax(0, 1fr))`

  return (
    <div>
      {/* Week Header with Dates */}
      <div className="grid gap-2 mb-4" style={{ gridTemplateColumns }}>
        <div className="font-medium text-sm text-gray-500 p-2">
          <div>Time</div>
          <div className="text-xs text-muted-foreground mt-1">{getTimeBlockLabel()}</div>
          <div className="text-xs text-muted-foreground">
            {meetingData.availabilityStartHour}:00 - {meetingData.availabilityEndHour}:00
          </div>
        </div>
        {displayedDates.map((date) => {
          const today = isToday(date)
          const past = isPastDate(date)
          const weekend = isWeekend(date)

          return (
            <div key={date.toDateString()} className="text-center">
              <div
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  today && "bg-blue-100 text-blue-700",
                  past && "text-gray-400",
                  weekend && !today && "bg-orange-50 text-orange-600",
                )}
              >
                <div className="font-medium text-sm">{DAYS[date.getDay()]}</div>
                <div className="text-lg font-bold">{date.getDate()}</div>
                <div className="text-xs">{formatDate(date, "short").split(" ")[0]}</div>
                {today && (
                  <Badge variant="secondary" className="text-xs mt-1">
                    Today
                  </Badge>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Time Slots Grid */}
      <div className="max-h-96 overflow-y-auto border rounded-lg">
        {timeSlots.map((time, timeIndex) => {
          const timePeriod = getTimePeriod(time)
          const businessHour = isBusinessHour(time)

          return (
            <div
              key={time}
              className={cn(
                `grid gap-2 border-b last:border-b-0`,
                timeIndex % 2 === 0 ? "bg-gray-50/50" : "bg-white",
                timePeriod === "late-night" && "bg-purple-50/20",
                timePeriod === "night" && "bg-indigo-50/20",
                businessHour && "bg-blue-50/20",
              )}
              style={{ gridTemplateColumns }}
            >
              {/* Time Label */}
              <div
                className={cn(
                  "text-xs text-gray-500 px-2 font-medium border-r flex flex-col justify-center",
                  timeBlockSize >= 60 ? "py-4" : "py-3",
                )}
              >
                <div className="font-medium">{time}</div>
              </div>

              {/* Time Slots for each day */}
              {displayedDates.map((date) => {
                const selected = isSlotSelected(date, time, false)
                const past = isPastDate(date)
                const weekend = isWeekend(date)
                const today = isToday(date)

                // Determine if this specific slot is available from the creator
                const isCreatorAvailableForSlot = meetingData.isJoining
                  ? meetingData.creatorAvailableSlots?.has(formatSlotKey(date, time, false))
                  : true

                const isDisabled = past || (meetingData.isJoining && !isCreatorAvailableForSlot)

                return (
                  <button
                    key={`${date.toDateString()}-${time}`}
                    className={cn(
                      "border-r last:border-r-0 transition-all duration-200 select-none",
                      timeBlockSize >= 60 ? "h-16" : "h-12",
                      isDisabled ? "bg-gray-100 cursor-not-allowed opacity-50" : "hover:bg-blue-50 cursor-pointer",
                      selected && !isDisabled && "bg-green-500 hover:bg-green-600 text-white",
                      !selected && !isDisabled && weekend && "bg-orange-50/50",
                      !selected && !isDisabled && today && "bg-blue-50/50",
                      !selected && isCreatorAvailableForSlot && meetingData.isJoining && "bg-orange-100",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset",
                    )}
                    onMouseDown={() => !isDisabled && handleSlotMouseDown(date, time, false)}
                    onDragStart={(e) => e.preventDefault()}
                    disabled={isDisabled}
                    title={
                      past
                        ? "Past time slot"
                        : !isCreatorAvailableForSlot && meetingData.isJoining
                          ? "Creator not available for this slot"
                          : `Select ${formatDate(date, "long")} at ${time}`
                    }
                  >
                    {/* Visual indicator for selected slots */}
                    {selected && (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full opacity-80"></div>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-100 rounded"></div>
          <span>Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded"></div>
          <span>Business Hours</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange-50 border border-orange-200 rounded"></div>
          <span>Weekend</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-50 border border-purple-200 rounded"></div>
          <span>Late Night</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-indigo-50 border border-indigo-200 rounded"></div>
          <span>Night</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          <span>Selected</span>
        </div>
        {meetingData.isJoining && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-100 border border-gray-200 rounded"></div>
            <span>Creator Unavailable</span>
          </div>
        )}
        {meetingData.isJoining && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-100 border border-gray-200 rounded"></div>
            <span>Creator Availability</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {getTimeBlockLabel()} ({timeSlots.length} slots)
          </Badge>
        </div>
      </div>
    </div>
  )
}
