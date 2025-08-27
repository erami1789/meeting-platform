"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useMeeting } from "@/components/meeting-context"
import { useRealCalendar } from "@/hooks/use-real-calendar"
import { Calendar, Clock, Users, ArrowLeft, ArrowRight, Eye, RefreshCw, CalendarDays } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface CreatorAvailabilitySlot {
  slot_type: "recurring" | "date"
  slot_date: string | null
  slot_day_of_week: number | null
  slot_time: string
}

interface MeetingPreviewPageProps {
  onNavigateToHome: () => void
  onNavigateToAvailability: () => void
}

// Helper to get a specific day of the current week
const getDayOfWeek = (date: Date, dayIndex: number) => {
  const d = new Date(date)
  const currentDay = d.getDay()
  const diff = dayIndex - currentDay
  d.setDate(d.getDate() + diff)
  return d
}

export function MeetingPreviewPage({ onNavigateToHome, onNavigateToAvailability }: MeetingPreviewPageProps) {
  const { meetingData, resetMeeting } = useMeeting()
  const { DAYS_FULL } = useRealCalendar()
  const [creatorAvailability, setCreatorAvailability] = useState<CreatorAvailabilitySlot[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Mock data for now - replace with actual API call
  useEffect(() => {
    const fetchCreatorAvailability = async () => {
      setIsLoading(true)
      try {
        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const today = new Date()
        const wednesday = getDayOfWeek(today, 3) // 3 for Wednesday
        const thursday = getDayOfWeek(today, 4) // 4 for Thursday

        // Mock date-specific data for Wednesday and Thursday of the current week
        const mockDateSpecificSlots: CreatorAvailabilitySlot[] = [
          {
            slot_date: wednesday.toISOString().split("T")[0], // YYYY-MM-DD
            slot_time: "9:00 AM - 10:00 AM",
            slot_type: "date",
            slot_day_of_week: wednesday.getDay(),
          },
          {
            slot_date: wednesday.toISOString().split("T")[0],
            slot_time: "10:00 AM - 11:00 AM",
            slot_type: "date",
            slot_day_of_week: wednesday.getDay(),
          },
          {
            slot_date: thursday.toISOString().split("T")[0],
            slot_time: "1:00 PM - 2:00 PM",
            slot_type: "date",
            slot_day_of_week: thursday.getDay(),
          },
          {
            slot_date: thursday.toISOString().split("T")[0],
            slot_time: "2:00 PM - 3:00 PM",
            slot_type: "date",
            slot_day_of_week: thursday.getDay(),
          },
        ]

        // For testing the user's specific scenario, we'll only use date-specific slots here.
        // In a real application, you would fetch this from your backend.
        setCreatorAvailability(mockDateSpecificSlots)
      } catch (err) {
        setError("Failed to load creator's availability")
        toast({
          title: "Error",
          description: "Could not load meeting creator's availability",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (meetingData.id) {
      fetchCreatorAvailability()
    }
  }, [meetingData.id])

  const handleGoBack = () => {
    resetMeeting()
    onNavigateToHome()
  }

  const handleContinueToAvailability = () => {
    toast({
      title: "Continue to mark your availability",
      description: "Now select your available time slots to join this meeting",
    })
    onNavigateToAvailability()
  }

  // Group and format the availability data
  const formatAvailabilityData = () => {
    const recurringSlots: { [key: number]: string[] } = {}
    const dateSpecificSlots: { [key: string]: string[] } = {}

    creatorAvailability.forEach((slot) => {
      if (slot.slot_type === "recurring" && slot.slot_day_of_week !== null) {
        if (!recurringSlots[slot.slot_day_of_week]) {
          recurringSlots[slot.slot_day_of_week] = []
        }
        recurringSlots[slot.slot_day_of_week].push(slot.slot_time)
      } else if (slot.slot_type === "date" && slot.slot_date) {
        if (!dateSpecificSlots[slot.slot_date]) {
          dateSpecificSlots[slot.slot_date] = []
        }
        dateSpecificSlots[slot.slot_date].push(slot.slot_time)
      }
    })

    // Sort times within each day
    Object.keys(recurringSlots).forEach((day) => {
      recurringSlots[Number.parseInt(day)].sort()
    })
    Object.keys(dateSpecificSlots).forEach((date) => {
      dateSpecificSlots[date].sort()
    })

    return { recurringSlots, dateSpecificSlots }
  }

  const { recurringSlots, dateSpecificSlots } = formatAvailabilityData()
  const hasRecurring = Object.keys(recurringSlots).length > 0
  const hasDateSpecific = Object.keys(dateSpecificSlots).length > 0

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <h3 className="text-lg font-medium mb-2">Loading Meeting Details</h3>
              <p className="text-muted-foreground">Fetching the creator's availability...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="border-red-200 bg-red-50">
            <CardContent className="text-center py-12">
              <div className="text-red-600 mb-4">
                <Calendar className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-red-800 mb-2">Unable to Load Meeting</h3>
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={handleGoBack} variant="outline">
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={handleGoBack} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold">Meeting Preview</h1>
            <p className="text-muted-foreground">Review the creator's availability before joining</p>
          </div>
          <div className="w-20" />
        </div>

        {/* Meeting Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Meeting: {meetingData.id}
            </CardTitle>
            <CardDescription>
              Here's when the meeting creator is available. Review these times before marking your own availability.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Meeting ID: {meetingData.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {creatorAvailability.length} available time slot{creatorAvailability.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Join this meeting</span>
              </div>
            </div>

            {/* Availability Type Indicators */}
            <div className="flex gap-2 mb-4">
              {hasRecurring && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <RefreshCw className="h-3 w-3" />
                  Weekly Recurring Schedule
                </Badge>
              )}
              {hasDateSpecific && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  Specific Dates
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Creator's Availability Display */}
        <div className="space-y-6">
          {/* Recurring Weekly Schedule */}
          {hasRecurring && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-green-600" />
                  Weekly Recurring Availability
                </CardTitle>
                <CardDescription>The creator is available during these times every week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {Object.keys(recurringSlots)
                    .map(Number)
                    .sort((a, b) => a - b)
                    .map((dayIndex) => (
                      <div key={dayIndex} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-lg flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            {DAYS_FULL[dayIndex]}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {recurringSlots[dayIndex].length} slot{recurringSlots[dayIndex].length !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {recurringSlots[dayIndex].map((time, index) => (
                            <Badge key={index} variant="secondary" className="text-sm">
                              {time}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Date-Specific Availability */}
          {hasDateSpecific && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5" />
                  Specific Date Availability
                </CardTitle>
                <CardDescription>The creator is available on these specific dates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {Object.keys(dateSpecificSlots)
                    .sort()
                    .map((date) => (
                      <div key={date} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-lg flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                            {new Date(date).toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </h4>
                          <Badge variant="outline" className="text-xs">
                            {dateSpecificSlots[date].length} slot{dateSpecificSlots[date].length !== 1 ? "s" : ""}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {dateSpecificSlots[date].map((time, index) => (
                            <Badge key={index} variant="secondary" className="text-sm">
                              {time}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* No Availability */}
          {!hasRecurring && !hasDateSpecific && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-yellow-800 mb-2">No Availability Set</h3>
                <p className="text-yellow-600">
                  The meeting creator hasn't set their availability yet. You can still join and mark your available
                  times.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <Separator className="my-8" />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="outline" onClick={handleGoBack} className="flex items-center gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>

          <Button
            onClick={handleContinueToAvailability}
            className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
            size="lg"
          >
            <ArrowRight className="h-4 w-4" />
            Continue to Mark My Availability
          </Button>
        </div>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-700 text-center">
            💡 <strong>Next Step:</strong> After reviewing the creator's schedule, you'll be able to select your own
            available times that overlap with theirs.
          </p>
        </div>
      </div>
    </div>
  )
}
