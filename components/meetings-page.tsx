"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/auth/auth-context"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Calendar,
  Clock,
  Copy,
  Edit,
  Eye,
  Filter,
  LogIn,
  MapPin,
  MoreVertical,
  Search,
  Share2,
  Trash2,
  Users,
  UserPlus,
  Video,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface MeetingsPageProps {
  onNavigateToHome: () => void
}

export function MeetingsPage({ onNavigateToHome }: MeetingsPageProps) {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [selectedMeeting, setSelectedMeeting] = useState<string | null>(null)
  const [meetings, setMeetings] = useState<{ created: any[]; joined: any[] }>({
    created: [],
    joined: [],
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-300"
      case "completed":
        return "bg-gray-100 text-gray-700 border-gray-300"
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-300"
      default:
        return "bg-blue-100 text-blue-700 border-blue-300"
    }
  }

  const handleCopyLink = (meetingId: string) => {
    navigator.clipboard.writeText(`https://uroc.com/join/${meetingId}`)
    toast({
      title: "Link copied!",
      description: "Meeting link has been copied to clipboard.",
    })
  }

  const MeetingCard = ({ meeting, type }: { meeting: any; type: "created" | "joined" }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{meeting.title}</CardTitle>
              <Badge variant="outline" className={getStatusColor(meeting.status || "active")}>
                {meeting.status || "active"}
              </Badge>
              {type === "joined" && (
                <Badge variant="secondary" className="text-xs">
                  Joined
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm">{meeting.description || "No description"}</CardDescription>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {meeting.duration || 30} min
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                Max {meeting.participant_limit || "—"}
              </div>
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {meeting.location || "N/A"}
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedMeeting(meeting.id)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCopyLink(meeting.code)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy Link
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share2 className="mr-2 h-4 w-4" />
                Share Meeting
              </DropdownMenuItem>
              {type === "created" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Meeting
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite Participants
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Meeting
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Meeting Code:</span>
            <code className="bg-gray-100 px-2 py-1 rounded text-xs">{meeting.code}</code>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Created At:</span>
            <span>{new Date(meeting.created_at).toLocaleDateString()}</span>
          </div>
          {meeting.due_at && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Due By:</span>
              <span>{new Date(meeting.due_at).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )

  useEffect(() => {
    const fetchMeetings = async () => {
      if (!user?.id) return

      const res = await fetch("/api/meeting/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id }),
      })

      const result = await res.json()

      if (res.ok) {
        setMeetings(result)
      } else {
        toast({
          title: "Failed to fetch meetings",
          description: result.error || "Something went wrong.",
          variant: "destructive",
        })
      }
    }

    fetchMeetings()
  }, [user?.id])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Video className="h-8 w-8 text-blue-600" />
              My Meetings
            </h1>
            <p className="text-muted-foreground">Manage all your meetings in one place</p>
          </div>
          <Button onClick={onNavigateToHome} className="bg-blue-600 hover:bg-blue-700">
            <Calendar className="mr-2 h-4 w-4" />
            Create New Meeting
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search meetings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            className="border rounded px-3 py-2"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="created" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="created">
              Created by Me ({meetings.created.length})
            </TabsTrigger>
            <TabsTrigger value="joined">
              Joined Meetings ({meetings.joined.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="created" className="space-y-4">
            {meetings.created.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No meetings created yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first meeting to get started</p>
                  <Button onClick={onNavigateToHome}>Create Meeting</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {meetings.created.map((meeting) => (
                  <MeetingCard key={meeting.id} meeting={meeting} type="created" />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="joined" className="space-y-4">
            {meetings.joined.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No joined meetings</h3>
                  <p className="text-muted-foreground">You haven't joined any meetings yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {meetings.joined.map((meeting) => (
                  <MeetingCard key={meeting.id} meeting={meeting} type="joined" />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
