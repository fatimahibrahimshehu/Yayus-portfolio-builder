import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Portfolio from "@/models/Portfolio";
import User from "@/models/User";
import { connectDB } from "@/lib/db";

/* ---------- Helpers ---------- */

// Simple slugify function
function simpleSlugify(str = "") {
  return str
    .toString()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// Small random ID for fallback uniqueness
function smallId(len = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < len; i++)
    id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

// Validate and clean portfolio data
function cleanPortfolioData(data, user) {
  const {
    userId,
    title,
    bio,
    skills = [],
    projects = [],
    links = [],
    contact = {},
    theme = "light",
    themeData = {},
    profileImage = ""
  } = data;

  // Clean projects array
  const cleanedProjects = projects.map(project => ({
    title: project.title?.trim() || project.name?.trim() || "Untitled Project",
    description: project.description?.trim() || "No description available",
    technologies: Array.isArray(project.technologies)
      ? project.technologies.filter(t => t && t.trim() !== "")
      : (project.tech || []),
    link: project.link || "",
    year: project.year || new Date().getFullYear(),
    imageUrl: project.imageUrl || ""
  }));

  // Clean skills array
  const cleanedSkills = skills.filter(skill => skill && skill.trim() !== "");

  // Clean links array
  const cleanedLinks = links.filter(link => 
    link && link.platform && link.url && 
    link.platform.trim() !== "" && link.url.trim() !== ""
  );

  return {
    userId,
    title: title?.trim() || `${user.firstName} ${user.surname}'s Portfolio`,
    bio: bio?.trim() || "",
    skills: cleanedSkills,
    projects: cleanedProjects,
    links: cleanedLinks,
    contact: {
      email: contact?.email?.trim() || user.email || "",
      phone: contact?.phone?.trim() || user.profile?.phone || "",
      location: contact?.location?.trim() || user.profile?.location || "",
      name: `${user.firstName} ${user.surname}`
    },
    profileImage: profileImage?.trim() || user.profile?.profileImage || "",
    theme: theme?.trim() || "light",
    themeData: themeData || {},
    views: 0
  };
}

/* ---------- GET: Get portfolio by slug, userId, or paginated list ---------- */
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const customUrl = searchParams.get("url");
    const portfolioId = searchParams.get("id");
    const userId = searchParams.get("userId");

    // Get by ID (highest priority)
    if (portfolioId && mongoose.Types.ObjectId.isValid(portfolioId)) {
      const portfolio = await Portfolio.findById(portfolioId).lean().exec();
      if (!portfolio) {
        return NextResponse.json(
          { success: false, message: "Portfolio not found by ID" },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { success: true, portfolio, isPublished: !!portfolio.isPublished },
        { status: 200 }
      );
    }

    // Get by slug or customUrl
    const urlParam = slug || customUrl;
    if (urlParam) {
      const portfolio = await Portfolio.findOne({ customUrl: urlParam })
        .lean()
        .exec();

      if (!portfolio) {
        return NextResponse.json(
          { success: false, message: "Portfolio not found", slug: urlParam },
          { status: 404 }
        );
      }

      // Increment view count
      await Portfolio.findByIdAndUpdate(portfolio._id, {
        $inc: { views: 1 }
      });

      return NextResponse.json(
        { success: true, portfolio, isPublished: !!portfolio.isPublished },
        { status: 200 }
      );
    }

    // Get by userId
    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return NextResponse.json(
          { success: false, message: "Invalid userId" },
          { status: 400 }
        );
      }

      const portfolio = await Portfolio.findOne({ userId }).lean().exec();
      if (!portfolio) {
        return NextResponse.json(
          { success: false, message: "No portfolio found for this user" },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { success: true, portfolio, isPublished: !!portfolio.isPublished },
        { status: 200 }
      );
    }

    // No specific identifier provided - return paginated list
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10))
    );
    const skip = (page - 1) * limit;
    const isPublished = searchParams.get("isPublished"); // "true" or "false" or null
    const search = (searchParams.get("search") || "").trim();

    const query = {};
    if (isPublished === "true") query.isPublished = true;
    if (isPublished === "false") query.isPublished = false;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { bio: { $regex: search, $options: "i" } },
        { "contact.name": { $regex: search, $options: "i" } },
        { "projects.title": { $regex: search, $options: "i" } },
        { "skills": { $regex: search, $options: "i" } }
      ];
    }

    const [items, total] = await Promise.all([
      Portfolio.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      Portfolio.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);
    return NextResponse.json(
      {
        success: true,
        portfolios: items,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNext: page < totalPages,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/portfolio][GET] Error:", err);
    return NextResponse.json(
      { success: false, message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}

/* ---------- POST: Create or update portfolio ---------- */
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      userId,
      title,
      bio,
      skills,
      projects,
      links,
      contact,
      theme,
      themeData,
      profileImage,
      slug, // For updating existing portfolio
      id // Alternative ID for updating
    } = body || {};

    // Validate required fields for creation
    if (!userId && !slug && !id) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required field: userId (for creation) or slug/id (for update)",
        },
        { status: 400 }
      );
    }

    // UPDATE EXISTING PORTFOLIO (by slug or id)
    if (slug || id) {
      const query = {};
      if (id && mongoose.Types.ObjectId.isValid(id)) {
        query._id = id;
      } else if (slug) {
        query.customUrl = slug;
      }

      const updateData = {
        title: title?.trim(),
        bio: bio?.trim(),
        profileImage: profileImage?.trim(),
        skills: skills || [],
        projects: projects || [],
        links: links || [],
        contact: contact || {},
        theme: theme || "light",
        themeData: themeData || {},
        updatedAt: new Date()
      };

      // Remove undefined/null values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined || updateData[key] === null) {
          delete updateData[key];
        }
      });

      const portfolio = await Portfolio.findOneAndUpdate(
        query,
        { $set: updateData },
        { new: true, runValidators: true }
      ).exec();

      if (!portfolio) {
        return NextResponse.json(
          { success: false, message: "Portfolio not found for update" },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { 
          success: true, 
          message: "Portfolio updated successfully",
          portfolio 
        },
        { status: 200 }
      );
    }

    // CREATE NEW PORTFOLIO
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { success: false, message: "Invalid userId" },
        { status: 400 }
      );
    }

    // Validate user exists
    const user = await User.findById(userId).lean();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Clean and validate input data
    const cleanedData = cleanPortfolioData({
      userId,
      title,
      bio,
      skills,
      projects,
      links,
      contact,
      theme,
      themeData,
      profileImage
    }, user);

    // Check if user already has a portfolio
    const existingPortfolio = await Portfolio.findOne({ userId }).exec();
    if (existingPortfolio) {
      // Update existing portfolio
      const updatedPortfolio = await Portfolio.findByIdAndUpdate(
        existingPortfolio._id,
        { $set: cleanedData },
        { new: true, runValidators: true }
      ).exec();

      return NextResponse.json(
        { 
          success: true, 
          message: "Portfolio updated successfully",
          portfolio: updatedPortfolio 
        },
        { status: 200 }
      );
    }

    // Generate unique customUrl
    const base = user
      ? simpleSlugify(
          `${user.firstName || "user"}-${user.surname || "profile"}`
        )
      : `portfolio-${Date.now()}`;
    
    let candidate = base;
    let counter = 0;
    while (await Portfolio.exists({ customUrl: candidate })) {
      counter += 1;
      candidate = `${base}-${counter}`;
      if (counter > 10) {
        candidate = `${base}-${smallId(6)}`;
        break;
      }
    }
    const customUrl = candidate;

    // Create new portfolio with customUrl
    const portfolioData = {
      ...cleanedData,
      customUrl,
      isPublished: false
    };

    const portfolioDoc = new Portfolio(portfolioData);
    const savedPortfolio = await portfolioDoc.save();

    // Attach portfolio to user
    try {
      await User.findByIdAndUpdate(
        userId,
        { portfolioId: savedPortfolio._id },
        { new: true }
      ).exec();
    } catch (attachErr) {
      console.error(
        "[api/portfolio][POST] Failed to attach portfolio to user, rolling back:",
        attachErr
      );
      try {
        await Portfolio.findByIdAndDelete(savedPortfolio._id).exec();
      } catch (delErr) {
        console.error(
          "[api/portfolio][POST] Failed to delete portfolio during rollback:",
          delErr
        );
      }
      return NextResponse.json(
        {
          success: false,
          message: "Failed to attach portfolio to user",
          error: attachErr.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: "Portfolio created successfully",
        portfolio: savedPortfolio 
      },
      { status: 201 }
    );

  } catch (err) {
    console.error("[api/portfolio][POST] Error:", err);
    return NextResponse.json(
      { 
        success: false, 
        message: "Server error", 
        error: err.message 
      },
      { status: 500 }
    );
  }
}

