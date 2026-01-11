import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import mongoose from "mongoose";

const ResumeTemplate =
  mongoose.models.ResumeTemplate ||
  mongoose.model("ResumeTemplate", new mongoose.Schema({}));

export async function PATCH(request, { params }) {
  try {
    await connectDB();

    const { id } = params;
    const body = await request.json();

    const template = await ResumeTemplate.findByIdAndUpdate(
      id,
      { isActive: body.isActive, updatedAt: new Date() },
      { new: true }
    );

    if (!template) {
      return NextResponse.json(
        { success: false, message: "Template not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Template ${
        body.isActive ? "activated" : "deactivated"
      } successfully`,
      template,
    });
  } catch (error) {
    console.error("Error updating template status:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
