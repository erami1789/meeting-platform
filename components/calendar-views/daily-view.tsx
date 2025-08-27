"use client"

import { useSlotSelection } from "@/hooks/use-slot-selection"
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

interface DailyViewProps {
  date: Date
}

export function DailyView({ date }: DailyViewProps) {
  const { handleSlotMouseDown, handleSlotMouseEnter, handleMouseUp, isSlotSelected, setIsDragging } = useSlotSelection()

  return (
    <div className="space-y-2" onMouseUp={handleMouseUp} onMouseLeave={() => setIsDragging(false)}>
      <div className="text-center font-medium text-lg mb-4">
        {date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      </div>
      <div className="grid gap-1 max-h-96 overflow-y-auto">
        {TIME_SLOTS.map((time) => {
          const selected = isSlotSelected(date, time)

          return (
            <button
              key={time}
              className={cn(
                "p-3 text-left border rounded transition-colors select-none",
                selected ? "bg-green-500 text-white border-green-500" : "bg-white hover:bg-gray-100 border-gray-200",
              )}
              onMouseDown={() => handleSlotMouseDown(date, time)}
              onMouseEnter={() => handleSlotMouseEnter(date, time)}
              onDragStart={(e) => e.preventDefault()}
            >
              {time}
            </button>
          )
        })}
      </div>
    </div>
  )
}
