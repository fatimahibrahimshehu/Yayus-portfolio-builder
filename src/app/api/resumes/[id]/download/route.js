import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Resume from "@/models/Resume";
import { connectDB } from "@/lib/db";

export async function POST(request, { params }) {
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

    // Increment download count
    resume.downloadCount += 1;
    await resume.save();

    return NextResponse.json({
      success: true,
      message: "Download recorded",
      downloadCount: resume.downloadCount,
    });
  } catch (error) {
    console.error("Error recording download:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
