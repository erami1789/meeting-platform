"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useMeeting } from "@/components/meeting-context"
import { useTimeBlocks } from "@/hooks/use-time-blocks"
import { Timer, Clock } from "lucide-react"

const TIME_BLOCK_OPTIONS = [
  { value: "15", label: "15-min blocks", description: "More granular scheduling", icon: "" },
  { value: "30", label: "30-min blocks", description: "Standard meeting blocks", icon: "" },
  { value: "60", label: "1-hour blocks", description: "Longer meeting blocks", icon: "" },
  { value: "120", label: "2-hour blocks", description: "Extended session blocks", icon: "" },
]

export function TimeBlockSelector() {
  const { meetingData, updateMeetingData } = useMeeting()
  const { getTimeBlockLabel } = useTimeBlocks()

  const handleTimeBlockChange = (blockSize: string) => {
    updateMeetingData({
      timeBlockSize: blockSize,
      selectedSlots: new Set(), // Clear existing selections when changing block size
    })
  }

  const currentTimeBlock = meetingData.timeBlockSize || "30"

  return (
    <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Timer className="h-5 w-5 text-blue-600" />
          Time Block Size
        </CardTitle>
        <CardDescription>
          Choose how granular your time slots should be. Changing this will clear your current selections.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {TIME_BLOCK_OPTIONS.map((option) => (
            <button
              key={option.value}
              className={`p-3 border rounded-lg cursor-pointer transition-all text-left ${
                currentTimeBlock === option.value
                  ? "border-blue-500 bg-blue-100 shadow-md ring-2 ring-blue-200"
                  : "border-gray-200 hover:border-blue-300 hover:bg-blue-50 bg-white"
              }`}
              onClick={() => handleTimeBlockChange(option.value)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{option.icon}</span>
                  <h4 className="font-medium text-sm">{option.label}</h4>
                </div>
                {currentTimeBlock === option.value && (
                  <Badge variant="default" className="bg-blue-600 text-xs">
                    Active
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{option.description}</p>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-blue-600" />
            <span className="font-medium">Currently using:</span>
            <span className="text-blue-700">{getTimeBlockLabel()}</span>
          </div>
          <Badge variant="outline" className="text-xs">
            {meetingData.selectedSlots.size} slots selected
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
