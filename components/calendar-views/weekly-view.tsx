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

interface WeeklyViewProps {
  weekDates: Date[]
}

export function WeeklyView({ weekDates }: WeeklyViewProps) {
  const { DAYS } = useCalendarUtils()
  const { handleSlotMouseDown, handleSlotMouseEnter, handleMouseUp, isSlotSelected, setIsDragging } = useSlotSelection()

  return (
    <div onMouseUp={handleMouseUp} onMouseLeave={() => setIsDragging(false)}>
      <div className="grid grid-cols-8 gap-2 mb-4">
        <div className="font-medium text-sm text-gray-500">Time</div>
        {weekDates.map((date) => (
          <div key={date.toDateString()} className="text-center">
            <div className="font-medium text-sm">{DAYS[date.getDay()]}</div>
            <div className="text-xs text-gray-500">{date.getDate()}</div>
          </div>
        ))}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {TIME_SLOTS.map((time) => (
          <div key={time} className="grid grid-cols-8 gap-2 mb-1">
            <div className="text-xs text-gray-500 py-2">{time}</div>
            {weekDates.map((date) => {
              const selected = isSlotSelected(date, time)

              return (
                <button
                  key={`${date.toDateString()}-${time}`}
                  className={cn(
                    "h-8 border rounded transition-colors select-none",
                    selected ? "bg-green-500 border-green-500" : "bg-white hover:bg-gray-100 border-gray-200",
                  )}
                  onMouseDown={() => handleSlotMouseDown(date, time)}
                  onMouseEnter={() => handleSlotMouseEnter(date, time)}
                  onDragStart={(e) => e.preventDefault()}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
