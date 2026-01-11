import mongoose from "mongoose";

const portfolioThemeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, "Theme name is required"],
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
    text: { type: String, default: "#212529" },
    accent: { type: String, default: "#ffc107" }
  },
  layout: {
    type: String,
    enum: ['standard', 'minimal', 'creative', 'professional'],
    default: 'standard'
  },
  features: [String],
  usageCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for faster queries
portfolioThemeSchema.index({ isActive: 1, category: 1 });
portfolioThemeSchema.index({ createdAt: -1 });

const PortfolioTheme = mongoose.models.PortfolioTheme || 
  mongoose.model("PortfolioTheme", portfolioThemeSchema);

export default PortfolioTheme;