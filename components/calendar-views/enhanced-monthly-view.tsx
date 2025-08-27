"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { useMeeting } from "@/components/meeting-context"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface EnhancedMonthlyViewProps {
  days: (Date | null)[]
}

export function EnhancedMonthlyView({ days }: EnhancedMonthlyViewProps) {
  const { DAYS, isToday, isPastDate, isWeekend, formatDate } = useRealCalendar()
  const { updateMeetingData, updateCalendarDate } = useMeeting()
  const { isSlotSelected, setIsDragging } = useSlotSelection()
  const { generateTimeSlots } = useTimeBlocks()

  // Generate all time slots for counting (24-hour period)
  const allPossibleTimeSlots = generateTimeSlots()

  const handleDateClick = (date: Date) => {
    if (!isPastDate(date)) {
      // Switch to daily view and navigate to selected date
      updateMeetingData({ calendarView: "daily" })
      updateCalendarDate(new Date(date))
    }
  }

  return (
    <div onMouseUp={() => setIsDragging(false)} onMouseLeave={() => setIsDragging(false)} className="space-y-4">
      {/* Month Header */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {DAYS.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 py-3 border-b">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((date, index) => {
          if (!date) {
            return <div key={index} className="aspect-square" />
          }

          const today = isToday(date)
          const past = isPastDate(date)
          const weekend = isWeekend(date)

          // Filter selected slots for this specific date from all possible slots
          const selectedSlotsForDay = allPossibleTimeSlots.filter((time) => isSlotSelected(date, time, false)) // Pass false for not recurring
          const hasSlots = selectedSlotsForDay.length > 0

          // Categorize selected slots by time period (for the small dots)
          const slotsByPeriod = selectedSlotsForDay.reduce(
            (acc, time) => {
              const hour = new Date(`1970-01-01 ${time.split(" - ")[0] || time}`).getHours()
              if (hour >= 0 && hour < 6) acc.lateNight++
              else if (hour >= 6 && hour < 12) acc.morning++
              else if (hour >= 12 && hour < 18) acc.afternoon++
              else if (hour >= 18 && hour < 22) acc.evening++
              else acc.night++
              return acc
            },
            { morning: 0, afternoon: 0, evening: 0, night: 0, lateNight: 0 },
          )

          return (
            <TooltipProvider key={date.toDateString()}>
              <Tooltip delayDuration={100}>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "aspect-square border rounded-lg p-2 transition-all duration-200 hover:shadow-md",
                      past
                        ? "bg-gray-50 border-gray-200 cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:bg-blue-50 hover:border-blue-300",
                      today && "border-blue-500 bg-blue-50",
                      weekend && !today && !past && "bg-orange-50 border-orange-200",
                      hasSlots && "bg-green-50 border-green-300",
                    )}
                    onClick={() => handleDateClick(date)}
                    title={past ? "Past date" : `${formatDate(date, "long")} - Click to view day`}
                  >
                    <div className="h-full flex flex-col">
                      {/* Date Number */}
                      <div
                        className={cn(
                          "text-sm font-medium mb-1",
                          today && "text-blue-700",
                          past && "text-gray-400",
                          weekend && !today && !past && "text-orange-600",
                        )}
                      >
                        {date.getDate()}
                      </div>

                      {/* Badges and Indicators */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          {today && (
                            <Badge variant="default" className="text-xs">
                              Today
                            </Badge>
                          )}
                          {weekend && !today && (
                            <Badge variant="secondary" className="text-xs">
                              Weekend
                            </Badge>
                          )}
                        </div>

                        {/* Selected Slots Indicator */}
                        {hasSlots && (
                          <div className="mt-auto space-y-1">
                            <Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-300">
                              {selectedSlotsForDay.length} slot{selectedSlotsForDay.length !== 1 ? "s" : ""}
                            </Badge>

                            {/* Time period indicators */}
                            <div className="flex flex-wrap gap-1">
                              {slotsByPeriod.morning > 0 && (
                                <div
                                  className="w-2 h-2 bg-yellow-400 rounded-full"
                                  title={`${slotsByPeriod.morning} morning slots`}
                                ></div>
                              )}
                              {slotsByPeriod.afternoon > 0 && (
                                <div
                                  className="w-2 h-2 bg-blue-400 rounded-full"
                                  title={`${slotsByPeriod.afternoon} afternoon slots`}
                                ></div>
                              )}
                              {slotsByPeriod.evening > 0 && (
                                <div
                                  className="w-2 h-2 bg-orange-400 rounded-full"
                                  title={`${slotsByPeriod.evening} evening slots`}
                                ></div>
                              )}
                              {slotsByPeriod.night > 0 && (
                                <div
                                  className="w-2 h-2 bg-indigo-400 rounded-full"
                                  title={`${slotsByPeriod.night} night slots`}
                                ></div>
                              )}
                              {slotsByPeriod.lateNight > 0 && (
                                <div
                                  className="w-2 h-2 bg-purple-400 rounded-full"
                                  title={`${slotsByPeriod.lateNight} late night slots`}
                                ></div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </TooltipTrigger>
                {hasSlots &&
                  !past && ( // Only show tooltip if there are slots and it's not a past date
                    <TooltipContent className="p-2 max-w-xs">
                      <h5 className="font-semibold text-sm mb-1">{formatDate(date, "long")}</h5>
                      <p className="text-xs text-muted-foreground mb-2">Selected Slots:</p>
                      <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
                        {selectedSlotsForDay.map((slot, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {slot}
                          </Badge>
                        ))}
                      </div>
                    </TooltipContent>
                  )}
              </Tooltip>
            </TooltipProvider>
          )
        })}
      </div>

      {/* Month Summary */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium mb-2">Month Overview - 24-Hour Schedule</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
            <span>Today</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-50 border border-orange-200 rounded"></div>
            <span>Weekends</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-50 border border-green-300 rounded"></div>
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-50 border border-gray-200 rounded"></div>
            <span>Past Dates</span>
          </div>
        </div>

        {/* Time period legend */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs mb-2">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            <span>Morning (6-12)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span>Afternoon (12-6)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
            <span>Evening (6-10)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
            <span>Night (10-12)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
            <span>Late Night (12-6)</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Click on any date to view and edit time slots for that day. Colored dots show availability by time period.
        </p>
      </div>
    </div>
  )
}
