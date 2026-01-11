import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Resume from "@/models/Resume";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { userId, title, template, sections } = body;

    // Validate required fields
    if (!userId || !title) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields: userId and title",
        },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Generate share URL
    const shareUrl = `${user.firstName.toLowerCase()}-${user.surname.toLowerCase()}-${Date.now()}`;

    // Create resume
    const resume = new Resume({
      userId,
      title,
      template: template || "modern",
      sections: sections || {},
      shareUrl,
      downloadCount: 0,
      viewCount: 0,
      lastGenerated: new Date(),
    });

    await resume.save();

    // Update user with resume ID
    user.resumeId = resume._id;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Resume created successfully",
      resume,
    });
  } catch (error) {
    console.error("Error creating resume:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { success: false, message: "Method not allowed" },
    { status: 405 }
  );
}
