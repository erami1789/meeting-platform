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
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    const { data: availabilityRow, error: availabilityError } = await supabase
      .from("meeting_selected_slots")
      .select("slots")
      .eq("meeting_id", meeting.id)
      .eq("user_id", meeting.created_by)
      .single()

    if (availabilityError || !availabilityRow) {
      return NextResponse.json({ error: "Creator availability not found" }, { status: 404 })
    }

    return NextResponse.json({ meeting, slots: availabilityRow.slots }, { status: 200 })
  } catch (err) {
    console.error("Preview fetch failed:", err)
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 })
  }
}
