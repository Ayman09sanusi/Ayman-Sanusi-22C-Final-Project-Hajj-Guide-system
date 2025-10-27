import { NextResponse } from "next/server"; 
// Used to create structured API responses in Next.js App Router.

import { dbConnect } from "@/lib/db"; 
// Helper to connect to MongoDB.

import Step from "@/models/Step"; 
// Mongoose model for Hajj steps.

import { seedSteps } from "@/lib/utils/seedSteps"; 
// Utility to pre-populate steps (currently commented out).


/**
 * GET /api/steps/[stepId]
 * Fetches a single step by its `stepId`.
 */
export async function GET(req: Request, { params }: { params: { stepId: string } }) {
  // Optionally, seedSteps() could be used to populate initial data:
  // await seedSteps();

  try {
    const param = params; // Extract params from context
    const { stepId } = await param; // Destructure stepId

    // Connect to database
    await dbConnect();

    // Fetch step by id
    const step = await Step.findOne({ id: stepId }).lean(); 
    // .lean() returns a plain JS object instead of Mongoose document (faster for reads)

    if (!step) {
      // Step not found → return 404
      return NextResponse.json({ error: "Step not found" }, { status: 404 });
    }

    // Return step object
    return NextResponse.json(step);

  } catch (error) {
    console.error("Error fetching step:", error);
    // Return generic server error response
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}


/**
 * PUT /api/steps/[stepId]
 * Updates a step by its `stepId`.
 */
export async function PUT(req: Request, { params }: { params: { stepId: string } }) {
  const { stepId } = await params; // Destructure stepId from route params

  await dbConnect(); // Ensure DB connection

  // Extract updates and scholarId from request body
  const { updates, scholarId } = await req.json();
  console.log(stepId, updates, scholarId);

  // Security check: must have scholarId (basic auth)
  if (!scholarId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // Update the step in DB
  const updatedStep = await Step.findOneAndUpdate(
    { id: stepId }, // Find step by id
    { $set: updates }, // Apply updates
    { new: true } // Return the updated document
  );

  if (!updatedStep) {
    // Step not found → return 404
    return NextResponse.json({ message: "Step not found" }, { status: 404 });
  }

  // Return updated step
  return NextResponse.json({ step: updatedStep });
}
