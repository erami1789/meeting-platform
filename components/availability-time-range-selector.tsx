"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useMeeting } from "@/components/meeting-context"
import { Clock } from "lucide-react"

// Generate hour options like "1 AM", "2 AM", ... "11 PM"
const generateHourOptions = () => {
  const options = []
  for (let i = 0; i < 24; i++) {
    const time = new Date()
    time.setHours(i, 0, 0, 0)
    options.push({
      value: i.toString(),
      label: time.toLocaleTimeString("en-US", { hour: "numeric", hour12: true }),
    })
  }
  return options
}

const HOUR_OPTIONS = generateHourOptions()

export function AvailabilityTimeRangeSelector() {
  const { meetingData, updateMeetingData } = useMeeting()

  if (meetingData.isJoining) {
    return null // Don't show anything for joiners
  }

  const handleStartTimeChange = (value: string) => {
    const newStartHour = parseInt(value)
    if (newStartHour >= meetingData.availabilityEndHour) {
      updateMeetingData({
        availabilityStartHour: newStartHour,
        availabilityEndHour: newStartHour + 1 > 23 ? 24 : newStartHour + 1,
      })
    } else {
      updateMeetingData({ availabilityStartHour: newStartHour })
    }
  }

  const handleEndTimeChange = (value: string) => {
    const newEndHour = parseInt(value)
    if (newEndHour <= meetingData.availabilityStartHour) {
      updateMeetingData({
        availabilityEndHour: newEndHour,
        availabilityStartHour: newEndHour - 1 < 0 ? 0 : newEndHour - 1,
      })
    } else {
      updateMeetingData({ availabilityEndHour: newEndHour })
    }
  }

  return (
    <Card className="mb-6 border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="h-4 w-4 text-purple-600" />
          Daily Availability Time Range
        </CardTitle>
        <CardDescription className="text-xs">
          Set the default start and end times for your daily availability.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start-time" className="text-xs">Start Time</Label>
            <Select value={meetingData.availabilityStartHour.toString()} onValueChange={handleStartTimeChange}>
              <SelectTrigger id="start-time" className="h-9 text-sm">
                <SelectValue placeholder="Start" />
              </SelectTrigger>
              <SelectContent>
                {HOUR_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="end-time" className="text-xs">End Time</Label>
            <Select value={meetingData.availabilityEndHour.toString()} onValueChange={handleEndTimeChange}>
              <SelectTrigger id="end-time" className="h-9 text-sm">
                <SelectValue placeholder="End" />
              </SelectTrigger>
              <SelectContent>
                {HOUR_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="text-sm text-muted-foreground text-center pt-2">
          Current Range:{" "}
          {HOUR_OPTIONS.find((o) => o.value === meetingData.availabilityStartHour.toString())?.label} –{" "}
          {HOUR_OPTIONS.find((o) => o.value === meetingData.availabilityEndHour.toString())?.label}
        </div>
      </CardContent>
    </Card>
  )
}
