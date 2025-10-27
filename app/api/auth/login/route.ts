
import { NextResponse } from "next/server"; 
// Next.js API route response helper.

import { getIronSession } from "iron-session"; 
// Library for session management (cookies).

import { SessionData, sessionOptions } from "@/lib/sessionOptions"; 
// Centralized session options (cookie name, password, TTL, etc.).

import { dbConnect } from "@/lib/db"; 
// Utility to connect to MongoDB (keeps DB connection logic DRY).

import User from "@/models/User"; 
// Mongoose User model (schema must include email, password, role, etc.).

import bcrypt from "bcryptjs"; 
// For hashing + comparing passwords securely.


/**
 * POST /api/login
 * Handles user login and session creation.
 */
export async function POST(req: Request) {
  try {
    // Parse body data
    const { email, password } = await req.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Missing fields" }, 
        { status: 400 }
      );
    }

    // Ensure DB is connected
    await dbConnect();

    // Look up user by email
    const user = await User.findOne({ email });

    // If user not found OR password invalid → reject
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json(
        { error: "Invalid credentials" }, 
        { status: 401 }
      );
    }

    // ✅ User is valid → Create response object
    const res = NextResponse.json({ ok: true });

    // Attach session to response (sets cookie on client)
    const session = await getIronSession<SessionData>(req, res, sessionOptions);

    // Store user data in session (avoid sensitive fields like password!)
    session.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role, // important for role-based access
    };

    // Persist session
    await session.save();

    // Return successful response with session cookie attached
    return res;
  } catch (err) {
    console.error(err); // Debugging in server logs
    return NextResponse.json(
      { error: "Server error" }, 
      { status: 500 }
    );
  }
}
