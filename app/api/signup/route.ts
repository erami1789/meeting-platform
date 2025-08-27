// app/api/signup/route.ts
import { NextResponse } from "next/server"
import { supabase } from "@/supa/supabaseClient"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const { error } = await supabase.from("users").insert({
      name,
      email,
      password_hash: hashedPassword,
    })

    if (error) throw error

    return NextResponse.json({ message: "User created" }, { status: 200 })
  } catch (err) {
    return NextResponse.json({ error: "Signup failed" }, { status: 500 })
  }
}
