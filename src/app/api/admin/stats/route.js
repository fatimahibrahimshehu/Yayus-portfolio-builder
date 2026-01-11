import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import Resume from "@/models/Resume";

export async function GET(request) {
  try {
    await connectDB();

    // Get total counts
    const totalUsers = await User.countDocuments({});
    const totalPortfolios = await Portfolio.countDocuments({});
    const totalResumes = await Resume.countDocuments({});

    // Get published portfolios
    const publishedPortfolios = await Portfolio.countDocuments({
      isPublished: true,
    });

    // Get download count
    const resumes = await Resume.find({});
    const resumeDownloads = resumes.reduce(
      (sum, r) => sum + (r.downloadCount || 0),
      0
    );

    // Get recent active users (last 24 hours)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentUsers = await User.find({
      lastLogin: { $gte: twentyFourHoursAgo },
    })
      .limit(5)
      .select("firstName surname email lastLogin isActive");

    // Get active users (logged in today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: today },
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalPortfolios,
        publishedPortfolios,
        totalResumes,
        resumeDownloads,
        recentUsers,
        systemHealth: "healthy", // You can add actual health checks here
      },
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
