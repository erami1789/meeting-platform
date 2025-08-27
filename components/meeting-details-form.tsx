"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth/auth-context"
import { useMeeting } from "@/components/meeting-context"
import { toast } from "@/hooks/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Settings, Users, Clock, MapPin, ArrowLeft, ArrowRight, CalendarDays, RefreshCw } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group" // Import RadioGroup

const DURATIONS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1.5 hours" },
  { value: "120", label: "2 hours" },
  { value: "180", label: "3 hours" },
]

const PARTICIPANT_LIMITS = [
  { value: "5", label: "Up to 5 people" },
  { value: "10", label: "Up to 10 people" },
  { value: "15", label: "Up to 15 people" },
  { value: "20", label: "Up to 20 people" },
  { value: "25", label: "Up to 25 people" },
  { value: "50", label: "Up to 50 people" },
  { value: "100", label: "Up to 100 people" },
  { value: "unlimited", label: "Unlimited" },
]

interface MeetingDetailsFormProps {
  onContinueToAvailability: () => void
  onBack: () => void
}

export function MeetingDetailsForm({ onContinueToAvailability, onBack }: MeetingDetailsFormProps) {
  const { user } = useAuth()
  const { meetingData, updateMeetingData } = useMeeting()
  const [meetingDetails, setMeetingDetails] = useState({
    description: "",
    duration: "60",
    location: "",
    maxParticipants: "10",
    meetingType: meetingData.meetingType || "date-specific", // This is for recurring/date-specific
    meetingFormat: "in-person", // Renamed from meetingType
    timezone: "local",
    mustUsers: "", // comma-separated emails
    mustIncludeOnePerGroup: "", // newline-separated groups
    due_at: "",
    weekly_meetings_count: 1,
    is_group_forming: false, 
  })

  const handleInputChange = (field: string, value: string| boolean) => {
    setMeetingDetails((prev) => ({ ...prev, [field]: value }))
  }

  const handleContinue = async () => {
    // Update meeting context with details
    updateMeetingData({
      ...meetingDetails,
      // When continuing, ensure calendarView is set based on the chosen meetingType
      calendarView: meetingDetails.meetingType === "recurring" ? "recurring-weekly" : "daily",
    })

    if (!meetingData.title || !user?.id) {
      toast({
        title: "Missing info",
        description: "Title or user ID missing. Please go back and try again.",
        variant: "destructive",
      })
      return
    }

    const response = await fetch("/api/meeting/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: meetingData.title,
        description: meetingDetails.description,
        location: meetingDetails.location,
        duration: meetingDetails.duration,
        meeting_type: meetingDetails.meetingType,
        meeting_format: meetingDetails.meetingFormat,
        participant_limit: meetingDetails.maxParticipants,
        timezone: meetingDetails.timezone,
        created_by: user.id,
        code: meetingData.id,
        due_at: meetingDetails.due_at ? new Date(meetingDetails.due_at).toISOString() : null,
        weekly_meetings_count: Number(meetingDetails.weekly_meetings_count),
        is_group_forming: meetingDetails.is_group_forming,

        // 👇 Add these two new constraint fields
        must_join: meetingDetails.mustUsers
          .split(",")
          .map((email) => email.trim())
          .filter((email) => email !== ""),

        must_include_one_of: meetingDetails.mustIncludeOnePerGroup
          .split("\n")
          .map((line) =>
            line
              .split(",")
              .map((email) => email.trim())
              .filter((email) => email !== "")
          )
          .filter((group) => group.length > 0),
      }),
    })


    const result = await response.json()

    if (!response.ok) {
      toast({
        title: "Failed to create meeting",
        description: result.error || "Something went wrong",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Meeting created!",
      description: "Meeting details saved successfully.",
    })

    onContinueToAvailability()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">Meeting Details</h1>
            <p className="text-muted-foreground">Configure your meeting settings</p>
          </div>
          <div className="w-20" />
        </div>

        {/* Meeting Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              {meetingData.title}
            </CardTitle>
            <CardDescription>Meeting ID: {meetingData.id}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Meeting Type Selector */}
            <div className="space-y-2">
              <Label htmlFor="meetingType">Meeting Schedule Type</Label>
              <RadioGroup
                defaultValue={meetingDetails.meetingType}
                onValueChange={(value) => handleInputChange("meetingType", value)}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <Label
                  htmlFor="date-specific"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-blue-500"
                >
                  <RadioGroupItem id="date-specific" value="date-specific" className="sr-only" />
                  <CalendarDays className="mb-3 h-6 w-6 text-blue-600" />
                  <span className="block text-sm font-medium">Date-Specific Meeting</span>
                  <span className="block text-xs text-muted-foreground text-center mt-1">
                    Set availability for specific dates.
                  </span>
                </Label>
                <Label
                  htmlFor="recurring"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-green-500"
                >
                  <RadioGroupItem id="recurring" value="recurring" className="sr-only" />
                  <RefreshCw className="mb-3 h-6 w-6 text-green-600" />
                  <span className="block text-sm font-medium">Recurring Meeting</span>
                  <span className="block text-xs text-muted-foreground text-center mt-1">
                    Set availability for a weekly recurring schedule.
                  </span>
                </Label>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="due_at">Due Date (Optional)</Label>
              <Input
                id="due_at"
                type="date"
                value={meetingDetails.due_at}
                onChange={(e) => handleInputChange("due_at", e.target.value)}
              />
            </div>

            {/* Basic Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="duration">Meeting Duration</Label>
                <Select value={meetingDetails.duration} onValueChange={(value) => handleInputChange("duration", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DURATIONS.map((duration) => (
                      <SelectItem key={duration.value} value={duration.value}>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {duration.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Participant Limit</Label>
                <Select
                  value={meetingDetails.maxParticipants}
                  onValueChange={(value) => handleInputChange("maxParticipants", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PARTICIPANT_LIMITS.map((limit) => (
                      <SelectItem key={limit.value} value={limit.value}>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          {limit.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>             

              <div className="space-y-2">
                <Label htmlFor="meetingType">Meeting Type</Label>
                <Select
                  value={meetingDetails.meetingFormat} // Use meetingFormat
                  onValueChange={(value) => handleInputChange("meetingFormat", value)} // Update field name
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in-person">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        In-Person Meeting
                      </div>
                    </SelectItem>
                    <SelectItem value="virtual">
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        Virtual Meeting
                      </div>
                    </SelectItem>
                    <SelectItem value="hybrid">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Hybrid Meeting
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={meetingDetails.timezone} onValueChange={(value) => handleInputChange("timezone", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="local">Local Time</SelectItem>
                    <SelectItem value="utc">UTC</SelectItem>
                    <SelectItem value="est">Eastern Time (EST)</SelectItem>
                    <SelectItem value="cst">Central Time (CST)</SelectItem>
                    <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                    <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
<div className="space-y-2">
  <Label htmlFor="weekly_meetings_count">Number of Weekly Meetings</Label>
  <Input
    type="number"
    id="weekly_meetings_count"
    min={1}
    value={meetingDetails.weekly_meetings_count || 1}
    onChange={(e) => handleInputChange("weekly_meetings_count", e.target.value)}
  />
</div>
<div className="space-y-2">
  <Label htmlFor="is_group_forming" className="flex items-center gap-2">
    <input
      type="checkbox"
      id="is_group_forming"
      checked={meetingDetails.is_group_forming || false}
      onChange={(e) => handleInputChange("is_group_forming", e.target.checked)}
    />
    This meeting is for group forming
  </Label>
</div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="mustUsers">Must Join (comma-separated emails)</Label>
                <Textarea
                  id="mustUsers"
                  placeholder="user1@example.com, user2@example.com"
                  value={meetingDetails.mustUsers}
                  onChange={(e) => handleInputChange("mustUsers", e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mustIncludeOnePerGroup">
                  At Least One Per Group (one group per line)
                </Label>
                <Textarea
                  id="mustIncludeOnePerGroup"
                  placeholder={`group1@example.com, group2@example.com\ngroup3@example.com, group4@example.com`}
                  value={meetingDetails.mustIncludeOnePerGroup}
                  onChange={(e) => handleInputChange("mustIncludeOnePerGroup", e.target.value)}
                  rows={3}
                />
              </div>
            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="location">
                Location {meetingDetails.meetingFormat === "virtual" ? "(Meeting Link)" : "(Optional)"}
              </Label>
              <Input
                id="location"
                placeholder={
                  meetingDetails.meetingFormat === "virtual"
                    ? "Zoom link, Google Meet, etc."
                    : "Conference room, address, etc."
                }
                value={meetingDetails.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Meeting Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Add meeting agenda, notes, or instructions for participants..."
                value={meetingDetails.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                rows={4}
              />
            </div>
            </div>
          </CardContent>
        </Card>
        {/* Action Buttons */}
        <div className="flex justify-end">
          <Button onClick={handleContinue} className="bg-blue-600 hover:bg-blue-700" size="lg">
            Continue to Availability
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
        
      </div>
    </div>
  )
}
