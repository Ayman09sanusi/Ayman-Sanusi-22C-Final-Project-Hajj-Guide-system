import { NextResponse } from "next/server"; 
// Next.js helper to send structured API responses

import { dbConnect } from "@/lib/db"; 
// MongoDB connection helper

import Step from "@/models/Step"; 
// Mongoose model for Step documents

import { seedSteps } from "@/lib/utils/seedSteps"; 
// Optional utility to seed initial step data (commented out)


/**
 * GET /api/steps/[stepId]
 * Fetches a single step from the database using the stepId parameter.
 */
export async function GET(req: Request, { params }: { params: { stepId: string } }) {
  // Optional seeding, useful for first-time setup
  // await seedSteps();

  try {
    // Extract stepId from route parameters
    // NOTE: `await param` is unnecessary; can simply do `const { stepId } = params`
    const param = params;
    const { stepId } = await param;

    // Ensure database connection
    await dbConnect();

    // Find the step by ID in the database
    const step = await Step.findOne({ id: stepId }).lean(); 
    // .lean() returns a plain JS object instead of a Mongoose document → better performance

    if (!step) {
      // Return 404 if step not found
      return NextResponse.json({ error: "Step not found" }, { status: 404 });
    }

    // Return the step data
    return NextResponse.json(step);

  } catch (error) {
    console.error("Error fetching step:", error);

    // Generic server error response
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
