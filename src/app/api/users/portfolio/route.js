import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Portfolio from "@/models/Portfolio";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const { userId, title, bio, skills, projects, links, contact, theme } =
      body;

    // Validate required fields
    if (!userId || !title || !bio) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Check if user already has a portfolio
    const existingPortfolio = await Portfolio.findOne({ userId });
    if (existingPortfolio) {
      return NextResponse.json(
        { success: false, message: "User already has a portfolio" },
        { status: 400 }
      );
    }

    // Generate custom URL
    const baseUrl = `${user.firstName.toLowerCase()}-${user.surname.toLowerCase()}`;
    let portfolioUrl = baseUrl;
    let counter = 1;

    // Check if URL exists and add counter
    while (await Portfolio.findOne({ customUrl: portfolioUrl })) {
      portfolioUrl = `${baseUrl}-${counter}`;
      counter++;
    }

    // Create portfolio
    const portfolio = new Portfolio({
      userId,
      title,
      bio,
      skills: skills || [],
      projects: projects || [],
      links: links || [],
      contact: contact || {},
      theme: theme || "light",
      customUrl: portfolioUrl,
      isPublished: false,
    });

    await portfolio.save();

    // Update user with portfolio ID
    user.portfolioId = portfolio._id;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Portfolio created successfully",
      portfolio,
    });
  } catch (error) {
    console.error("Error creating portfolio:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Server error" },
      { status: 500 }
    );
  }
}
