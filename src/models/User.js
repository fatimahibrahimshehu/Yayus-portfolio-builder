import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    surname: {
      type: String,
      required: [true, "Surname is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    lastFailedLogin: {
      type: Date,
      default: null,
    },
    profile: {
      bio: {
        type: String,
        default: "",
        maxlength: [2000, "Bio cannot exceed 2000 characters"],
      },
      jobTitle: {
        type: String,
        default: "",
        trim: true,
      },
      location: {
        type: String,
        default: "",
        trim: true,
      },
      phone: {
        type: String,
        default: "",
        trim: true,
      },
      age: {
        type: Number,
        min: [1, "Age must be at least 1"],
        max: [150, "Age must be less than 150"],
      },
      gender: {
        type: String,
        enum: ["male", "female", "other", "prefer-not-to-say", ""],
        default: "",
      },
      education: {
        type: String,
        default: "",
        maxlength: [1000, "Education info too long"],
      },
      profileImage: {
        type: String,
        default: "",
      },
      coverImage: {
        type: String,
        default: "",
      },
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
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
    },
  },
  {
    timestamps: true,
  }
);

// Update the updatedAt field on save
UserSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Create indexes
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ "profile.jobTitle": 1 });
UserSchema.index({ isActive: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for full name
UserSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.surname}`;
});

// Method to get public profile data (excludes sensitive info)
UserSchema.methods.getPublicProfile = function () {
  const user = this.toObject();
  delete user.password;
  delete user.failedLoginAttempts;
  delete user.lastFailedLogin;
  return user;
};

// Method to check if user is locked out (e.g., too many failed attempts)
UserSchema.methods.isLockedOut = function () {
  return this.failedLoginAttempts >= 5; // Lock after 5 failed attempts
};

// Static method to find by email (case-insensitive)
UserSchema.statics.findByEmail = async function (email) {
  return this.findOne({ email: email.toLowerCase() });
};

const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
