"use client"

import { useState } from "react"
import { HomePage } from "@/components/home-page"
import { AvailabilityPage } from "@/components/availability-page"
import { MeetingsPage } from "@/components/meetings-page"
import { MeetingPreviewPage } from "@/components/meeting-preview-page"
import { MeetingProvider, useMeeting } from "@/components/meeting-context"
import { Navbar } from "@/components/navbar"
import { AuthProvider, useAuth } from "@/components/auth/auth-context"
import { LoginPage } from "@/components/auth/login-page"
import { SignupPage } from "@/components/auth/signup-page"

type PageView = "home" | "availability" | "meetings" | "login" | "signup" | "meeting-preview"

function MeetingPlatformContent() {
  const [currentPage, setCurrentPage] = useState<PageView>("home")
  const { meetingData } = useMeeting()
  const { isAuthenticated } = useAuth()

  const navigateToAvailability = () => setCurrentPage("availability")
  const navigateToHome = () => setCurrentPage("home")
  const navigateToMeetings = () => setCurrentPage("meetings")
  const navigateToLogin = () => setCurrentPage("login")
  const navigateToSignup = () => setCurrentPage("signup")
  const navigateToMeetingPreview = () => setCurrentPage("meeting-preview")

  const handleNavigation = (page: string) => {
    switch (page) {
      case "home":
        navigateToHome()
        break
      case "meetings":
        navigateToMeetings()
        break
      case "availability":
        navigateToAvailability()
        break
      case "meeting-preview":
        navigateToMeetingPreview()
        break
      case "create":
        navigateToHome()
        break
      default:
        break
    }
  }

  const handleAuthNavigation = (type: "login" | "signup") => {
    if (type === "login") {
      navigateToLogin()
    } else {
      navigateToSignup()
    }
  }

  if (isAuthenticated && (currentPage === "login" || currentPage === "signup")) {
    setCurrentPage("home")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {currentPage !== "login" && currentPage !== "signup" && (
        <Navbar
          currentPage={currentPage}
          onNavigate={handleNavigation}
          onNavigateToAuth={handleAuthNavigation}
        />
      )}

      {currentPage === "home" && (
        <HomePage
          onNavigateToAvailability={navigateToAvailability}
          onNavigateToMeetingPreview={navigateToMeetingPreview}
        />
      )}

      {currentPage === "availability" && <AvailabilityPage onNavigateToHome={navigateToHome} />}
      {currentPage === "meetings" && <MeetingsPage onNavigateToHome={navigateToHome} />}
      {currentPage === "login" && (
        <LoginPage
          onNavigateToSignup={navigateToSignup}
          onNavigateToHome={navigateToHome}
          onBack={navigateToHome}
        />
      )}
      {currentPage === "signup" && (
        <SignupPage
          onNavigateToLogin={navigateToLogin}
          onNavigateToHome={navigateToHome}
          onBack={navigateToHome}
        />
      )}
      {currentPage === "meeting-preview" && (
        <MeetingPreviewPage
          onNavigateToHome={navigateToHome}
          onNavigateToAvailability={navigateToAvailability}
        />
      )}
    </div>
  )
}

export default function MeetingPlatform() {
  return (
    <AuthProvider>
      <MeetingProvider>
        <MeetingPlatformContent />
      </MeetingProvider>
    </AuthProvider>
  )
}
