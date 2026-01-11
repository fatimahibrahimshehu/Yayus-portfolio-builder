import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Portfolio from "@/models/Portfolio";
import User from "@/models/User";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const query = {};

    if (status === "published") {
      query.isPublished = true;
    } else if (status === "draft") {
      query.isPublished = false;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { customUrl: { $regex: search, $options: "i" } },
      ];
    }

    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    const portfolios = await Portfolio.find(query)
      .populate("userId", "firstName surname email")
      .sort(sort)
      .lean();

    return NextResponse.json({
      success: true,
      portfolios,
    });
  } catch (error) {
    console.error("Error fetching portfolios:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
