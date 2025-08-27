"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMeeting } from "@/components/meeting-context"
import { toast } from "@/hooks/use-toast"
import { Calendar, Clock } from "lucide-react"

interface CreateMeetingTabProps {
  onNavigateToAvailability: () => void
}

export function CreateMeetingTab({ onNavigateToAvailability }: CreateMeetingTabProps) {
  const [meetingTitle, setMeetingTitle] = useState("")
  const { createMeeting } = useMeeting()

  const handleCreateMeeting = () => {
    if (!meetingTitle.trim()) {
      toast({
        title: "Meeting title required",
        description: "Please enter a title for your meeting.",
        variant: "destructive",
      })
      return
    }

    createMeeting(meetingTitle)
    onNavigateToAvailability()

    toast({
      title: "Meeting created!",
      description: `Now set your availability for "${meetingTitle}"`,
    })
  }

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl flex items-center justify-center gap-2">
            <Calendar className="h-6 w-6 text-blue-600" />
            Create New Meeting
          </CardTitle>
          <CardDescription>Set up a new meeting and coordinate availability with participants</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="meeting-title">Meeting Title</Label>
            <Input
              id="meeting-title"
              placeholder="Enter meeting title..."
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              className="text-lg"
            />
          </div>

          <Button onClick={handleCreateMeeting} className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700">
            <Clock className="mr-2 h-5 w-5" />
            Create Meeting & Set Availability
          </Button>

          <div className="text-center text-sm text-muted-foreground">
            <p>Create your meeting and then select your available time slots using our interactive calendar</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
