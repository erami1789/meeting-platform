import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()

    console.log("📨 Incoming body:", body)

    const { meeting_id, user_id, slots } = body

    if (!meeting_id || !user_id || !Array.isArray(slots)) {
      console.error("❌ Invalid input:", { meeting_id, user_id, slots })
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // 🔁 Convert meeting code (public) to real UUID
    const { data: match, error: matchError } = await supabase
      .from("meetings")
      .select("id")
      .eq("code", meeting_id)
      .single()

    if (matchError || !match) {
      console.error("❌ Meeting lookup failed:", matchError)
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    const meeting_uuid = match.id

    // 🔄 Upsert (merge) a single row with the full array of slots in JSONB
    const { error: upsertError } = await supabase
      .from("meeting_selected_slots")
      .upsert(
        [
          {
            meeting_id: meeting_uuid,
            user_id,
            slots, // slots is a JSON array now
          },
        ],
        { onConflict: "meeting_id, user_id" }
      )

    if (upsertError) {
      console.error("❌ Upsert error:", upsertError)
      return NextResponse.json({ error: upsertError.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Slots saved successfully!" }, { status: 200 })
  } catch (err) {
    console.error("❌ Unexpected server error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}