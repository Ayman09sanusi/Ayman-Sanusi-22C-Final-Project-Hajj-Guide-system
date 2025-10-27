import { NextResponse } from "next/server"; 
// Next.js App Router helper for API responses

import getSession from "@/lib/utils/getSession"; 
// Utility to retrieve the current Iron Session

import { dbConnect } from "@/lib/db"; 
// MongoDB connection utility

import User from "@/models/User"; 
// Mongoose User model

import { HAJJ_STEPS } from "@/lib/steps"; 
// Static list of Hajj steps

import { sessionWithUser } from "@/types"; 
// Custom type for session including user data

import { FlattenMaps } from "mongoose"; 
// Type helper for flattened Mongoose documents


/**
 * GET /api/steps
 * Returns the current user's progress along with the static Hajj steps.
 */
export async function GET(req: Request) {
  try {
    // 1. Get session and validate user
    const session = (await getSession()) as sessionWithUser;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Connect to database
    await dbConnect();

    // 3. Fetch user details from DB
    const user = (await User.findById(session.user.id).lean()) as FlattenMaps<any>;
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 4. Update lastSeen asynchronously (non-blocking)
    User.findByIdAndUpdate(session.user.id, { lastSeen: new Date() }).catch(console.error);

    // 5. Return user progress + static Hajj steps
    return NextResponse.json({
      progress: user.progress || [],
      steps: HAJJ_STEPS
    });
  } catch (error) {
    console.error("GET /api/steps error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}


/**
 * PATCH /api/steps
 * Updates the completion status of a user's step in progress.
 */
export async function PATCH(req: Request) {
  try {
    // 1. Validate session
    const session = (await getSession()) as sessionWithUser;
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Extract step update info
    const { stepId, completed } = await req.json();
    if (!stepId) {
      return NextResponse.json({ error: "stepId required" }, { status: 400 });
    }

    // 3. Connect to database
    await dbConnect();

    // 4. Try updating existing step in user's progress
    const updateResult = await User.updateOne(
      { _id: session.user.id, "progress.stepId": stepId },
      {
        $set: {
          "progress.$.completed": !!completed,
          "progress.$.completedAt": completed ? new Date() : null,
          lastSeen: new Date()
        }
      }
    );

    // 5. If step not found, push as a new progress entry
    if (updateResult.matchedCount === 0) {
      await User.updateOne(
        { _id: session.user.id },
        {
          $push: {
            progress: {
              stepId,
              completed: !!completed,
              completedAt: completed ? new Date() : null
            }
          },
          $set: { lastSeen: new Date() }
        }
      );
    }

    // 6. Return success response
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/steps error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
