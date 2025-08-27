import { NextResponse } from "next/server"
import { supabase } from "@/supa/supabaseClient"

export async function POST(req: Request) {
  try {
    const { code, availability_blocks } = await req.json()

    if (!code || !availability_blocks) {
      return NextResponse.json({ error: "Missing code or availability" }, { status: 400 })
    }

    const { error } = await supabase
      .from("meetings")
      .update({ availability_blocks })
      .eq("code", code)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Availability updated" }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
