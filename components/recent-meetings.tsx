"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar } from "lucide-react"

const recentMeetings = [
  { id: "ABC123DEF4", title: "Team Standup", time: "2 hours ago", participants: 8 },
  { id: "XYZ789GHI0", title: "Client Presentation", time: "Yesterday", participants: 12 },
  { id: "QWE456RTY7", title: "Project Review", time: "3 days ago", participants: 6 },
]

export function RecentMeetings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Meetings</CardTitle>
        <CardDescription>Quickly rejoin your recent meetings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-blue-100 text-blue-600">
                    <Calendar className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{meeting.title}</p>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span>ID: {meeting.id}</span>
                    <Badge variant="secondary" className="text-xs">
                      {meeting.participants} participants
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">{meeting.time}</p>
                <Button variant="ghost" size="sm" className="mt-1">
                  Rejoin
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