/* ---------- PUT: Update portfolio by ID ---------- */
export async function PUT(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const portfolioId = searchParams.get("id");
    
    if (!portfolioId || !mongoose.Types.ObjectId.isValid(portfolioId)) {
      return NextResponse.json(
        { success: false, message: "Valid portfolio ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      title,
      bio,
      skills,
      projects,
      links,
      contact,
      theme,
      themeData,
      profileImage,
      isPublished
    } = body;

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (bio !== undefined) updateData.bio = bio.trim();
    if (profileImage !== undefined) updateData.profileImage = profileImage.trim();
    if (skills !== undefined) updateData.skills = skills;
    if (projects !== undefined) updateData.projects = projects;
    if (links !== undefined) updateData.links = links;
    if (contact !== undefined) updateData.contact = contact;
    if (theme !== undefined) updateData.theme = theme;
    if (themeData !== undefined) updateData.themeData = themeData;
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    
    updateData.updatedAt = new Date();

    const portfolio = await Portfolio.findByIdAndUpdate(
      portfolioId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).exec();

    if (!portfolio) {
      return NextResponse.json(
        { success: false, message: "Portfolio not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: "Portfolio updated successfully",
        portfolio 
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/portfolio][PUT] Error:", err);
    return NextResponse.json(
      { success: false, message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}

/* ---------- DELETE: Delete portfolio by ID ---------- */
export async function DELETE(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const portfolioId = searchParams.get("id");
    
    if (!portfolioId || !mongoose.Types.ObjectId.isValid(portfolioId)) {
      return NextResponse.json(
        { success: false, message: "Valid portfolio ID is required" },
        { status: 400 }
      );
    }

    // Find portfolio first to get userId
    const portfolio = await Portfolio.findById(portfolioId).exec();
    if (!portfolio) {
      return NextResponse.json(
        { success: false, message: "Portfolio not found" },
        { status: 404 }
      );
    }

    // Remove portfolio reference from user
    await User.findByIdAndUpdate(
      portfolio.userId,
      { $unset: { portfolioId: "" } }
    ).exec();

    // Delete the portfolio
    await Portfolio.findByIdAndDelete(portfolioId).exec();

    return NextResponse.json(
      { success: true, message: "Portfolio deleted successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/portfolio][DELETE] Error:", err);
    return NextResponse.json(
      { success: false, message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}

/* ---------- PATCH: Publish/Unpublish portfolio ---------- */
export async function PATCH(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const portfolioId = searchParams.get("id");
    const action = searchParams.get("action"); // "publish" or "unpublish"
    
    if (!portfolioId || !mongoose.Types.ObjectId.isValid(portfolioId)) {
      return NextResponse.json(
        { success: false, message: "Valid portfolio ID is required" },
        { status: 400 }
      );
    }

    if (!action || !["publish", "unpublish"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Valid action (publish/unpublish) is required" },
        { status: 400 }
      );
    }

    const isPublished = action === "publish";
    
    const portfolio = await Portfolio.findByIdAndUpdate(
      portfolioId,
      { $set: { isPublished, updatedAt: new Date() } },
      { new: true }
    ).exec();

    if (!portfolio) {
      return NextResponse.json(
        { success: false, message: "Portfolio not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: `Portfolio ${isPublished ? 'published' : 'unpublished'} successfully`,
        portfolio 
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/portfolio][PATCH] Error:", err);
    return NextResponse.json(
      { success: false, message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}