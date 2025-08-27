"use client"

import { useMeeting } from "@/components/meeting-context"

export function useSlotSelection() {
  const { meetingData, updateMeetingData } = useMeeting()

  const formatSlotKey = (date: Date, time: string, isRecurring: boolean): string => {
    const [year, month, day] = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ]
    const dateStr = `${year}-${month}-${day}`
    return isRecurring ? `recurring_${date.getDay()}-${time}` : `date_${dateStr}-${time}`
  }

  const parseTime = (str: string): number => {
    const [time, modifier] = str.trim().split(" ")
    let [hours, minutes] = time.split(":").map(Number)
    if (modifier === "PM" && hours < 12) hours += 12
    if (modifier === "AM" && hours === 12) hours = 0
    return hours * 60 + minutes
  }

  const overlaps = (a: string, b: string): boolean => {
    const [startA, endA] = a.split(" - ").map(parseTime)
    const [startB, endB] = b.split(" - ").map(parseTime)
    return startA < endB && startB < endA
  }

  const isSlotAllowed = (slotKey: string, time: string, isRecurring: boolean): boolean => {
    if (!meetingData.isJoining || !meetingData.creatorAvailableSlots) return true

    for (const key of meetingData.creatorAvailableSlots) {
      if (!key.startsWith(isRecurring ? "recurring_" : "date_")) continue

      const [_prefix, meta] = key.split("_")
      const parts = meta.split("-")
      const keyTime = parts.slice(-2).join("-") // supports times with "-"
      const keyBase = parts.slice(0, -2).join("-") // supports multi-part dates/days

      const sameSlotGroup = isRecurring
        ? slotKey.includes(`recurring_${keyBase}`)
        : slotKey.includes(`date_${keyBase}`)

      if (sameSlotGroup && overlaps(time, keyTime)) {
        return true
      }
    }

    return false
  }

  const handleSlotClick = (date: Date, time: string, isRecurring: boolean) => {
    const slotKey = formatSlotKey(date, time, isRecurring)
    if (!isSlotAllowed(slotKey, time, isRecurring)) return

    const newSelected = new Set(meetingData.selectedSlots)
    newSelected.has(slotKey) ? newSelected.delete(slotKey) : newSelected.add(slotKey)

    updateMeetingData({ selectedSlots: newSelected })
  }

  const isSlotSelected = (date: Date, time: string, isRecurring: boolean) => {
    return meetingData.selectedSlots.has(formatSlotKey(date, time, isRecurring))
  }

  return {
    handleSlotMouseDown: handleSlotClick, // reused directly
    isSlotSelected,
    formatSlotKey,
  }
}
