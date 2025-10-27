import { NextResponse } from "next/server"; 
// Next.js App Router helper to create structured API responses

import getSession from "@/lib/utils/getSession"; 
// Utility to get the current Iron Session

import { sessionWithUser } from "@/types"; 
// Custom type for session object including user data


/**
 * GET /api/session
 * Returns the currently logged-in user, or null if not authenticated.
 */
export async function GET() {
  // Retrieve the current session
  const session = await getSession() as sessionWithUser;

  // Return the user object if exists, otherwise null
  return NextResponse.json({ user: session.user || null });
}
