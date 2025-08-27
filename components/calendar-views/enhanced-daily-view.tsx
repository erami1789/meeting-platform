"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { useMeeting } from "@/components/meeting-context"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface EnhancedDailyViewProps {
  date: Date
}

export function EnhancedDailyView({ date }: EnhancedDailyViewProps) {
  const { isToday, isPastDate, isWeekend, formatDate } = useRealCalendar()
  const { handleSlotMouseDown, isSlotSelected } = useSlotSelection()
  const { generateTimeSlots, getTimeBlockLabel, timeBlockSize } = useTimeBlocks()
  const { meetingData } = useMeeting()

  const today = isToday(date)
  const past = isPastDate(date)
  const weekend = isWeekend(date)

  // Generate time slots based on selected time block size and availability range
  const timeSlots = generateTimeSlots(meetingData.availabilityStartHour, meetingData.availabilityEndHour)

  // Helper function to determine if it's a typical business hour
  const isBusinessHour = (timeString: string, index: number) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    return hour >= 9 && hour <= 17 // 9 AM to 5 PM
  }

  // Helper function to determine time period for styling
  const getTimePeriod = (timeString: string) => {
    const hour = new Date(`1970-01-01 ${timeString.split(" - ")[0] || timeString}`).getHours()
    if (hour >= 0 && hour < 6) return "late-night"
    if (hour >= 6 && hour < 12) return "morning"
    if (hour >= 12 && hour < 18) return "afternoon"
    if (hour >= 18 && hour < 22) return "evening"
    return "night"
  }

  return (
    <div className="space-y-4">
      {/* Date Header */}
      <div className="text-center">
        <div
          className={cn(
            "inline-flex items-center gap-3 p-4 rounded-lg border",
            today && "bg-blue-50 border-blue-200",
            past && "bg-gray-50 border-gray-200",
            weekend && !today && !past && "bg-orange-50 border-orange-200",
          )}
        >
          <div>
            <h3 className="text-2xl font-bold">{date.getDate()}</h3>
            <p className="text-sm text-muted-foreground">{formatDate(date, "day")}</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">{formatDate(date, "long")}</h2>
            <div className="flex gap-2 mt-1">
              {today && <Badge variant="default">Today</Badge>}
              {weekend && <Badge variant="secondary">Weekend</Badge>}
              {past && <Badge variant="outline">Past Date</Badge>}
              <Badge variant="outline" className="text-xs">
                {getTimeBlockLabel()}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {meetingData.availabilityStartHour}:00 - {meetingData.availabilityEndHour}:00 schedule
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Time Slots */}
      <div className="max-h-96 overflow-y-auto border rounded-lg">
        <div className="grid gap-1 p-2">
          {timeSlots.map((time, index) => {
            const selected = isSlotSelected(date, time, false)
            const businessHour = isBusinessHour(time, index)
            const timePeriod = getTimePeriod(time)
const creatorAvailable =
  meetingData.isJoining &&
  meetingData.creatorAvailableSlots?.has(
    `date_${date.toISOString().split("T")[0]}-${time}`
  )

            return (
              <button
                key={time}
                className={cn(
                  "text-left border rounded-lg transition-all duration-200 select-none",
                  timeBlockSize >= 60 ? "p-4" : "p-3",
                  past
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                    : "hover:bg-blue-50 cursor-pointer border-gray-200 hover:border-blue-300",
                  selected && !past && "bg-green-500 text-white border-green-500 hover:bg-green-600",
                  !selected && !past && businessHour && "bg-blue-50/30",
                  !selected && !past && weekend && "bg-orange-50/50",
                  !selected && !past && timePeriod === "late-night" && "bg-purple-50/30",
                  !selected && !past && timePeriod === "night" && "bg-indigo-50/30",
                  !selected && !past && creatorAvailable && "bg-orange-100",
                  "focus:outline-none focus:ring-2 focus:ring-blue-500",
                )}
                onMouseDown={() => !past && handleSlotMouseDown(date, time, false)}
                onDragStart={(e) => e.preventDefault()}
                disabled={past}
                title={past ? "Past time slot" : `Select ${time}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-sm md:text-base">{time}</span>
                    {timeBlockSize >= 60 && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {timeBlockSize === 60 ? "1 hour session" : "2 hour session"}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {selected && (
                      <Badge variant="secondary" className="text-xs bg-white/20">
                        Selected
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="text-center text-sm text-muted-foreground">
        {past ? (
          <p>This date is in the past and cannot be selected</p>
        ) : (
          <div>
            <p>Click and drag to select multiple time slots for your availability</p>
            <p className="text-xs mt-1">
              Currently using <strong>{getTimeBlockLabel()}</strong> - {timeSlots.length} available slots (
              {meetingData.availabilityStartHour}:00 - {meetingData.availabilityEndHour}:00 schedule)
            </p>
            <div className="flex justify-center gap-4 mt-2 text-xs">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-100 rounded"></div>
                Business Hours (9 AM - 5 PM)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-purple-100 rounded"></div>
                Late Night (12 AM - 6 AM)
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 bg-indigo-100 rounded"></div>
                Night (10 PM - 12 AM)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
