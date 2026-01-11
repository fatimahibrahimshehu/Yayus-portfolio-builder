import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Resume from "@/models/Resume";
import User from "@/models/User";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const template = searchParams.get("template");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "downloadCount";

    const query = {};

    if (template && template !== "all") {
      query.template = template;
    }

    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }];
    }

    const sort = {};
    sort[sortBy] = -1;

    const resumes = await Resume.find(query)
      .populate("userId", "firstName surname email")
      .sort(sort)
      .lean();

    return NextResponse.json({
      success: true,
      resumes,
    });
  } catch (error) {
    console.error("Error fetching resumes:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}
