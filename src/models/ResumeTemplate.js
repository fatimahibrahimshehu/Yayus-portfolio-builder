import mongoose from "mongoose";

const resumeTemplateSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Template name is required"],
    trim: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['professional', 'creative', 'minimal', 'modern', 'classic']
  },
  description: String,
  thumbnail: String,
  isActive: { type: Boolean, default: true },
  colors: {
    primary: { type: String, default: "#0d6efd" },
    secondary: { type: String, default: "#6c757d" },
    background: { type: String, default: "#ffffff" },
    text: { type: String, default: "#212529" }
  },
  sections: {
    header: { type: Object, default: {} },
    experience: { type: Object, default: {} },
    education: { type: Object, default: {} },
    skills: { type: Object, default: {} },
    projects: { type: Object, default: {} }
  },
  usageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for faster queries
resumeTemplateSchema.index({ isActive: 1, category: 1 });
resumeTemplateSchema.index({ createdAt: -1 });

const ResumeTemplate = mongoose.models.ResumeTemplate || 
  mongoose.model("ResumeTemplate", resumeTemplateSchema);

export default ResumeTemplate;