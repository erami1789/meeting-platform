import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    console.log("📨 Join Availability Payload:", body)

    const { code, user_id, slots, user_email } = body

    if (
      typeof code !== "string" ||
      typeof user_id !== "string" ||
      !Array.isArray(slots) ||
      slots.length === 0 ||
      typeof user_email !== "string"
    ) {
      console.error("❌ Invalid input:", { code, user_id, user_email, slots })
      return NextResponse.json({ error: "Missing or invalid fields." }, { status: 400 })
    }

    // Step 1: Fetch meeting and constraint lists
    const { data: meeting, error: meetingError } = await supabase
      .from("meetings")
      .select("id, must_join, must_include_one_of")
      .eq("code", code)
      .single()

    if (meetingError || !meeting) {
      console.error("❌ Meeting not found:", meetingError)
      return NextResponse.json({ error: "Meeting not found." }, { status: 404 })
    }

    const meeting_id = meeting.id

    // Step 2: Determine Priority
    let priority = null

    // Check must_join
    if (Array.isArray(meeting.must_join) && meeting.must_join.includes(user_email)) {
      priority = 1
    } else if (Array.isArray(meeting.must_include_one_of)) {
      for (const group of meeting.must_include_one_of) {
        if (Array.isArray(group) && group.includes(user_email)) {
          priority = 2
          break
        }
      }
    }

    // Step 3: Upsert participant availability
    const { error: upsertError } = await supabase
      .from("meeting_selected_slots")
      .upsert(
        [{ meeting_id, user_id, slots, priority }],
        { onConflict: "meeting_id, user_id" }
      )

    if (upsertError) {
      console.error("❌ Upsert error:", upsertError)
      return NextResponse.json({ error: upsertError.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Availability submitted successfully!" }, { status: 200 })
  } catch (err) {
    console.error("❌ Unexpected server error:", err)
    return NextResponse.json({ error: "Server error." }, { status: 500 })
  }
}
