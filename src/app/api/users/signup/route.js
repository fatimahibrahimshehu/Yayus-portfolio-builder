import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    console.log("[users/signup] POST request received");

    const body = await request.json();
    const firstName = (body.firstName || "").trim();
    const surname = (body.surname || "").trim();
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password || "";

    // Validation
    if (!firstName || !surname || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    // Password strength validation (optional)
    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      firstName,
      surname,
      email,
      password: hashedPassword,
      isActive: true, // Default active status
      createdAt: new Date(),
    });

    console.log("[users/signup] User created successfully:", user._id);

    // Return user info without password
    const userDto = {
      id: user._id.toString(),
      firstName: user.firstName,
      surname: user.surname,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    return NextResponse.json(
      {
        message: "User created successfully",
        user: userDto,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[users/signup] Error:", err);
    return NextResponse.json(
      { message: err.message || "Server error during signup" },
      { status: 500 }
    );
  }
}

// Optional GET method for API discovery/testing
export async function GET() {
  return NextResponse.json(
    {
      message: "User Signup API",
      endpoint: "POST /api/users/signup",
      required_fields: ["firstName", "surname", "email", "password"],
      notes: "Email will be converted to lowercase automatically",
    },
    { status: 200 }
  );
}
