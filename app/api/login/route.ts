// app/api/login/route.ts
import { NextResponse } from "next/server"
import { supabase } from "@/supa/supabaseClient"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  const { email, password } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: "Missing email or password" }, { status: 400 })
  }

  const { data: users, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .limit(1)

  if (error || !users || users.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  const user = users[0]
  const isPasswordValid = await bcrypt.compare(password, user.password_hash)

  if (!isPasswordValid) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 })
  }

  // Don't send back password hash
  const { password_hash, ...safeUser } = user
  console.log("✅ Logged-in user object:", safeUser)
  return NextResponse.json(safeUser, { status: 200 })
}
