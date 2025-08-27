import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { code } = await req.json()
    if (!code) {
      return NextResponse.json({ error: "Missing meeting code" }, { status: 400 })
    }

    const { data: meeting, error: meetingError } = await supabase
      .from("meetings")
      .select("*")
      .eq("code", code)
      .single()

    if (meetingError || !meeting) {
      console.error("Meeting not found or Supabase error:", meetingError)
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    const { data: availabilityRow, error: slotError } = await supabase
      .from("meeting_selected_slots")
      .select("slots")
      .eq("meeting_id", meeting.id)
      .eq("user_id", meeting.created_by)
      .single()

    if (slotError || !availabilityRow) {
      console.error("Creator availability not found:", slotError)
      return NextResponse.json({ error: "Creator availability not found" }, { status: 404 })
    }

    const creatorSlots = availabilityRow.slots ?? []

    return NextResponse.json({ meeting, slots: creatorSlots }, { status: 200 })
  } catch (err) {
    console.error("Join error (uncaught):", err)
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 })
  }
}
