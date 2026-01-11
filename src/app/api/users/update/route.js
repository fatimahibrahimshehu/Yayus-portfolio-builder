import { NextResponse } from "next/server";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

export async function PUT(request) {
  try {
    await connectDB();

    const body = await request.json();
    console.log("Update API called with body:", JSON.stringify(body, null, 2));

    const { userId, ...updateData } = body;

    if (!userId) {
      console.error("No userId provided in request");
      return NextResponse.json(
        {
          error: "User ID is required",
          receivedData: body,
        },
        { status: 400 }
      );
    }

    // Validate ObjectId format
    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      console.error("Invalid userId format:", userId);
      return NextResponse.json(
        {
          error: "Invalid User ID format",
          userId: userId,
        },
        { status: 400 }
      );
    }

    console.log("Updating user ID:", userId, "with data:", updateData);

    // Update user in database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -failedLoginAttempts -lastFailedLogin");

    if (!updatedUser) {
      console.error("User not found with ID:", userId);
      return NextResponse.json(
        {
          error: "User not found",
          userId: userId,
        },
        { status: 404 }
      );
    }

    console.log("User updated successfully:", updatedUser._id);

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update API error:", error);

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const errors = {};
      Object.keys(error.errors).forEach((key) => {
        errors[key] = error.errors[key].message;
      });
      return NextResponse.json(
        {
          error: "Validation failed",
          details: errors,
          type: "validation",
        },
        { status: 400 }
      );
    }

    // Handle CastError (invalid ObjectId)
    if (error.name === "CastError") {
      return NextResponse.json(
        {
          error: "Invalid User ID format",
          details: error.message,
          type: "cast",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Database update failed",
        details: error.message,
        type: "database",
      },
      { status: 500 }
    );
  }
}
