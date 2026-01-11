import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Resume from "@/models/Resume";
import { connectDB } from "@/lib/db";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid resume ID" },
        { status: 400 }
      );
    }

    const resume = await Resume.findById(id);
    if (!resume) {
      return NextResponse.json(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    // Increment view count
    resume.viewCount += 1;
    await resume.save();

    return NextResponse.json({
      success: true,
      resume,
    });
  } catch (error) {
    console.error("Error fetching resume:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
    const body = await request.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid resume ID" },
        { status: 400 }
      );
    }

    const resume = await Resume.findByIdAndUpdate(
      id,
      { $set: { ...body, lastGenerated: new Date() } },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return NextResponse.json(
        { success: false, message: "Resume not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Resume updated successfully",
      resume,
    });
  } catch (error) {
    console.error("Error updating resume:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error" },
      { status: 500 }
    );
  }
}
