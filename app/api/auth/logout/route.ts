// app/api/auth/logout/route.ts

import { NextRequest, NextResponse } from "next/server"; 
// Request & Response objects from Next.js API routes.

import { getIronSession } from "iron-session"; 
// For handling session stored in cookies.

import { sessionOptions } from "@/lib/sessionOptions"; 
// Shared session config (cookie name, password, TTL, etc.).


/**
 * POST /api/auth/logout
 * Logs out the user by destroying their session and clearing the cookie.
 */
export async function POST(req: NextRequest) {
  try {
    // Get the current session from the request (cookie-based)
    const session = await getIronSession(req, NextResponse.next(), sessionOptions);

    // Destroy all session data (removes user info from memory)
    session.destroy();

    // Build a response confirming logout
    const response = NextResponse.json({ 
      ok: true, 
      message: "Successfully logged out" 
    });

    // Explicitly clear the session cookie on the client
    response.cookies.set(sessionOptions.cookieName, "", {
      maxAge: -1, // Expire immediately
      path: "/", // Apply to entire site
      secure: process.env.NODE_ENV === "production", // Only HTTPS in prod
      httpOnly: true, // Prevent JavaScript access to cookie
    });

    return response; // Send response back to client
  } catch (error) {
    console.error("Logout error:", error);
    // Catch unexpected errors and return safe JSON response
    return NextResponse.json(
      { error: "Failed to logout" }, 
      { status: 500 }
    );
  }
}
