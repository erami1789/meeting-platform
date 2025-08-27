"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useMeeting } from "@/components/meeting-context"
import { useAuth } from "@/components/auth/auth-context"
import { toast } from "@/hooks/use-toast"
import { Check, Copy } from "lucide-react"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { useRealCalendar } from "@/hooks/use-real-calendar"

export function AvailabilityActions() {
  const { meetingData, updateMeetingData } = useMeeting()
  const { user } = useAuth()
  console.log("✅ User object in AvailabilityActions:", user)
  const { timeBlockSize } = useTimeBlocks()
  const { DAYS_FULL } = useRealCalendar()

  const [linkCopied, setLinkCopied] = useState(false)
  const [availabilitySubmitted, setAvailabilitySubmitted] = useState(false)

  const handleClearAll = () => {
    updateMeetingData({ selectedSlots: new Set() })
    toast({
      title: "Availability cleared",
      description: "All selected time slots have been removed.",
    })
  }

  const formatSelectedSlotsForDB = () => {
    return Array.from(meetingData.selectedSlots).map((slotKey) => {
      if (slotKey.startsWith("date_")) {
        const parts = slotKey.split("_")[1].split("-")
        const date = parts.slice(0, 3).join("-")
        const time = parts.slice(3).join("-").replace(/_/g, "-").trim()

        return {
          slot_type: "date",
          slot_date: date,
          slot_day_of_week: null,
          slot_time: time,
        }
      } else if (slotKey.startsWith("recurring_")) {
        const parts = slotKey.split("_")[1].split("-")
        const dayIndex = parseInt(parts[0])
        const time = parts.slice(1).join("-").trim()

        return {
          slot_type: "recurring",
          slot_date: null,
          slot_day_of_week: dayIndex,
          slot_time: time,
        }
      }

      return null
    }).filter(Boolean)
  }

  const handleSubmitAvailability = async () => {
    if (!user || meetingData.selectedSlots.size === 0) {
      toast({
        title: "Missing info",
        description: "Please select time slots and make sure you're logged in.",
        variant: "destructive",
      })
      return
    }

    const slots = formatSelectedSlotsForDB()

    // ✅ Use correct API route depending on whether user is joining or creating
    const apiPath = meetingData.isJoining
      ? "/api/availability/join"
      : "/api/availability/create"

    const payload = meetingData.isJoining
      ? {
          code: meetingData.id,     // ✅ Public code when joining
          user_id: user.id,
          user_email: user.email,  
          slots,
        }
      : {
          meeting_id: meetingData.id, // UUID when creating
          user_id: user.id,
          slots,
        }

    const response = await fetch(apiPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      
    })

    const result = await response.json()

    if (!response.ok) {
      toast({
        title: "Failed to save availability",
        description: result.error || "Something went wrong.",
        variant: "destructive",
      })
      return
    }

    setAvailabilitySubmitted(true)

    toast({
      title: meetingData.isJoining ? "Availability submitted!" : "Meeting created successfully!",
      description: `${slots.length} time slots saved.`,
    })
  }

  const copyMeetingLink = async () => {
    const meetingLink = `localhost:3000/${meetingData.id}`
    await navigator.clipboard.writeText(meetingLink)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
    toast({
      title: "Link copied!",
      description: "Meeting link has been copied to clipboard.",
    })
  }

  const formatSelectedSlots = () => {
    const dateSlots: { [key: string]: string[] } = {}
    const recurringSlots: { [key: number]: string[] } = {}

    meetingData.selectedSlots.forEach((slotKey: string) => {
      if (slotKey.startsWith("date_")) {
        const [, dateTime] = slotKey.split("_")
        const [date, ...timeParts] = dateTime.split("-")
        const time = timeParts.join("-")
        const dateObj = new Date(date)

        const dateLabel = dateObj.toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        })

        if (!dateSlots[dateLabel]) dateSlots[dateLabel] = []
        dateSlots[dateLabel].push(time)
      } else if (slotKey.startsWith("recurring_")) {
        const [, dayTime] = slotKey.split("_")
        const [day, ...timeParts] = dayTime.split("-")
        const dayIndex = parseInt(day)
        const time = timeParts.join("-")

        if (!recurringSlots[dayIndex]) recurringSlots[dayIndex] = []
        recurringSlots[dayIndex].push(time)
      }
    })

    const formatted: { type: "date" | "recurring"; label: string; times: string[] }[] = []

    Object.entries(dateSlots).forEach(([label, times]) => {
      formatted.push({ type: "date", label, times: times.sort() })
    })

    Object.entries(recurringSlots).forEach(([indexStr, times]) => {
      const day = DAYS_FULL[parseInt(indexStr)]
      formatted.push({ type: "recurring", label: `Every ${day}`, times: times.sort() })
    })

    return formatted
  }

  const formattedSlots = formatSelectedSlots()

  if (availabilitySubmitted) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <Check className="h-5 w-5" />
            {meetingData.isJoining ? "Availability Submitted!" : "Meeting Created Successfully!"}
          </CardTitle>
          <CardDescription>
            {meetingData.isJoining
              ? "Your availability has been added to the meeting."
              : "Your meeting is ready to share with participants."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 p-3 bg-white rounded-lg border">
            <code className="flex-1 text-sm">localhost:3000/{meetingData.id}</code>
            <Button variant="outline" size="sm" onClick={copyMeetingLink}>
              {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          <Separator />
          <div>
            <h4 className="font-medium text-lg mb-3">Your Selected Time Slots</h4>
            {formattedSlots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No time slots were selected.</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {formattedSlots.map((entry, index) => (
                  <div key={index} className="border rounded-lg p-3 bg-white">
                    <div className="font-medium text-sm mb-2">{entry.label}</div>
                    <div className="flex flex-wrap gap-2">
                      {entry.times.map((time) => (
                        <Badge key={time} variant="secondary" className="text-xs">
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-sm">
            {meetingData.selectedSlots.size} time slots selected
          </Badge>
          <Button variant="outline" onClick={handleClearAll} disabled={meetingData.selectedSlots.size === 0}>
            Clear All
          </Button>
        </div>

        <Button onClick={handleSubmitAvailability} className="bg-green-600 hover:bg-green-700" size="lg">
          {meetingData.isJoining ? "Submit Availability" : "Create Meeting"}
        </Button>
      </div>
    </div>
  )
}
