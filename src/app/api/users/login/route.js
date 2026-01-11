import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    console.log("[users/login] POST request received");

    const body = await request.json();
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password || "";

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`[users/login] User not found: ${email}`);
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Check if account is active
    if (!user.isActive) {
      return NextResponse.json(
        { message: "Account is deactivated. Please contact support." },
        { status: 403 }
      );
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      // Optional: Track failed login attempts
      await User.findByIdAndUpdate(user._id, {
        $inc: { failedLoginAttempts: 1 },
        lastFailedLogin: new Date(),
      });

      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Reset failed login attempts on successful login
    await User.findByIdAndUpdate(user._id, {
      failedLoginAttempts: 0,
      lastLogin: new Date(),
    });

    console.log("[users/login] Login successful for:", user.email);

    // Return user info without password
    const userDto = {
      id: user._id.toString(),
      firstName: user.firstName,
      surname: user.surname,
      email: user.email,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
    };

    return NextResponse.json(
      {
        message: "Login successful",
        user: userDto,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[users/login] Error:", err);
    return NextResponse.json(
      { message: err.message || "Server error during login" },
      { status: 500 }
    );
  }
}

// Optional GET method for API discovery
export async function GET() {
  return NextResponse.json(
    {
      message: "User Login API",
      endpoint: "POST /api/users/login",
      required_fields: ["email", "password"],
      notes: "Email is case-insensitive",
    },
    { status: 200 }
  );
}
