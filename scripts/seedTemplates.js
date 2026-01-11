const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio-builder';

// Resume Template Schema
const resumeTemplateSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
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

// Portfolio Theme Schema - FIXED LAYOUT ENUM
const portfolioThemeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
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
  // FIXED: Changed layout enum to match your original schema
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

// Define models
const ResumeTemplate = mongoose.models.ResumeTemplate || 
  mongoose.model('ResumeTemplate', resumeTemplateSchema);

const PortfolioTheme = mongoose.models.PortfolioTheme || 
  mongoose.model('PortfolioTheme', portfolioThemeSchema);

const defaultResumeTemplates = [
  {
    name: "Professional",
    category: "professional",
    description: "Clean, corporate-style resume perfect for job applications",
    isActive: true,
    colors: {
      primary: "#0d6efd",
      secondary: "#6c757d",
      background: "#ffffff",
      text: "#212529"
    }
  },
  {
    name: "Modern",
    category: "modern",
    description: "Contemporary design with bold colors and modern typography",
    isActive: true,
    colors: {
      primary: "#6f42c1",
      secondary: "#fd7e14",
      background: "#f8f9fa",
      text: "#212529"
    }
  },
  {
    name: "Creative",
    category: "creative",
    description: "Artistic layout for designers and creative professionals",
    isActive: true,
    colors: {
      primary: "#198754",
      secondary: "#ffc107",
      background: "#ffffff",
      text: "#212529"
    }
  },
  {
    name: "Minimal",
    category: "minimal",
    description: "Simple, clean design that focuses on content",
    isActive: true,
    colors: {
      primary: "#212529",
      secondary: "#adb5bd",
      background: "#ffffff",
      text: "#212529"
    }
  },
  {
    name: "Classic",
    category: "classic",
    description: "Traditional resume format that never goes out of style",
    isActive: true,
    colors: {
      primary: "#dc3545",
      secondary: "#0dcaf0",
      background: "#ffffff",
      text: "#212529"
    }
  }
];

const defaultPortfolioThemes = [
  {
    name: "Light Professional",
    category: "professional",
    description: "Clean white theme for corporate portfolios",
    isActive: true,
    colors: {
      primary: "#0d6efd",
      secondary: "#6c757d",
      background: "#ffffff",
      text: "#212529",
      accent: "#20c997"
    },
    layout: "professional", // FIXED: Changed from "modern" to "professional"
    features: ["Responsive", "Dark Mode", "Contact Form"]
  },
  {
    name: "Dark Professional",
    category: "professional",
    description: "Dark theme for modern corporate look",
    isActive: true,
    colors: {
      primary: "#6610f2",
      secondary: "#20c997",
      background: "#212529",
      text: "#f8f9fa",
      accent: "#ffc107"
    },
    layout: "professional",
    features: ["Responsive", "Light Mode", "Contact Form"]
  },
  {
    name: "Creative Blue",
    category: "creative",
    description: "Blue-themed creative portfolio for designers",
    isActive: true,
    colors: {
      primary: "#0d6efd",
      secondary: "#6c757d",
      background: "#f8f9fa",
      text: "#212529",
      accent: "#ff6b6b"
    },
    layout: "creative",
    features: ["Animated", "Project Gallery", "Skill Bars"]
  },
  {
    name: "Minimalist",
    category: "minimal",
    description: "Extremely clean and minimal design",
    isActive: true,
    colors: {
      primary: "#212529",
      secondary: "#adb5bd",
      background: "#ffffff",
      text: "#212529",
      accent: "#0dcaf0"
    },
    layout: "minimal",
    features: ["Fast Loading", "Simple Navigation", "Focus on Content"]
  },
  {
    name: "Modern Green",
    category: "modern",
    description: "Modern theme with green accents for developers",
    isActive: true,
    colors: {
      primary: "#198754",
      secondary: "#fd7e14",
      background: "#ffffff",
      text: "#212529",
      accent: "#6f42c1"
    },
    layout: "creative", // FIXED: Changed from "modern" to "creative"
    features: ["Code Highlighting", "GitHub Integration", "Live Demos"]
  }
];

async function seedDatabase() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    
    // Remove deprecated options
    await mongoose.connect(MONGODB_URI);
    
    console.log('✅ Connected to MongoDB');
    
    // Clear existing templates
    console.log('🧹 Clearing existing templates...');
    await ResumeTemplate.deleteMany({});
    await PortfolioTheme.deleteMany({});
    console.log('✅ Cleared existing templates');
    
    // Insert default templates
    console.log('📝 Seeding resume templates...');
    const resumeTemplates = await ResumeTemplate.insertMany(defaultResumeTemplates);
    console.log(`✅ Seeded ${resumeTemplates.length} resume templates`);
    
    console.log('🎨 Seeding portfolio themes...');
    const portfolioThemes = await PortfolioTheme.insertMany(defaultPortfolioThemes);
    console.log(`✅ Seeded ${portfolioThemes.length} portfolio themes`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Resume Templates: ${resumeTemplates.length}`);
    console.log(`   Portfolio Themes: ${portfolioThemes.length}`);
    
    // List the created templates
    console.log('\n📄 Resume Templates created:');
    resumeTemplates.forEach(t => console.log(`   - ${t.name} (${t.category})`));
    
    console.log('\n🎨 Portfolio Themes created:');
    portfolioThemes.forEach(t => console.log(`   - ${t.name} (${t.category}) - Layout: ${t.layout}`));
    
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();