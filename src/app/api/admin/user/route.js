import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    console.log("[admin/users] GET request received");
    
    await connectDB();

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status'); // 'active', 'inactive'
    const search = searchParams.get('search') || '';

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    
    // Filter by active status
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }
    
    // Search by name or email
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { surname: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch users
    const users = await User.find(query)
      .select('-password') // Exclude password
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count
    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    console.log(`[admin/users] Fetched ${users.length} users`);

    return NextResponse.json({
      success: true,
      users: users.map(user => ({
        id: user._id.toString(),
        firstName: user.firstName,
        surname: user.surname,
        fullName: `${user.firstName} ${user.surname}`,
        email: user.email,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      })),
      pagination: {
        page,
        limit,
        totalUsers,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      filters: {
        status,
        search,
      }
    }, { status: 200 });

  } catch (err) {
    console.error("[admin/users] GET Error:", err);
    return NextResponse.json(
      { 
        success: false,
        message: "Server error while fetching users" 
      },
      { status: 500 }
    );
  }
}

// PATCH: Toggle user active status (NO AUTH - Development only)
export async function PATCH(request) {
  try {
    console.log("[admin/user] PATCH request received");
    
    const body = await request.json();
    const { userId, isActive } = body;

    // Validation
    if (!userId || typeof isActive !== 'boolean') {
      return NextResponse.json(
        { message: "User ID and isActive (boolean) are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Update user status
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { 
        isActive,
        updatedAt: new Date()
      },
      { new: true, select: '-password' }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const statusText = isActive ? 'activated' : 'deactivated';
    console.log(`[admin/user] User ${statusText}: ${updatedUser.email}`);

    return NextResponse.json({
      success: true,
      message: `User ${statusText} successfully`,
      user: {
        id: updatedUser._id.toString(),
        firstName: updatedUser.firstName,
        surname: updatedUser.surname,
        email: updatedUser.email,
        isActive: updatedUser.isActive,
      }
    }, { status: 200 });

  } catch (err) {
    console.error("[admin/user] PATCH Error:", err);
    return NextResponse.json(
      { 
        success: false,
        message: "Server error while updating user" 
      },
      { status: 500 }
    );
  }
}

// DELETE: Delete user (NO AUTH - Development only)
export async function DELETE(request) {
  try {
    console.log("[admin/user] DELETE request received");
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Delete user
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    console.log(`[admin/user] User deleted: ${deletedUser.email}`);

    return NextResponse.json({
      success: true,
      message: "User deleted successfully",
      deletedUser: {
        id: deletedUser._id.toString(),
        firstName: deletedUser.firstName,
        surname: deletedUser.surname,
        email: deletedUser.email,
      }
    }, { status: 200 });

  } catch (err) {
    console.error("[admin/user] DELETE Error:", err);
    return NextResponse.json(
      { 
        success: false,
        message: "Server error while deleting user" 
      },
      { status: 500 }
    );
  }
}

// PUT: Edit user details (NO AUTH - Development only)
export async function PUT(request) {
  try {
    console.log("[admin/user] PUT request received");
    
    const body = await request.json();
    const { userId, firstName, surname, email } = body;

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 }
      );
    }

    // Validate at least one field to update
    if (!firstName && !surname && !email) {
      return NextResponse.json(
        { message: "At least one field (firstName, surname, or email) is required to update" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if email already exists for another user
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await User.findOne({ 
        email: normalizedEmail,
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return NextResponse.json(
          { message: "Email already in use by another user" },
          { status: 409 }
        );
      }
    }

    // Prepare update object
    const updateData = { updatedAt: new Date() };
    if (firstName) updateData.firstName = firstName.trim();
    if (surname) updateData.surname = surname.trim();
    if (email) updateData.email = email.toLowerCase().trim();

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, select: '-password' }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    console.log(`[admin/user] User updated: ${updatedUser.email}`);

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      user: {
        id: updatedUser._id.toString(),
        firstName: updatedUser.firstName,
        surname: updatedUser.surname,
        email: updatedUser.email,
        isActive: updatedUser.isActive,
        updatedAt: updatedUser.updatedAt,
      }
    }, { status: 200 });

  } catch (err) {
    console.error("[admin/user] PUT Error:", err);
    return NextResponse.json(
      { 
        success: false,
        message: "Server error while updating user" 
      },
      { status: 500 }
    );
  }
}

// POST: Create new user (optional - for admin to create users)
export async function POST(request) {
  try {
    console.log("[admin/user] POST request received");
    
    const body = await request.json();
    const { firstName, surname, email, password } = body;

    // Validation
    if (!firstName || !surname || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Create user (in a real app, you'd hash the password)
    const newUser = await User.create({
      firstName: firstName.trim(),
      surname: surname.trim(),
      email: email.toLowerCase().trim(),
      password: password, // Note: You should hash this in production!
      isActive: true,
      createdAt: new Date(),
    });

    console.log(`[admin/user] User created by admin: ${newUser.email}`);

    return NextResponse.json({
      success: true,
      message: "User created successfully",
      user: {
        id: newUser._id.toString(),
        firstName: newUser.firstName,
        surname: newUser.surname,
        email: newUser.email,
        isActive: newUser.isActive,
        createdAt: newUser.createdAt,
      }
    }, { status: 201 });

  } catch (err) {
    console.error("[admin/user] POST Error:", err);
    return NextResponse.json(
      { 
        success: false,
        message: "Server error while creating user" 
      },
      { status: 500 }
    );
  }
}