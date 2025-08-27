// app/api/meeting/create/route.ts
import { NextResponse } from "next/server"
import { supabase } from "@/supa/supabaseClient"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      title,
      description,
      location,
      duration,
      meeting_type,
      participant_limit,
      timezone,
      created_by,
      code,
      must_join = [],
      must_include_one_of = [],
      due_at,
      weekly_meetings_count = 1,
      is_group_forming = false,
    } = body

    if (!title || !created_by) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { error } = await supabase.from("meetings").insert({
      title,
      description,
      location,
      duration,
      meeting_type,
      participant_limit,
      timezone,
      created_by,
      code,
      must_join,
      must_include_one_of,
      due_at: due_at || null,
      weekly_meetings_count,
      is_group_forming,

    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Meeting created successfully" }, { status: 200 })
  } catch (err) {
    console.error("❌ Create meeting error:", err)
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
