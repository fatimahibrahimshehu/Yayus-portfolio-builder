import mongoose from "mongoose";

const PortfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Portfolio title is required"],
      trim: true,
    },
    bio: {
      type: String,
      required: [true, "Bio is required"],
      maxlength: [2000, "Bio cannot exceed 2000 characters"],
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    projects: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          required: true,
        },
        technologies: [String],
        link: String,
        year: Number,
        imageUrl: String,
      },
    ],
    links: [
      {
        platform: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
        icon: String,
      },
    ],
    contact: {
      email: String,
      phone: String,
      location: String,
      website: String,
    },
    profileImage: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    
    themeData: {
      type: Object,
      default: null,
    },
    layout: {
      type: String,
      default: "standard",
      enum: ["standard", "minimal", "creative", "professional"],
    },
    customUrl: {
      type: String,
      unique: true,
      sparse: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    lastViewed: {
      type: Date,
    },
    settings: {
      showEmail: { type: Boolean, default: true },
      showPhone: { type: Boolean, default: false },
      showLocation: { type: Boolean, default: true },
      allowContact: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

// Create index for customUrl for fast lookups
PortfolioSchema.index({ customUrl: 1 }, { unique: true, sparse: true });
PortfolioSchema.index({ userId: 1 });

const Portfolio =
  mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);
export default Portfolio;
