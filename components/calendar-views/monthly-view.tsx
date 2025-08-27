"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
import { useCalendarUtils } from "@/hooks/use-calendar-utils"
import { cn } from "@/lib/utils"

const TIME_SLOTS = [
  "6:00 AM",
  "7:00 AM",
  "8:00 AM",
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
  "7:00 PM",
  "8:00 PM",
  "9:00 PM",
  "10:00 PM",
  "11:00 PM",
]

interface MonthlyViewProps {
  days: (Date | null)[]
}

export function MonthlyView({ days }: MonthlyViewProps) {
  const { DAYS } = useCalendarUtils()
  const { isSlotSelected } = useSlotSelection()

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 mb-4">
        {DAYS.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((date, index) => {
          if (!date) {
            return <div key={index} className="aspect-square" />
          }

          // Count selected slots for this date
          const daySlots = TIME_SLOTS.filter((time) => isSlotSelected(date, time)).length

          const isToday = date.toDateString() === new Date().toDateString()

          return (
            <div
              key={date.toDateString()}
              className={cn(
                "aspect-square border rounded p-1 transition-colors",
                daySlots > 0 ? "bg-green-100 border-green-300" : "bg-white border-gray-200",
                isToday && "border-blue-500",
              )}
            >
              <div className="text-sm font-medium">{date.getDate()}</div>
              {daySlots > 0 && <div className="text-xs text-green-600 mt-1">{daySlots} slots</div>}
            </div>
          )
        })}
      </div>

      <div className="mt-4 text-sm text-gray-500 text-center">Click on individual days to set specific time slots</div>
    </div>
  )
}
