import { supabase } from "@/supa/supabaseClient"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const meetingId = req.nextUrl.searchParams.get("meeting_id")

  if (!meetingId) {
    return new NextResponse(JSON.stringify({ error: "Missing meeting_id" }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }

  // Fetch meeting metadata
  const { data: meeting, error: meetingError } = await supabase
    .from("meetings")
    .select("id, due_at, must_join, must_include_one_of, weekly_meetings_count, is_group_forming")
    .eq("id", meetingId)
    .single()

  if (meetingError || !meeting) {
    return new NextResponse(JSON.stringify({ error: "Meeting not found" }), {
      status: 404,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }

  // Fetch participant availability
  const { data: participants, error: slotsError } = await supabase
    .from("meeting_selected_slots")
    .select("user_id, priority, slots")
    .eq("meeting_id", meetingId)

  if (slotsError) {
    return new NextResponse(JSON.stringify({ error: "Failed to fetch participant slots" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }

  // ✅ Success
  return new NextResponse(JSON.stringify({ meeting, participants }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*", 
    },
  })
}
