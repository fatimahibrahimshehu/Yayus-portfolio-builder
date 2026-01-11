import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Portfolio from "@/models/Portfolio";

export async function GET(request) {
  try {
    await connectDB();

    const portfolios = await Portfolio.find({})
      .select("customUrl title isPublished userId")
      .limit(10);

    return NextResponse.json({
      success: true,
      message: "Debug endpoint",
      totalPortfolios: await Portfolio.countDocuments(),
      portfolios: portfolios,
      endpoints: {
        portfolioByUrl: "/api/users/portfolio/by-url/[customUrl]",
        createPortfolio: "/api/users/portfolio (POST)",
        updatePortfolio: "/api/users/portfolio/[id] (PUT)",
      },
    });
  } catch (error) {
    console.error("Debug error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
