import { NextResponse } from "next/server"; 
// Next.js helper for structured API responses

import { dbConnect } from "@/lib/db"; 
// MongoDB connection helper

import User from "@/models/User"; 
// Mongoose model for user documents

import { HAJJ_STEPS } from "@/lib/steps"; 
// Static array of all Hajj steps

import getSession from "@/lib/utils/getSession"; 
// Utility to retrieve current Iron Session


// Define TypeScript type for session with optional user info
type SessionWithUser = {
  user?: {
    id: string;
    email?: string;
    name?: string;
    role?: "user" | "admin";
  }
};


/**
 * GET /api/admin/users
 * Returns a list of all users including:
 * - progress count
 * - online/offline status
 * Accessible only to admins.
 */
export async function GET() {
  // 1. Validate session and admin role
  const session = await getSession() as SessionWithUser;
  if (!session.user || session.user.role !== 'admin') {
    // Non-admins or unauthenticated users get 403
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 2. Connect to database
  await dbConnect();

  // 3. Fetch all users from the DB
  const users = await User.find({}).lean(); 
  // .lean() returns plain JS objects → more efficient for read-only operations

  const now = Date.now();

  // 4. Map users to include progress summary and online status
  const data = users.map((u: any) => {
    // Count how many steps are completed
    const completedCount = (u.progress || []).filter((p: any) => p.completed).length;

    // Determine online status (active within last 2 minutes)
    const online = u.lastSeen ? (now - new Date(u.lastSeen).getTime()) < 2 * 60 * 1000 : false;

    return {
      _id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      lastSeen: u.lastSeen,
      completedCount,
      totalSteps: HAJJ_STEPS.length,
      online
    };
  });

  // 5. Return structured JSON response with all user info
  return NextResponse.json({ users: data });
}
