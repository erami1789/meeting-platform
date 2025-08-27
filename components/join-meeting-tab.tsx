"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMeeting } from "@/components/meeting-context"
import { toast } from "@/hooks/use-toast"
import { LogIn } from "lucide-react"

// Converts "9:30 AM" or "3:00 PM" to decimal hour (e.g. 9.5 or 15)
function parseTimeToDecimal(timeStr?: string): number {
  if (!timeStr || typeof timeStr !== "string") return 0
  const [time, modifier] = timeStr.trim().split(" ")
  const [h, m] = time.split(":").map(Number)
  let hour = h
  if (modifier === "PM" && hour < 12) hour += 12
  if (modifier === "AM" && hour === 12) hour = 0
  return hour + m / 60
}

// Computes the min start and max end across all slots, rounding outward
function extractHourRange(slots: any[]): { startHour: number; endHour: number } {
  const startHours = slots.map((s) => parseTimeToDecimal(s?.slot_time?.split(" - ")?.[0]))
  const endHours = slots.map((s) => parseTimeToDecimal(s?.slot_time?.split(" - ")?.[1]))
  return {
    startHour: Math.floor(Math.min(...startHours)),
    endHour: Math.ceil(Math.max(...endHours)),
  }
}

interface JoinMeetingTabProps {
  onNavigateToMeetingPreview: () => void
}

export function JoinMeetingTab({ onNavigateToMeetingPreview }: JoinMeetingTabProps) {
  const [meetingId, setMeetingId] = useState("")
  const { joinMeeting, updateMeetingData } = useMeeting()

  const processJoinResult = (result: any) => {
    const creatorSlotKeys = result.slots.map((slot: any) => {
      if (slot.slot_type === "recurring") {
        return `recurring_${slot.slot_day_of_week}-${slot.slot_time}`
      } else {
        // Fix: Construct date in local timezone to prevent off-by-one day issue
        const [year, month, day] = slot.slot_date.split("-").map(Number)
        const date = new Date(year, month - 1, day) // This creates the date in local time
        const yyyy = date.getFullYear()
        const mm = String(date.getMonth() + 1).padStart(2, "0")
        const dd = String(date.getDate()).padStart(2, "0")
        return `date_${yyyy}-${mm}-${dd}-${slot.slot_time}`
      }
    })

    joinMeeting({
      id: result.meeting.code,
      title: result.meeting.title,
      creatorId: result.meeting.created_by,
      selectedSlots: new Set(),
      creatorSlots: new Set(creatorSlotKeys),
      meetingType: result.meeting.meeting_type, // This is crucial for setting the correct view
    })

    const { startHour, endHour } = extractHourRange(result.slots)
    updateMeetingData({
      availabilityStartHour: startHour,
      availabilityEndHour: endHour,
    })

    toast({
      title: "Loaded meeting!",
      description: `You're previewing availability for ${result.meeting.title}`,
    })

    onNavigateToMeetingPreview()
  }

  const handleJoinMeeting = async () => {
    if (!meetingId.trim()) {
      toast({
        title: "Meeting ID required",
        description: "Please enter a valid meeting ID.",
        variant: "destructive",
      })
      return
    }

    const res = await fetch("/api/meeting/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: meetingId }),
    })
    const result = await res.json()

    if (!res.ok) {
      toast({
        title: "Meeting not found",
        description: result.error || "Please check your meeting ID.",
        variant: "destructive",
      })
      return
    }

    processJoinResult(result)
  }

  const handleQuickJoin = async (recentMeetingId: string) => {
    const res = await fetch("/api/meeting/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: recentMeetingId }),
    })
    const result = await res.json()

    if (!res.ok) {
      toast({
        title: "Meeting not found",
        description: result.error || "Please check the meeting ID.",
        variant: "destructive",
      })
      return
    }

    processJoinResult(result)
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <LogIn className="h-6 w-6 text-green-600" />
            Join Meeting
          </CardTitle>
          <CardDescription>Enter a meeting ID to view and select availability</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="meeting-id">Meeting ID</Label>
            <Input
              id="meeting-id"
              placeholder="Enter meeting ID..."
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value.toUpperCase())}
              className="text-lg font-mono text-center"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleJoinMeeting()
              }}
            />
          </div>

          <Button onClick={handleJoinMeeting} className="w-full h-12 text-lg bg-green-600 hover:bg-green-700">
            <LogIn className="mr-2 h-5 w-5" />
            Join Meeting
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>You’ll be shown the creator’s availability before choosing your own</p>
          </div>
        </CardContent>
      </Card>

      
    </div>
  )
}
