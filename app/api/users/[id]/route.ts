import { NextResponse } from "next/server"; 
// Next.js helper for creating API responses

import { dbConnect } from "@/lib/db"; 
// MongoDB connection utility

import User from "@/models/User"; 
// Mongoose model for User

import getSession from "@/lib/utils/getSession"; 
// Utility to get current Iron Session


// Define session structure with optional user
type SessionWithUser = {
  user?: {
    id: string;
    email?: string;
    name?: string;
    role?: "user" | "admin";
  }
};

// Route params type
type Params = { params: { id: string } };


/**
 * PATCH /api/admin/users/[id]
 * Allows admin to change a user's role.
 */
export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await getSession() as SessionWithUser;
    const { id } = params; // Extract user ID from route

    // Only admins can update roles
    if (!session.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Extract new role from request body
    const { role } = await req.json();

    // Validate role
    if (!['user', 'admin'].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Ensure DB connection
    await dbConnect();

    // Update user role
    await User.findByIdAndUpdate(id, { $set: { role } });

    return NextResponse.json({ ok: true });
    
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}


/**
 * DELETE /api/admin/users/[id]
 * Allows admin to delete a user.
 */
export async function DELETE(req: Request, { params }: Params) {
  const session = await getSession() as SessionWithUser;

  // Only admins can delete users
  if (!session.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await dbConnect();

  // Delete user by ID
  await User.findByIdAndDelete(params.id);

  return NextResponse.json({ ok: true });
}
