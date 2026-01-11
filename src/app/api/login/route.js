// src/app/api/admin/login/route.js
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import Admin from "@/models/Admin";
import { connectDB } from "@/lib/db";

export async function POST(req) {
  try {
    console.log("[admin/login] POST hit");
    await connectDB();

    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, admin.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // return admin info without password
    const adminDto = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
    };

    console.log("[admin/login] success for", admin.email);
    return NextResponse.json({ admin: adminDto }, { status: 200 });
  } catch (error) {
    console.error("[admin/login] error:", error);
    // If some server/compile error occurred earlier, it may surface here
    return NextResponse.json(
      { message: error.message || "Server error" },
      { status: 500 }
    );
  }
}

// Optional: respond 405 for other methods to make debugging clearer
export async function GET() {
  return NextResponse.json(
    { message: "GET not allowed on this endpoint" },
    { status: 405 }
  );
}
