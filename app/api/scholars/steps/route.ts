import { NextRequest, NextResponse } from "next/server"; 
// Next.js App Router helpers for request/response handling

// import { getServerSession } from "next-auth/next"; 
// Could be used for session-based authentication if needed

import { dbConnect } from "@/lib/db"; 
// Utility to connect to MongoDB

import { HAJJ_STEPS } from "@/lib/steps"; 
// Static list of Hajj steps (used for review purposes)

import Scholar from "@/models/Scholar"; 
// Mongoose model representing scholar users


/**
 * GET /api/scholar/steps
 * Fetches all Hajj steps for scholars to review.
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect(); // Ensure database connection

    // Return static steps array
    return NextResponse.json({ steps: HAJJ_STEPS }, { status: 200 });
  } catch (error) {
    console.error("Error fetching steps:", error);
    // Return generic error if DB or other errors occur
    return NextResponse.json(
      { message: "Failed to fetch steps" },
      { status: 500 }
    );
  }
}


/**
 * PUT /api/scholar/steps
 * Marks a step as reviewed for a given scholar.
 */
export async function PUT(request: NextRequest) {
  try {
    await dbConnect(); // Ensure database connection

    // Extract request body parameters
    const { stepId, updates, scholarId } = await request.json();

    // Verify that scholar exists and is verified
    const scholar = await Scholar.findById(scholarId);
    if (!scholar || !scholar.verified) {
      return NextResponse.json(
        { message: "Unauthorized scholar" },
        { status: 401 }
      );
    }

    // Track that the scholar has reviewed this step
    if (!scholar.reviewedSteps.includes(stepId)) {
      scholar.reviewedSteps.push(stepId);
      await scholar.save(); // Persist the update
    }

    // Note: The step data itself is static; only the scholar's progress is updated

    return NextResponse.json(
      { 
        message: "Step updated successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating step:", error);
    // Return generic server error
    return NextResponse.json(
      { message: "Failed to update step" },
      { status: 500 }
    );
  }
}
