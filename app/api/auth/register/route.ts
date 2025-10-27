import { NextResponse } from "next/server"; 
// Used to send responses in Next.js API routes.

import { dbConnect } from "@/lib/db"; 
// Database connection helper (MongoDB via Mongoose).

import User from "@/models/User"; 
// Mongoose User model.

import bcrypt from "bcryptjs"; 
// For securely hashing passwords.

import getSessions from "@/lib/utils/getSession"; 
// Utility wrapper for initializing/retrieving an iron-session.

import { HAJJ_STEPS } from "@/lib/steps"; 
// Predefined steps (probably user progress tracking for Hajj).

import { sessionWithUser } from "@/types"; 
// Type for a session that includes user data.

import { IronSession } from "iron-session"; 
// Strongly typed session object from iron-session.


/**
 * POST /api/auth/register
 * Handles user registration and creates a session for the new user.
 */
export async function POST(req: Request) {
  try {
    // Parse request body
    const { name, email, password } = await req.json();

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Missing fields" }, 
        { status: 400 }
      );
    }
  
    // Connect to database
    await dbConnect();

    // Check if user already exists
    const exists = await User.findOne({ email });
    if (exists) {
      return NextResponse.json(
        { error: "Email already in use" }, 
        { status: 400 }
      );
    }
  
    // Hash password before storing
    const hash = await bcrypt.hash(password, 10);

    // Initialize user's progress with HAJJ_STEPS
    const progress = HAJJ_STEPS.map(s => ({ 
      stepId: s.id, 
      completed: false 
    }));

    // Create new user document in MongoDB
    const user = await User.create({ 
      name, 
      email, 
      password: hash, 
      role: "user", 
      progress 
    });
  
    // Get session instance (iron-session)
    const session = await getSessions() as IronSession<sessionWithUser>;

    // Store minimal safe user info inside the session
    session.user = { 
      id: user._id.toString(), 
      email: user.email, 
      name: user.name, 
      role: user.role,

      // NOTE: These dummy methods are here to satisfy typing
      // In reality, session.save() and session.destroy() already exist.
      save: async () => {}, 
      destroy: async () => {}, 
    };

    // Persist the session (sets cookie)
    await session.save();

    // Respond success
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Registration error:", error);

    // Return safe server error message
    return NextResponse.json(
      { message: error }, 
      { status: 500 }
    );
  }
}
