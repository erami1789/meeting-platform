import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { user_id } = await req.json()

    if (!user_id) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 })
    }

    // 1️⃣ Get meetings the user created
    const { data: createdMeetings, error: createdError } = await supabase
      .from("meetings")
      .select("id, code, title, description, duration, participant_limit, location, created_at, due_at")
      .eq("created_by", user_id)

    if (createdError) {
      console.error("Error fetching created meetings:", createdError)
      return NextResponse.json({ error: "Error fetching created meetings" }, { status: 500 })
    }

    // 2️⃣ Get meetings the user joined
    const { data: joinedSlots, error: joinedError } = await supabase
      .from("meeting_selected_slots")
      .select("meeting_id")
      .eq("user_id", user_id)

    if (joinedError) {
      console.error("Error fetching joined meetings:", joinedError)
      return NextResponse.json({ error: "Error fetching joined meetings" }, { status: 500 })
    }

    const joinedMeetingIds = joinedSlots.map((s) => s.meeting_id)

    const { data: joinedMeetings, error: joinedMeetingsError } = await supabase
      .from("meetings")
      .select("id, code, title, description, duration, participant_limit, location, created_at, due_at")
      .in("id", joinedMeetingIds)

    if (joinedMeetingsError) {
      console.error("Error fetching joined meeting details:", joinedMeetingsError)
      return NextResponse.json({ error: "Error fetching joined meetings" }, { status: 500 })
    }

    return NextResponse.json({
      created: createdMeetings,
      joined: joinedMeetings,
    })
  } catch (err) {
    console.error("Unexpected error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
