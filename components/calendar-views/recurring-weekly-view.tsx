"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { useMeeting } from "@/components/meeting-context"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface RecurringWeeklyViewProps {
  creatorAvailableDays?: Set<number>
}

export function RecurringWeeklyView({ creatorAvailableDays }: RecurringWeeklyViewProps) {
  const { DAYS_FULL } = useRealCalendar()
  const { handleSlotMouseDown, isSlotSelected } = useSlotSelection()
  const { generateTimeSlots, getTimeBlockLabel, timeBlockSize } = useTimeBlocks()
  const { meetingData } = useMeeting()

  // Generate time slots based on selected time block size and availability range
  const timeSlots = generateTimeSlots(meetingData.availabilityStartHour, meetingData.availabilityEndHour)

  // Helper function to determine time period for styling
  const getTimePeriod = (timeString: string) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    if (hour >= 0 && hour < 6) return "late-night"
    if (hour >= 6 && hour < 12) return "morning"
    else if (hour >= 12 && hour < 18) return "afternoon"
    else if (hour >= 18 && hour < 22) return "evening"
    return "night"
  }

  const isBusinessHour = (timeString: string) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    return hour >= 9 && hour <= 17 // 9 AM to 5 PM
  }

  // Filtered days based on creator's availability when joining, otherwise show all days for creator
  const daysToDisplay = DAYS_FULL.map((dayName, index) => ({ dayName, dayIndex: index })).filter(({ dayIndex }) => {
    if (meetingData.isJoining) {
      return creatorAvailableDays?.has(dayIndex)
    }
    return true // If not joining (user is creator), show all days
  })

  // Calculate grid columns dynamically for the header and time slots
  // The first column is for time labels, subsequent columns for days
  const gridTemplateColumns = `minmax(100px, 0.5fr) repeat(${daysToDisplay.length}, minmax(0, 1fr))`

  return (
    <div className="space-y-4">
      {/* Week Header with Day Names */}
      <div className="grid gap-2 mb-4" style={{ gridTemplateColumns }}>
        <div className="font-medium text-sm text-gray-500 p-2">
          <div>Time</div>
          <div className="text-xs text-muted-foreground mt-1">{getTimeBlockLabel()}</div>
          <div className="text-xs text-muted-foreground">
            {meetingData.availabilityStartHour}:00 - {meetingData.availabilityEndHour}:00
          </div>
        </div>
        {daysToDisplay.map(({ dayName, dayIndex }) => {
          const isWeekendDay = dayIndex === 0 || dayIndex === 6

          return (
            <div key={dayName} className="text-center">
              <div className={cn("p-2 rounded-lg transition-colors", isWeekendDay && "bg-orange-50 text-orange-600")}>
                <div className="font-medium text-sm">{dayName}</div>
                <div className="text-xs text-muted-foreground mt-1">Recurring</div>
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

              {/* Time Slots for each day of the week */}
              {daysToDisplay.map(({ dayName, dayIndex }) => {
                // Dummy date is still needed for `formatSlotKey` to get the correct day index
                const dummyDateForSlotKey = new Date()
                dummyDateForSlotKey.setDate(dummyDateForSlotKey.getDate() - dummyDateForSlotKey.getDay() + dayIndex)

                const selected = isSlotSelected(dummyDateForSlotKey, time, true)
                const isWeekendDay = dayIndex === 0 || dayIndex === 6
                const isCreatorSlot =
                  meetingData.isJoining &&
                  meetingData.creatorAvailableSlots?.has(`recurring_${dayIndex}-${time}`)

                return (
                  <button
                    key={`${dayIndex}-${time}`}
                    className={cn(
                      "border-r last:border-r-0 transition-all duration-200 select-none",
                      timeBlockSize >= 60 ? "h-16" : "h-12",
                      "hover:bg-blue-50 cursor-pointer",
                      selected && "bg-green-500 hover:bg-green-600 text-white",
                      !selected && isWeekendDay && "bg-orange-50/50",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset",
                      !selected && isCreatorSlot && "bg-orange-100",

                    )}
                    onMouseDown={() => handleSlotMouseDown(dummyDateForSlotKey, time, true)}
                    onDragStart={(e) => e.preventDefault()}
                    title={`Select ${dayName} at ${time}`}
                  >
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
            <div className="w-3 h-3 bg-orange-100 border border-orange-200 rounded"></div>
            <span>Creator's Available Slot</span>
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
