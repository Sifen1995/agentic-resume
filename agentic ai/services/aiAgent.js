import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const MODEL = "llama-3.3-70b-versatile"; // Latest Groq Llama model

/**
 * File Reader Tool - Simulates an agent tool that reads file content
 * In a real agentic system, this would be a tool the AI can call
 */
class FileReaderTool {
  constructor(resumeText, jobText) {
    this.resumeText = resumeText;
    this.jobText = jobText;
  }

  getResumeContent() {
    return this.resumeText;
  }

  getJobContent() {
    return this.jobText;
  }

  getToolDescription() {
    return {
      name: "file_reader",
      description: "Reads the content of uploaded resume and job description files",
      parameters: {
        file_type: ["resume", "job"],
      },
    };
  }
}

/**
 * Suggestion Tool - Uses Groq API to generate resume improvement suggestions
 */
class SuggestionTool {
  async generateSuggestions(resumeText, jobText) {
    const systemPrompt = `You are a Resume Tailor Agent. Your job is to analyze a resume and a job description, then provide specific, actionable suggestions to improve the resume's alignment with the job requirements.

Your analysis should:
1. Identify missing keywords from the job description
2. Suggest specific additions to different resume sections (Summary, Experience, Skills, etc.)
3. Highlight gaps in qualifications or experience
4. Recommend rephrasing to better match the job requirements

Format your response as a JSON array of suggestion objects. Each suggestion should be clear, specific, and actionable.`;

    const userPrompt = `Analyze the following resume and job description. Provide specific improvement suggestions.

**RESUME:**
${resumeText}

**JOB DESCRIPTION:**
${jobText}

Provide your suggestions as a JSON array with this format:
[
  {
    "category": "skills|experience|summary|keywords",
    "suggestion": "Specific actionable suggestion",
    "priority": "high|medium|low"
  }
]

Return ONLY the JSON array, no additional text.`;

    try {
      const response = await axios.post(
        GROQ_API_URL,
        {
          model: MODEL,
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2048,
          top_p: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error("Error calling Groq API:", error.response?.data || error.message);
      throw new Error("Failed to generate suggestions from AI");
    }
  }

  getToolDescription() {
    return {
      name: "suggestion_generator",
      description: "Analyzes resume and job description to generate improvement suggestions",
      parameters: {
        resume_text: "string",
        job_text: "string",
      },
    };
  }
}

/**
 * Main Agent - Orchestrates the tools and workflow
 * This is the "brain" that coordinates the agentic behavior
 */
export async function analyzeResume(resumeText, jobText) {
  console.log("\n> Resume Customizer Agent - Starting Analysis");
  console.log("=" .repeat(50));

  // Step 1: Initialize tools
  console.log("\n[Step 1] Initializing agent tools...");
  const fileReader = new FileReaderTool(resumeText, jobText);
  const suggestionTool = new SuggestionTool();

  // Step 2: Agent reads the files using File Reader Tool
  console.log("[Step 2] Agent Action: Reading uploaded files...");
  const resume = fileReader.getResumeContent();
  const job = fileReader.getJobContent();
  console.log(`   Resume loaded: ${resume.length} characters`);
  console.log(`   Job description loaded: ${job.length} characters`);

  // Step 3: Agent analyzes and generates suggestions using Suggestion Tool
  console.log("[Step 3] Agent Action: Analyzing and generating suggestions...");
  console.log(`  � Using model: ${MODEL}`);
  const rawSuggestions = await suggestionTool.generateSuggestions(resume, job);

  // Step 4: Parse and structure the results
  console.log("[Step 4] Agent Action: Structuring recommendations...");
  let suggestions;
  try {
    // Try to parse as JSON
    const jsonMatch = rawSuggestions.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      suggestions = JSON.parse(jsonMatch[0]);
    } else {
      // Fallback: split by lines and create simple suggestions
      suggestions = rawSuggestions
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) => ({
          category: "general",
          suggestion: line.replace(/^[-*]\s*/, "").trim(),
          priority: "medium",
        }));
    }
  } catch (error) {
    console.error("  � JSON parsing failed, using raw text format");
    suggestions = [
      {
        category: "general",
        suggestion: rawSuggestions,
        priority: "medium",
      },
    ];
  }

  console.log(`   Generated ${suggestions.length} suggestions`);
  console.log("\n" + "=".repeat(50));
  console.log(" Agent Analysis Complete\n");

  return suggestions;
}

/**
 * Agent metadata for introspection
 */
export const agentInfo = {
  name: "Resume Customizer Agent",
  version: "1.0.0",
  description: "An agentic AI that tailors resumes to job descriptions using Groq/Llama",
  capabilities: [
    "File reading and processing",
    "Resume analysis",
    "Job description parsing",
    "Keyword extraction",
    "Suggestion generation",
  ],
  tools: [
    {
      name: "FileReaderTool",
      purpose: "Reads and provides access to uploaded files",
    },
    {
      name: "SuggestionTool",
      purpose: "Generates AI-powered improvement suggestions",
    },
  ],
  model: MODEL,
  provider: "Groq",
};
