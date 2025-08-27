"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarDays, RefreshCw } from "lucide-react"
import { useRealCalendar } from "@/hooks/use-real-calendar"

interface CreatorAvailabilitySlot {
  slot_type: "recurring" | "date"
  slot_date: string | null
  slot_day_of_week: number | null
  slot_time: string
}

interface CreatorAvailabilityDisplayProps {
  availabilityData: CreatorAvailabilitySlot[]
}

export function CreatorAvailabilityDisplay({ availabilityData }: CreatorAvailabilityDisplayProps) {
  const { DAYS_FULL } = useRealCalendar()

  const isRecurring = availabilityData[0]?.slot_type === "recurring"

  if (isRecurring) {
    const recurringSlots: { [key: number]: string[] } = {}

    availabilityData.forEach((slot) => {
      const day = slot.slot_day_of_week!
      if (!recurringSlots[day]) recurringSlots[day] = []
      recurringSlots[day].push(slot.slot_time)
    })

    Object.keys(recurringSlots).forEach((key) => recurringSlots[Number(key)].sort())

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-green-600" />
            Weekly Recurring Availability
          </CardTitle>
          <CardDescription>This meeting repeats weekly on these days and times</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.keys(recurringSlots)
            .map(Number)
            .sort()
            .map((dayIndex) => (
              <div key={dayIndex} className="border rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{DAYS_FULL[dayIndex]}</span>
                  <Badge variant="outline">{recurringSlots[dayIndex].length} slots</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recurringSlots[dayIndex].map((time, i) => (
                    <Badge key={i} variant="secondary" className="text-sm">
                      {time}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    )
  }

  // If not recurring, treat as date-specific
  const dateSpecificSlots: { [key: string]: string[] } = {}

  availabilityData.forEach((slot) => {
    const date = slot.slot_date!
    if (!dateSpecificSlots[date]) dateSpecificSlots[date] = []
    dateSpecificSlots[date].push(slot.slot_time)
  })

  Object.keys(dateSpecificSlots).forEach((key) => dateSpecificSlots[key].sort())

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-blue-600" />
          Specific Date Availability
        </CardTitle>
        <CardDescription>This meeting uses hand-picked dates and times</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.keys(dateSpecificSlots)
          .sort()
          .map((date) => (
            <div key={date} className="border rounded-lg p-4">
              <div className="flex justify-between mb-2">
                <span className="font-medium">
                  {new Date(date).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <Badge variant="outline">{dateSpecificSlots[date].length} slots</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {dateSpecificSlots[date].map((time, i) => (
                  <Badge key={i} variant="secondary" className="text-sm">
                    {time}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
      </CardContent>
    </Card>
  )
}
