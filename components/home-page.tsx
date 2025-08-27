"use client"

import { CreateMeetingTab } from "@/components/create-meeting-tab"
import { JoinMeetingTab } from "@/components/join-meeting-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, LogIn } from "lucide-react"

interface HomePageProps {
  onNavigateToAvailability: () => void
  onNavigateToMeetingPreview: () => void
}

export function HomePage({ onNavigateToAvailability, onNavigateToMeetingPreview }: HomePageProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Meeting
            </TabsTrigger>
            <TabsTrigger value="join" className="flex items-center gap-2">
              <LogIn className="h-4 w-4" />
              Join Meeting
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create">
            <CreateMeetingTab onNavigateToAvailability={onNavigateToAvailability} />
          </TabsContent>

          <TabsContent value="join">
            <JoinMeetingTab onNavigateToMeetingPreview={onNavigateToMeetingPreview} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
