import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";
import Portfolio from "@/models/Portfolio";

export async function GET() {
  try {
    await connectDB();

    // Get resume template usage
    const resumes = await Resume.find({}).select("template templateId").lean();
    const templateUsage = {};

    resumes.forEach((resume) => {
      if (resume.templateId) {
        templateUsage[resume.templateId] =
          (templateUsage[resume.templateId] || 0) + 1;
      } else if (resume.template) {
        // Fallback: count by template name if templateId not available
        const templateName = resume.template.toLowerCase();
        templateUsage[templateName] = (templateUsage[templateName] || 0) + 1;
      }
    });

    // Get portfolio theme usage
    const portfolios = await Portfolio.find({}).select("theme").lean();
    const themeUsage = {};

    portfolios.forEach((portfolio) => {
      if (portfolio.theme) {
        themeUsage[portfolio.theme] = (themeUsage[portfolio.theme] || 0) + 1;
      }
    });

    return NextResponse.json({
      success: true,
      templateUsage,
      themeUsage,
    });
  } catch (error) {
    console.error("Error fetching template usage:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
