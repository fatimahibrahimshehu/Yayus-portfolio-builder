import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ResumeTemplate from "@/models/ResumeTemplate";

export async function GET() {
  try {
    await connectDB();
    
    const templates = await ResumeTemplate.find({})
      .sort({ isActive: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      templates
    });
  } catch (error) {
    console.error("Error fetching resume templates:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    
    const body = await request.json();
    
    const template = new ResumeTemplate({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await template.save();

    return NextResponse.json({
      success: true,
      message: "Template created successfully",
      template
    });
  } catch (error) {
    console.error("Error creating template:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}