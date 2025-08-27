"use client"

import type { CalendarView } from "@/components/meeting-context"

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

export function useCalendarUtils() {
  const getWeekDates = (date: Date) => {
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
  }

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

  const navigateDate = (currentDate: Date, view: CalendarView, direction: "prev" | "next") => {
    const newDate = new Date(currentDate)
    const increment = direction === "next" ? 1 : -1

    switch (view) {
      case "daily":
        newDate.setDate(currentDate.getDate() + increment)
        break
      case "weekly":
        newDate.setDate(currentDate.getDate() + increment * 7)
        break
      case "monthly":
        newDate.setMonth(currentDate.getMonth() + increment)
        break
    }
    return newDate
  }

  const getNavigationTitle = (date: Date, view: CalendarView) => {
    switch (view) {
      case "daily":
        return date.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      case "weekly":
        const weekStart = getWeekDates(date)[0]
        return `Week of ${weekStart.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}`
      case "monthly":
        return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`
      default:
        return ""
    }
  }

  return {
    getWeekDates,
    getDaysInMonth,
    navigateDate,
    getNavigationTitle,
    DAYS,
    MONTHS,
  }
}
