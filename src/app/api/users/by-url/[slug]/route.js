import { NextResponse } from "next/server";
import Portfolio from "@/models/Portfolio";
import { connectDB } from "@/lib/db";

export async function GET(request, { params }) {
  try {
    await connectDB();
    
    const { slug } = params;
    
    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Portfolio URL is required" },
        { status: 400 }
      );
    }

    console.log("Fetching portfolio with slug:", slug);

    // Find portfolio by custom URL
    const portfolio = await Portfolio.findOne({ customUrl: slug });
    
    console.log("Found portfolio:", portfolio ? portfolio._id : "Not found");

    if (!portfolio) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Portfolio not found",
          requestedSlug: slug
        },
        { status: 404 }
      );
    }

    // Check if portfolio is published
    if (!portfolio.isPublished) {
      console.log("Portfolio found but not published:", portfolio._id);
      return NextResponse.json(
        { 
          success: true, 
          message: "Portfolio is not published",
          portfolio: portfolio,
          isPreview: true
        },
        { status: 200 }
      );
    }

    console.log("Portfolio found and published:", portfolio._id);
    return NextResponse.json({
      success: true,
      portfolio,
      isPreview: false
    });
  } catch (error) {
    console.error("Error fetching portfolio by URL:", error);
    return NextResponse.json(
      { 
        success: false, 
        message: "Server error",
        error: error.message 
      },
      { status: 500 }
    );
  }
}