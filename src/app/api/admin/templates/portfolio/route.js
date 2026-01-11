import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import mongoose from "mongoose";

const portfolioThemeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ["professional", "creative", "minimal", "modern", "classic"],
  },
  description: String,
  thumbnail: String,
  isActive: { type: Boolean, default: true },
  colors: {
    primary: { type: String, default: "#0d6efd" },
    secondary: { type: String, default: "#6c757d" },
    background: { type: String, default: "#ffffff" },
    text: { type: String, default: "#212529" },
    accent: { type: String, default: "#ffc107" },
  },
  layout: {
    type: String,
    enum: ["standard", "minimal", "creative", "professional"],
    default: "standard",
  },
  features: [String],
  usageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const PortfolioTheme =
  mongoose.models.PortfolioTheme ||
  mongoose.model("PortfolioTheme", portfolioThemeSchema);

export async function GET() {
  try {
    await connectDB();

    const themes = await PortfolioTheme.find({})
      .sort({ isActive: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      themes,
    });
  } catch (error) {
    console.error("Error fetching portfolio themes:", error);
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

    const theme = new PortfolioTheme({
      ...body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await theme.save();

    return NextResponse.json({
      success: true,
      message: "Theme created successfully",
      theme,
    });
  } catch (error) {
    console.error("Error creating theme:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
