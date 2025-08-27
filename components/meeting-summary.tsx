"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CalendarDays, Clock, Users, MapPin, Copy, Check, Share2, Mail } from "lucide-react"
import { useState } from "react"
import { toast } from "@/hooks/use-toast"

interface MeetingSummaryProps {
  meetingData: any
  onBack: () => void
  onCreateAnother: () => void
}

export function MeetingSummary({ meetingData, onBack, onCreateAnother }: MeetingSummaryProps) {
  const [linkCopied, setLinkCopied] = useState(false)

  const copyMeetingLink = async () => {
    await navigator.clipboard.writeText(meetingData.link)
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
    toast({
      title: "Link copied!",
      description: "Meeting link has been copied to clipboard.",
    })
  }

  const formatSelectedSlots = () => {
    const slotsByDate: { [key: string]: string[] } = {}

    meetingData.selectedSlots.forEach((slotKey: string) => {
      if (slotKey.startsWith("date_")) {
        const parts = slotKey.split("_")[1].split("-")
        const dateStr = parts.slice(0, 3).join("-") // YYYY-MM-DD
        const time = parts.slice(3).join("-").trim() // The rest is the time string
        const date = new Date(dateStr)
        const dateKey = date.toLocaleDateString()

        if (!slotsByDate[dateKey]) {
          slotsByDate[dateKey] = []
        }
        slotsByDate[dateKey].push(time)
      } else if (slotKey.startsWith("recurring_")) {
        // This part was not in the original meeting-summary.tsx, but it's good to handle it
        // if meeting-summary ever needs to display recurring slots.
        const parts = slotKey.split("_")[1].split("-")
        const dayIndex = Number.parseInt(parts[0])
        const time = parts.slice(1).join("-").trim() // The rest is the time string

        // For meeting summary, we'll just add recurring slots to a generic "Recurring" category
        // or you might want to display them per day of week if the summary view changes.
        // For now, let's just ensure the time format is correct if it were to be displayed.
        // This part might need further adjustment depending on how you want to display recurring slots in the summary.
        // For simplicity, I'll assume meeting summary primarily shows date-specific slots for now,
        // but the time extraction logic is robust.
      }
    })

    return Object.entries(slotsByDate).map(([date, times]) => ({
      date,
      times: times.sort(),
    }))
  }

  const formattedSlots = formatSelectedSlots()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-green-600 mb-2">Meeting Created Successfully!</h1>
          <p className="text-muted-foreground">Your meeting has been set up and is ready to share</p>
        </div>

        {/* Meeting Details Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              {meetingData.title}
            </CardTitle>
            <CardDescription>Meeting ID: {meetingData.id}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{meetingData.duration} minutes</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Max {meetingData.maxParticipants} participants</span>
              </div>
              {meetingData.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{meetingData.location}</span>
                </div>
              )}
            </div>

            {/* Description */}
            {meetingData.description && (
              <div>
                <h4 className="font-medium mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">{meetingData.description}</p>
              </div>
            )}

            <Separator />

            {/* Meeting Link */}
            <div>
              <h4 className="font-medium mb-3">Meeting Link</h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-gray-50 rounded-lg border">
                  <code className="text-sm">{meetingData.link}</code>
                </div>
                <Button variant="outline" onClick={copyMeetingLink}>
                  {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <Separator />

            {/* Available Time Slots */}
            <div>
              <h4 className="font-medium mb-3">Available Time Slots</h4>
              <div className="space-y-3">
                {formattedSlots.map(({ date, times }) => (
                  <div key={date} className="border rounded-lg p-3">
                    <div className="font-medium text-sm mb-2">{date}</div>
                    <div className="flex flex-wrap gap-2">
                      {times.map((time) => (
                        <Badge key={time} variant="secondary" className="text-xs">
                          {time}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="outline" onClick={onBack} className="flex items-center gap-2 bg-transparent">
            <CalendarDays className="h-4 w-4" />
            Back to Home
          </Button>

          <Button variant="outline" className="flex items-center gap-2 bg-transparent">
            <Share2 className="h-4 w-4" />
            Share Meeting
          </Button>

          <Button variant="outline" className="flex items-center gap-2 bg-transparent">
            <Mail className="h-4 w-4" />
            Send Invitations
          </Button>

          <Button onClick={onCreateAnother} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Create Another Meeting
          </Button>
        </div>
      </div>
    </div>
  )
}
