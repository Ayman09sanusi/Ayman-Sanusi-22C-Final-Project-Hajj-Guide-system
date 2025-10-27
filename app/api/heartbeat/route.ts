import { NextResponse } from "next/server"; 
// Used to return structured responses in Next.js App Router.

import getSession from "@/lib/utils/getSession"; 
// Utility function to retrieve an iron-session instance.

import { dbConnect } from "@/lib/db"; 
// Handles MongoDB connection.

import User from "@/models/User"; 
// Mongoose User model.

import { IronSession } from "iron-session"; 
// Type for iron-session objects.

import { sessionWithUser } from "@/types"; 
// Custom type extending session to include user data.


/**
 * POST /api/session/heartbeat (or similar)
 * Keeps the session active and updates the user's lastSeen field in DB.
 */
export async function POST() {
  try {
    // Retrieve current session
    const session = await getSession() as IronSession<sessionWithUser>;

    // If no session.user, just return success silently
    // (prevents attackers from probing for session validity)
    if (!session.user) {
      return NextResponse.json({ ok: true }); 
    }

    // Connect to database
    await dbConnect();

    // Update user's lastSeen timestamp
    await User.findByIdAndUpdate(session.user.id, { 
      $set: { lastSeen: new Date() } 
    });

    // Return silent success response
    return NextResponse.json({ ok: true });
  } catch (error) {
    // Fail silently (still return ok: true) 
    // → avoids exposing session validation logic to client
    return NextResponse.json({ ok: true }); 
  }
}
