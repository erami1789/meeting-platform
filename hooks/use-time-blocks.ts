"use client"

import { useMeeting } from "@/components/meeting-context"

export function useTimeBlocks() {
  const { meetingData } = useMeeting()

  // Get time block size from meeting data, default to 30 minutes
  const timeBlockSize = Number.parseInt(meetingData.timeBlockSize || "30")

  const generateTimeSlots = (startHour = 0, endHour = 24) => {
    const slots = []

    // For 2-hour blocks, we need to be more careful about the end time
    if (timeBlockSize === 120) {
      // 2-hour blocks: 12-2, 2-4, 4-6, 6-8, 8-10, 10-12, 12-2, 2-4, 4-6, 6-8, 8-10, 10-12
      for (let hour = startHour; hour < endHour; hour += 2) {
        const time = new Date()
        time.setHours(hour, 0, 0, 0)

        const timeString = time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })

        // Add the duration indicator for 2-hour blocks
        const endTime = new Date()
        endTime.setHours(hour + 2, 0, 0, 0)
        const endTimeString = endTime.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })

        slots.push(`${timeString} - ${endTimeString}`)
      }
    } else if (timeBlockSize === 60) {
      // 1-hour blocks: 12-1, 1-2, 2-3, etc.
      for (let hour = startHour; hour < endHour; hour++) {
        const time = new Date()
        time.setHours(hour, 0, 0, 0)

        const timeString = time.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })

        const endTime = new Date()
        endTime.setHours(hour + 1, 0, 0, 0)
        const endTimeString = endTime.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })

        slots.push(`${timeString} - ${endTimeString}`)
      }
    } else {
      // For 15-minute and 30-minute blocks
      for (let hour = startHour; hour < endHour; hour++) {
        const slotsPerHour = 60 / timeBlockSize

        for (let slot = 0; slot < slotsPerHour; slot++) {
          const minutes = slot * timeBlockSize

          const startTime = new Date()
          startTime.setHours(hour, minutes, 0, 0)

          const endTime = new Date(startTime)
          endTime.setMinutes(startTime.getMinutes() + timeBlockSize)

          const startTimeString = startTime.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
          const endTimeString = endTime.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })

          slots.push(`${startTimeString} - ${endTimeString}`)
        }
      }
    }

    return slots
  }

  const getTimeBlockLabel = () => {
    switch (timeBlockSize) {
      case 15:
        return "15-minute blocks"
      case 30:
        return "30-minute blocks"
      case 60:
        return "1-hour blocks"
      case 120:
        return "2-hour blocks"
      default:
        return "30-minute blocks"
    }
  }

  const getTimeBlockDescription = () => {
    switch (timeBlockSize) {
      case 15:
        return "More granular scheduling"
      case 30:
        return "Standard meeting blocks"
      case 60:
        return "Longer meeting blocks"
      case 120:
        return "Extended session blocks"
      default:
        return "Standard meeting blocks"
    }
  }

  return {
    timeBlockSize,
    generateTimeSlots,
    getTimeBlockLabel,
    getTimeBlockDescription,
  }
}
