"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Search, Calendar, Users, Clock } from "lucide-react"

interface SearchResult {
  id: string
  title: string
  type: "meeting" | "participant" | "event"
  subtitle?: string
  icon: React.ComponentType<{ className?: string }>
}

const mockSearchResults: SearchResult[] = [
  {
    id: "1",
    title: "Team Standup",
    type: "meeting",
    subtitle: "Daily meeting with development team",
    icon: Calendar,
  },
  {
    id: "2",
    title: "John Doe",
    type: "participant",
    subtitle: "john.doe@example.com",
    icon: Users,
  },
  {
    id: "3",
    title: "Project Review",
    type: "event",
    subtitle: "Scheduled for tomorrow",
    icon: Clock,
  },
]

interface NavbarSearchProps {
  onSelect?: (result: SearchResult) => void
  placeholder?: string
}

export function NavbarSearch({ onSelect, placeholder = "Search meetings, people..." }: NavbarSearchProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const filteredResults = mockSearchResults.filter(
    (result) =>
      result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.subtitle?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleSelect = (result: SearchResult) => {
    onSelect?.(result)
    setOpen(false)
    setSearchQuery("")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full max-w-sm justify-start text-muted-foreground"
        >
          <Search className="mr-2 h-4 w-4" />
          {placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <Command>
          <CommandInput placeholder={placeholder} value={searchQuery} onValueChange={setSearchQuery} />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Meetings">
              {filteredResults
                .filter((result) => result.type === "meeting")
                .map((result) => {
                  const IconComponent = result.icon
                  return (
                    <CommandItem
                      key={result.id}
                      onSelect={() => handleSelect(result)}
                      className="flex items-center space-x-2"
                    >
                      <IconComponent className="h-4 w-4" />
                      <div className="flex-1">
                        <div className="font-medium">{result.title}</div>
                        {result.subtitle && <div className="text-sm text-muted-foreground">{result.subtitle}</div>}
                      </div>
                    </CommandItem>
                  )
                })}
            </CommandGroup>
            <CommandGroup heading="People">
              {filteredResults
                .filter((result) => result.type === "participant")
                .map((result) => {
                  const IconComponent = result.icon
                  return (
                    <CommandItem
                      key={result.id}
                      onSelect={() => handleSelect(result)}
                      className="flex items-center space-x-2"
                    >
                      <IconComponent className="h-4 w-4" />
                      <div className="flex-1">
                        <div className="font-medium">{result.title}</div>
                        {result.subtitle && <div className="text-sm text-muted-foreground">{result.subtitle}</div>}
                      </div>
                    </CommandItem>
                  )
                })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
