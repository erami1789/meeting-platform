"use client"

import { useState, useMemo, useCallback } from "react"

export type CalendarView = "weekly" | "daily" | "monthly" | "recurring-weekly" // Added new view type

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const DAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] // Added full day names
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

export function useRealCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Get current date info
  const today = useMemo(() => new Date(), [])

  // Calendar navigation that returns new dates instead of setting internal state
  const navigateDate = useCallback((view: CalendarView, direction: "prev" | "next", currentDate: Date) => {
    const newDate = new Date(currentDate)

    switch (view) {
      case "daily":
        newDate.setDate(currentDate.getDate() + (direction === "next" ? 1 : -1))
        break
      case "weekly":
        newDate.setDate(currentDate.getDate() + (direction === "next" ? 7 : -7))
        break
      case "monthly":
        newDate.setMonth(currentDate.getMonth() + (direction === "next" ? 1 : -1))
        break
      case "recurring-weekly": // No navigation for recurring view
        break
    }

    return newDate
  }, [])

  // Get week dates starting from Sunday
  const getWeekDates = useCallback((date: Date) => {
    const week = []
    const startOfWeek = new Date(date)
    const day = startOfWeek.getDay()
    startOfWeek.setDate(startOfWeek.getDate() - day)

    for (let i = 0; i < 7; i++) {
      const weekDate = new Date(startOfWeek)
      weekDate.setDate(startOfWeek.getDate() + i)
      week.push(weekDate)
    }
    return week
  }, [])

  // Get all days in current month with proper calendar layout
  const getMonthDays = useCallback((date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (Date | null)[] = []

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }

    return days
  }, [])

  // Get navigation title based on view and date
  const getNavigationTitle = useCallback(
    (view: CalendarView, currentDate: Date) => {
      switch (view) {
        case "daily":
          return formatDate(currentDate, "long")
        case "weekly":
          const weekStart = getWeekDates(currentDate)[0]
          const weekEnd = getWeekDates(currentDate)[6]
          return `${formatDate(weekStart)} - ${formatDate(weekEnd)}`
        case "monthly":
          return `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`
        case "recurring-weekly":
          return "Recurring Weekly Availability" // Title for new view
        default:
          return ""
      }
    },
    [getWeekDates],
  )

  // Return today's date
  const goToToday = useCallback(() => {
    return new Date()
  }, [])

  // Jump to specific date
  const goToDate = useCallback((date: Date) => {
    return new Date(date)
  }, [])

  // Check if date is today
  const isToday = useCallback(
    (date: Date) => {
      return date.toDateString() === today.toDateString()
    },
    [today],
  )

  // Check if date is in the past
  const isPastDate = useCallback(
    (date: Date) => {
      const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      return dateOnly < todayOnly
    },
    [today],
  )

  // Check if date is weekend
  const isWeekend = useCallback((date: Date) => {
    const day = date.getDay()
    return day === 0 || day === 6
  }, [])

  // Format date for display
  const formatDate = useCallback((date: Date, format: "short" | "long" | "day" = "short") => {
    switch (format) {
      case "long":
        return date.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      case "day":
        return date.toLocaleDateString("en-US", { weekday: "short" })
      default:
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
    }
  }, [])

  return {
    // State
    selectedDate,
    today,

    // Actions
    setSelectedDate,
    navigateDate,
    goToToday,
    goToDate,

    // Getters
    getWeekDates,
    getMonthDays,
    getNavigationTitle,

    // Utilities
    isToday,
    isPastDate,
    isWeekend,
    formatDate,

    // Constants
    DAYS,
    MONTHS,
    DAYS_FULL, // Export full day names
  }
}
