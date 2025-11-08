import express from "express";
import multer from "multer";
import dotenv from "dotenv";
import fs from "fs";
import cors from "cors";
import { analyzeResume, agentInfo } from "./services/aiAgent.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept text files only
    if (file.mimetype === "text/plain" || file.originalname.endsWith(".txt")) {
      cb(null, true);
    } else {
      cb(new Error("Only .txt files are allowed"));
    }
  },
});


// Root endpoint - Agent info
app.get("/", (req, res) => {
  res.json({
    message: "Resume Customizer Agent API",
    agent: agentInfo,
    endpoints: {
      "POST /customize": "Upload resume and job description to get suggestions",
      "GET /health": "Check API health status",
    },
    usage: {
      endpoint: "/customize",
      method: "POST",
      contentType: "multipart/form-data",
      fields: {
        resume: "resume.txt file",
        job: "job.txt file",
      },
    },
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    agent: agentInfo.name,
  });
});

// Main customization endpoint
app.post("/customize", upload.fields([{ name: "resume" }, { name: "job" }]), async (req, res) => {
  try {
    // Validate files were uploaded
    if (!req.files || !req.files["resume"] || !req.files["job"]) {
      return res.status(400).json({
        error: "Both resume and job files are required",
        received: {
          resume: !!req.files?.["resume"],
          job: !!req.files?.["job"],
        },
      });
    }

    const resumePath = req.files["resume"][0].path;
    const jobPath = req.files["job"][0].path;

    console.log(`\n📄 Processing files:`);
    console.log(`  Resume: ${req.files["resume"][0].originalname}`);
    console.log(`  Job: ${req.files["job"][0].originalname}`);

    // Read file contents
    const resumeText = fs.readFileSync(resumePath, "utf8");
    const jobText = fs.readFileSync(jobPath, "utf8");

    // Validate content is not empty
    if (!resumeText.trim() || !jobText.trim()) {
      // Cleanup files
      fs.unlinkSync(resumePath);
      fs.unlinkSync(jobPath);
      return res.status(400).json({
        error: "Files cannot be empty",
      });
    }

    // Call the AI agent
    const suggestions = await analyzeResume(resumeText, jobText);

    // Cleanup uploaded files
    fs.unlinkSync(resumePath);
    fs.unlinkSync(jobPath);

    // Return suggestions
    res.json({
      success: true,
      suggestions,
      metadata: {
        resumeLength: resumeText.length,
        jobDescriptionLength: jobText.length,
        suggestionsCount: suggestions.length,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error:", error.message);

    // Cleanup files if they exist
    if (req.files) {
      if (req.files["resume"]) fs.unlinkSync(req.files["resume"][0].path);
      if (req.files["job"]) fs.unlinkSync(req.files["job"][0].path);
    }

    res.status(500).json({
      error: "Failed to process request",
      message: error.message,
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: "File upload error",
      message: error.message,
    });
  }
  res.status(500).json({
    error: "Internal server error",
    message: error.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log("\n" + "=".repeat(60));
  console.log("🚀 Resume Customizer Agent");
  console.log("=".repeat(60));
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🤖 Agent: ${agentInfo.name}`);
  console.log(`🧠 Model: ${agentInfo.model} (${agentInfo.provider})`);
  console.log("=".repeat(60) + "\n");
});
