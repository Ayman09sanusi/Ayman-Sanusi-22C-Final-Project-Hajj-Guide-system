import { NextRequest, NextResponse } from "next/server"; 
// Next.js App Router request/response objects.

import Jwt from "jsonwebtoken"; 
// For verifying scholar authentication tokens.

import { dbConnect } from "@/lib/db"; 
// Utility to connect to MongoDB.

import Scholar from "@/models/Scholar"; 
// Mongoose model for Scholar accounts.


/**
 * GET /api/scholar/auth
 * Verifies a scholar's JWT token, fetches their record, and returns profile data.
 */
export async function GET(request: NextRequest) {
  try {
    // 1. Get token from cookies
    const token = request.cookies.get("scholar-token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized - No token provided" },
        { status: 401 }
      );
    }

    // 2. Verify token with secret key
    // NOTE: If JWT_SECRET is missing, falls back to default → not safe for production
    const decoded = Jwt.verify(
      token,
      process.env.JWT_SECRET || "hajj-guide-secret"
    ) as { id: string; email: string; role: string };

    // 3. Ensure token is valid and user role is "scholar"
    if (!decoded || decoded.role !== "scholar") {
      return NextResponse.json(
        { message: "Unauthorized - Invalid token" },
        { status: 401 }
      );
    }

    // 4. Connect to DB and fetch scholar document (excluding password field)
    await dbConnect();
    const scholar = await Scholar.findById(decoded.id).select("-password");

    if (!scholar) {
      return NextResponse.json(
        { message: "Unauthorized - Scholar not found" },
        { status: 401 }
      );
    }

    // 5. Update scholar's "lastSeen" for activity tracking
    scholar.lastSeen = new Date();
    await scholar.save();

    // 6. Return scholar profile data (exclude sensitive fields)
    return NextResponse.json(
      { 
        message: "Authenticated",
        scholarId: scholar._id.toString(), // Provide ID explicitly at top level
        scholar: { 
          id: scholar._id, 
          name: scholar.name, 
          email: scholar.email,
          specialization: scholar.specialization,
          institution: scholar.institution,
          verified: scholar.verified
        } 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Authentication error:", error);

    // Generic error response → avoids leaking implementation details
    return NextResponse.json(
      { message: "Authentication failed" },
      { status: 401 }
    );
  }
}
