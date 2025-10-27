// app/api/session/route.ts

import { NextResponse } from "next/server"; 
// Next.js App Router helper for building API responses

import getSession from "@/lib/utils/getSession"; 
// Utility function to get the current Iron Session


/**
 * GET /api/session
 * Returns the current user's session data.
 * Used to check if a user is logged in and retrieve their info.
 */
export async function GET() {
  // Retrieve session (likely from cookies)
  const session = await getSession();

  // If no user is in session → return null and 401 Unauthorized
  if (!session.user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  // Otherwise, return the user data
  return NextResponse.json({ user: session.user }, { status: 200 });
}
