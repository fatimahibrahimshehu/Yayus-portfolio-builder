import { NextResponse } from "next/server";
import mongoose from "mongoose";
import User from "@/models/User";
import Resume from "@/models/Resume";
import Portfolio from "@/models/Portfolio";
import { connectDB } from "@/lib/db";

/**
 * GET /api/users/:id
 * Returns a user (no password), and populates resume and portfolio if present.
 */
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = params || {};
    if (!id) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid user ID" },
        { status: 400 }
      );
    }

    // Populate resumeId and portfolioId so client can read full objects
    const userDoc = await User.findById(id)
      .select("-password -__v")
      .populate([{ path: "resumeId" }, { path: "portfolioId" }])
      .lean();

    if (!userDoc) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Normalize for client: map _id -> id and attach resume/portfolio fields
    const user = { ...userDoc, id: userDoc._id.toString() };

    if (user.resumeId) {
      user.resume = user.resumeId;
    }
    if (user.portfolioId) {
      user.portfolio = user.portfolioId;
    }

    // Optionally remove the raw _id/resumeId/portfolioId if you don't want them on client
    delete user._id;
    // leaving resumeId/portfolioId out of the response to avoid confusion:
    delete user.resumeId;
    delete user.portfolioId;

    return NextResponse.json({ success: true, user }, { status: 200 });
  } catch (err) {
    console.error("[api/users/:id] Error fetching user:", err);
    return NextResponse.json(
      {
        success: false,
        message: "Server error while fetching user",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
