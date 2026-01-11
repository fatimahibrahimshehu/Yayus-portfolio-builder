// models/Resume.js
import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    portfolioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Portfolio",
    },

    templateId: {
      type: String,
      default: null,
    },

    title: {
      type: String,
      required: [true, "Resume title is required"],
      trim: true,
    },

    templateData: {
      type: Object,
      default: null,
    },
    
    sections: {
      personalInfo: {
        fullName: String,
        jobTitle: String,
        email: String,
        phone: String,
        location: String,
        summary: String,
        profileImage: String,
      },
      education: [
        {
          institution: String,
          degree: String,
          field: String,
          startDate: String,
          endDate: String,
          description: String,
          currentlyStudying: Boolean,
        },
      ],
      experience: [
        {
          company: String,
          position: String,
          startDate: String,
          endDate: String,
          description: String,
          currentlyWorking: Boolean,
          location: String,
        },
      ],
      skills: [
        {
          category: String,
          items: [String],
        },
      ],
      projects: [
        {
          title: String,
          description: String,
          technologies: [String],
          link: String,
          year: Number,
        },
      ],
      certifications: [
        {
          name: String,
          issuer: String,
          date: String,
          credentialId: String,
        },
      ],
      languages: [
        {
          language: String,
          proficiency: String,
        },
      ],
    },
    style: {
      fontFamily: { type: String, default: "Arial" },
      fontSize: { type: String, default: "12pt" },
      colorScheme: { type: String, default: "blue" },
      spacing: { type: String, default: "normal" },
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    lastGenerated: {
      type: Date,
      default: Date.now,
    },
    shareUrl: {
      type: String,
      unique: true,
      sparse: true,
    },
    filePath: {
      type: String,
    },
    fileSize: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
ResumeSchema.index({ userId: 1 });
ResumeSchema.index({ shareUrl: 1 }, { unique: true, sparse: true });

const Resume = mongoose.models.Resume || mongoose.model("Resume", ResumeSchema);
export default Resume;
