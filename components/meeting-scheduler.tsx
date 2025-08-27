"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CalendarDays, Clock, Users, MapPin, ChevronLeft, ChevronRight, Copy, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const TIME_SLOTS = [
  "8:00 AM",
  "8:30 AM",
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
]

const DURATIONS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1.5 hours" },
  { value: "120", label: "2 hours" },
]

interface MeetingSchedulerProps {
  onScheduleComplete: (meetingData: any) => void
  onBack: () => void
}

export function MeetingScheduler({ onScheduleComplete, onBack }: MeetingSchedulerProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set())
  const [meetingDetails, setMeetingDetails] = useState({
    title: "",
    description: "",
    duration: "60",
    location: "",
    maxParticipants: "10",
  })
  const [schedulerView, setSchedulerView] = useState<"calendar" | "details">("calendar")
  const [generatedLink, setGeneratedLink] = useState("")
  const [linkCopied, setLinkCopied] = useState(false)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    return days
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + (direction === "next" ? 1 : -1))
      return newDate
    })
  }

  const formatSlotKey = (date: Date, time: string) => {
    return `${date.toDateString()}-${time}`
  }

  const handleSlotToggle = (date: Date, time: string) => {
    const slotKey = formatSlotKey(date, time)
    const newSelected = new Set(selectedSlots)

    if (newSelected.has(slotKey)) {
      newSelected.delete(slotKey)
    } else {
      newSelected.add(slotKey)
    }

    setSelectedSlots(newSelected)
  }

  const handleCreateMeeting = () => {
    if (!meetingDetails.title.trim()) {
      toast({
        title: "Meeting title required",
        description: "Please enter a title for your meeting.",
        variant: "destructive",
      })
      return
    }

    if (selectedSlots.size === 0) {
      toast({
        title: "Time slots required",
        description: "Please select at least one available time slot.",
        variant: "destructive",
      })
      return
    }

    const meetingId = Math.random().toString(36).substring(2, 12).toUpperCase()
    const meetingLink = `https://meetspace.com/join/${meetingId}`

    setGeneratedLink(meetingLink)

    const meetingData = {
      id: meetingId,
      ...meetingDetails,
      selectedSlots: Array.from(selectedSlots),
      link: meetingLink,
      createdAt: new Date().toISOString(),
    }

    onScheduleComplete(meetingData)

    toast({
      title: "Meeting created successfully!",
      description: `Meeting "${meetingDetails.title}" has been created.`,
    })
  }

  const copyMeetingLink = async () => {
    if (generatedLink) {
      await navigator.clipboard.writeText(generatedLink)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
      toast({
        title: "Link copied!",
        description: "Meeting link has been copied to clipboard.",
      })
    }
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">Schedule New Meeting</h1>
            <p className="text-muted-foreground">Set up your meeting and choose available time slots</p>
          </div>
          <div className="w-20" />
        </div>

        <Tabs value={schedulerView} onValueChange={(value) => setSchedulerView(value as "calendar" | "details")}>
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="details" className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Meeting Details
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Available Times
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Meeting Information
                </CardTitle>
                <CardDescription>Provide details about your meeting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Meeting Title *</Label>
                    <Input
                      id="title"
                      placeholder="Enter meeting title..."
                      value={meetingDetails.title}
                      onChange={(e) => setMeetingDetails((prev) => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration</Label>
                    <Select
                      value={meetingDetails.duration}
                      onValueChange={(value) => setMeetingDetails((prev) => ({ ...prev, duration: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATIONS.map((duration) => (
                          <SelectItem key={duration.value} value={duration.value}>
                            {duration.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location (Optional)</Label>
                    <Input
                      id="location"
                      placeholder="Meeting room, Zoom link, etc."
                      value={meetingDetails.location}
                      onChange={(e) => setMeetingDetails((prev) => ({ ...prev, location: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxParticipants">Max Participants</Label>
                    <Select
                      value={meetingDetails.maxParticipants}
                      onValueChange={(value) => setMeetingDetails((prev) => ({ ...prev, maxParticipants: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 10, 15, 20, 25, 50, 100].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} participants
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Add meeting agenda, notes, or instructions..."
                    value={meetingDetails.description}
                    onChange={(e) => setMeetingDetails((prev) => ({ ...prev, description: e.target.value }))}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between items-center">
              <Badge variant="secondary" className="text-sm">
                {selectedSlots.size} time slots selected
              </Badge>
              <Button
                onClick={() => setSchedulerView("calendar")}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Clock className="h-4 w-4" />
                {selectedSlots.size === 0 ? "Select Available Times" : "Modify Time Slots"}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="calendar" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Select Available Time Slots
                    </CardTitle>
                    <CardDescription>Choose when you're available for this meeting</CardDescription>
                  </div>
                  <Badge variant="secondary" className="text-sm">
                    {selectedSlots.size} slots selected
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* Calendar Navigation */}
                <div className="flex items-center justify-between mb-6">
                  <Button variant="outline" onClick={() => navigateMonth("prev")}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <h3 className="text-xl font-semibold">
                    {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h3>
                  <Button variant="outline" onClick={() => navigateMonth("next")}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Calendar Grid */}
                <div className="space-y-4">
                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-2">
                    {DAYS.map((day) => (
                      <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Days */}
                  <div className="grid grid-cols-7 gap-2">
                    {days.map((date, index) => {
                      if (!date) {
                        return <div key={index} className="aspect-square" />
                      }

                      const isToday = date.toDateString() === today.toDateString()
                      const isPast = date < today && !isToday
                      const daySlots = TIME_SLOTS.filter((time) => selectedSlots.has(formatSlotKey(date, time))).length

                      return (
                        <div key={date.toDateString()} className="space-y-2">
                          <div
                            className={cn(
                              "aspect-square border rounded-lg p-2 text-center transition-colors",
                              isPast
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : "cursor-pointer hover:bg-gray-50",
                              isToday && "border-blue-500 bg-blue-50",
                              daySlots > 0 && "bg-green-50 border-green-300",
                            )}
                          >
                            <div className="text-sm font-medium">{date.getDate()}</div>
                            {daySlots > 0 && (
                              <div className="text-xs text-green-600 mt-1">
                                {daySlots} slot{daySlots !== 1 ? "s" : ""}
                              </div>
                            )}
                          </div>

                          {/* Time Slots for each day */}
                          {!isPast && (
                            <div className="space-y-1">
                              {TIME_SLOTS.slice(0, 6).map((time) => {
                                const slotKey = formatSlotKey(date, time)
                                const isSelected = selectedSlots.has(slotKey)

                                return (
                                  <button
                                    key={time}
                                    onClick={() => handleSlotToggle(date, time)}
                                    className={cn(
                                      "w-full text-xs py-1 px-2 rounded border transition-colors",
                                      isSelected
                                        ? "bg-green-500 text-white border-green-500"
                                        : "bg-white hover:bg-gray-100 border-gray-200",
                                    )}
                                  >
                                    {time}
                                  </button>
                                )
                              })}
                              {TIME_SLOTS.length > 6 && (
                                <div className="text-xs text-center text-muted-foreground">
                                  +{TIME_SLOTS.length - 6} more
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-6 flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedSlots(new Set())}
                      disabled={selectedSlots.size === 0}
                    >
                      Clear All
                    </Button>
                    <div className="text-sm text-muted-foreground">Click time slots to select your availability</div>
                  </div>
                  <Button onClick={() => setSchedulerView("details")} variant="outline">
                    Back to Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex justify-between items-center mt-8">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="flex items-center gap-2">
              <Users className="h-3 w-3" />
              Max {meetingDetails.maxParticipants} participants
            </Badge>
            {meetingDetails.location && (
              <Badge variant="outline" className="flex items-center gap-2">
                <MapPin className="h-3 w-3" />
                {meetingDetails.location}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-3">
            {generatedLink && (
              <div className="flex items-center gap-2">
                <Input value={generatedLink} readOnly className="w-64 text-sm" />
                <Button variant="outline" size="sm" onClick={copyMeetingLink}>
                  {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            )}

            <Button onClick={handleCreateMeeting} className="bg-green-600 hover:bg-green-700" size="lg">
              Create Meeting
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
