import { NextRequest, NextResponse } from "next/server"; 
// Next.js App Router request/response types.

import bcrypt from "bcryptjs"; 
// For secure password comparison.

import Jwt from "jsonwebtoken"; 
// For signing JWT tokens.

import { dbConnect } from "@/lib/db"; 
// MongoDB connection utility.

import Scholar from "@/models/Scholar"; 
// Mongoose model for Scholar accounts.


/**
 * POST /api/scholar/login
 * Authenticates a scholar, generates a JWT, and stores it in an httpOnly cookie.
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Ensure DB connection is ready
    await dbConnect();

    // 2. Extract login credentials from request body
    const { email, password } = await request.json();

    // 3. Find scholar by email
    const scholar = await Scholar.findOne({ email });
    if (!scholar) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // 4. Compare provided password with hashed password
    const isPasswordValid = await bcrypt.compare(password, scholar.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // 5. Update lastSeen timestamp
    scholar.lastSeen = new Date();
    await scholar.save();

    // 6. Generate JWT token
    // ⚠️ SECURITY NOTE: Always set JWT_SECRET in environment variables. 
    // Fallback to "hajj-guide-secret" should only be used for dev/testing.
    const token = Jwt.sign(
      { id: scholar._id, email: scholar.email, role: "scholar" },
      process.env.JWT_SECRET || "hajj-guide-secret",
      { expiresIn: "7d" } // Token lifespan: 7 days
    );

    // 7. Build response object with public scholar info
    const response = NextResponse.json(
      { 
        message: "Login successful", 
        scholar: { 
          id: scholar._id, 
          name: scholar.name, 
          email: scholar.email 
        } 
      },
      { status: 200 }
    );

    // 8. Attach token as httpOnly cookie (cannot be read by JavaScript)
    response.cookies.set("scholar-token", token, {
      httpOnly: true, // Mitigates XSS attacks
      secure: process.env.NODE_ENV === "production", // Use HTTPS in production
      sameSite: "strict", // Prevents CSRF
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
      path: "/" // Cookie accessible site-wide
    });

    return response;
  } catch (error) {
    console.error("Error logging in scholar:", error);

    // Generic error response for unexpected failures
    return NextResponse.json(
      { message: "Failed to login" },
      { status: 500 }
    );
  }
}
