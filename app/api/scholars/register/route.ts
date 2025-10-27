import { NextRequest, NextResponse } from "next/server"; 
// Next.js App Router request/response helpers.

import bcrypt from "bcryptjs"; 
// For hashing passwords securely.

import { dbConnect } from "@/lib/db"; 
// Utility to connect to MongoDB.

import Scholar from "@/models/Scholar"; 
// Mongoose model for Scholar accounts.


/**
 * POST /api/scholar/register
 * Registers a new scholar in the database.
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Connect to the database
    await dbConnect();

    // 2. Extract registration data from request body
    const { name, email, password, specialization, institution, bio } = await request.json();

    // 3. Check if a scholar with the same email already exists
    const existingScholar = await Scholar.findOne({ email });
    if (existingScholar) {
      return NextResponse.json(
        { message: "Scholar with this email already exists" },
        { status: 400 }
      );
    }

    // 4. Hash the password before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Create a new scholar document
    const newScholar = await Scholar.create({
      name,
      email,
      password: hashedPassword, // Store hashed password
      specialization,
      institution,
      bio: bio || "", // Default to empty string if not provided
      verified: false, // Newly registered scholars start as unverified
      reviewedSteps: [] // Empty array for steps or tasks to be reviewed
    });

    // 6. Convert Mongoose document to plain object and remove password before sending
    const scholar = newScholar.toObject();
    delete scholar.password; // Never return password to client

    // 7. Return success response
    return NextResponse.json(
      { message: "Scholar registered successfully", scholar },
      { status: 201 } // 201 = Created
    );
  } catch (error) {
    console.error("Error registering scholar:", error);

    // 8. Return generic error response for unexpected failures
    return NextResponse.json(
      { message: "Failed to register scholar" },
      { status: 500 }
    );
  }
}
