import { supabase } from "@/supa/supabaseClient"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { meeting_id, user_id } = await req.json()

    console.log("📨 Confirm Request:", { meeting_id, user_id })

    // ✅ Basic validation
    if (!meeting_id || !user_id) {
      return NextResponse.json({ error: "Missing meeting_id or user_id" }, { status: 400 })
    }

    // ✅ Optional: validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

    if (!uuidRegex.test(meeting_id)) {
      return NextResponse.json({ error: "Invalid meeting_id format" }, { status: 400 })
    }

    if (!uuidRegex.test(user_id)) {
      return NextResponse.json({ error: "Invalid user_id format" }, { status: 400 })
    }

    // 🔍 Check if meeting exists
    const { data: meeting, error: meetingError } = await supabase
      .from("meetings")
      .select("*")
      .eq("id", meeting_id)
      .single()

    if (meetingError || !meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 })
    }

    // 🔍 Check if user exists
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", user_id)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // ✅ Return both
    return NextResponse.json({
      message: "User and meeting found!",
      user,
      meeting,
    })
  } catch (err) {
    console.error("❌ Unexpected error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
