import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { code } = await req.json()

    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "Missing or invalid meeting code" }, { status: 400 })
    }

    // Step 1: Lookup the meeting UUID using the public code
    const { data: meeting, error: meetingError } = await supabase
      .from("meetings")
      .select("id, title")
      .eq("code", code)
      .single()

    if (meetingError || !meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    const meeting_id = meeting.id

    // Step 2: Fetch all participant availability for this meeting
    const { data: participants, error: fetchError } = await supabase
      .from("meeting_selected_slots")
      .select("user_id, slots")
      .eq("meeting_id", meeting_id)

    if (fetchError) {
      return NextResponse.json({ error: "Failed to fetch participants" }, { status: 500 })
    }

    return NextResponse.json({
      meeting_id,
      meeting_title: meeting.title,
      participants, // array of { user_id, slots }
    }, { status: 200 })

  } catch (err) {
    console.error("❌ Unexpected error in participant fetch:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
