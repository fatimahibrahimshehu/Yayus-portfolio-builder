import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ResumeTemplate from "@/models/ResumeTemplate";
import PortfolioTheme from "@/models/PortfolioTheme";

export async function GET(request) {
  try {
    await connectDB();

    // Get only active templates
    const [resumeTemplates, portfolioThemes] = await Promise.all([
      ResumeTemplate.find({ isActive: true })
        .select("name description category colors")
        .lean(),
      PortfolioTheme.find({ isActive: true })
        .select("name description category colors layout")
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      resumeTemplates,
      portfolioThemes,
    });
  } catch (error) {
    console.error("Error fetching active templates:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
