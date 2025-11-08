# Resume Customizer Agent

An **Agentic AI application** that automatically tailors resumes to job descriptions using the Groq API (Llama 3 model). This intelligent agent analyzes both documents and provides specific, actionable suggestions to improve resume alignment with job requirements.

## Features

- **Agentic AI Architecture**: Built with modular tools that the AI agent orchestrates
- **File Reader Tool**: Processes uploaded resume and job description files
- **Suggestion Tool**: Uses Groq's fast Llama 3 model for intelligent analysis
- **REST API**: Clean, production-ready Express.js server
- **Smart Analysis**: Identifies missing keywords, skill gaps, and improvement opportunities
- **Fast Inference**: Powered by Groq's ultra-fast LLM infrastructure

## Architecture

```
resume-customizer-agent/
├── index.js              # Main Express server
├── services/
│   └── aiAgent.js        # AI agent with tools (FileReader, Suggestion)
├── uploads/              # Temporary file storage
├── .env                  # API keys (not in git)
├── .env.example          # Template for environment variables
└── package.json          # Dependencies
```

## Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **AI Provider**: Groq API
- **Model**: Llama 3 70B (llama3-70b-8192)
- **File Upload**: Multer
- **HTTP Client**: Axios
- **Environment**: dotenv

## Installation

### Prerequisites

- Node.js 18+ installed
- Groq API key (get one free at [console.groq.com](https://console.groq.com))

### Setup

1. **Clone or download this project**

```bash
cd resume-customizer-agent
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Groq API key
# GROQ_API_KEY=your_actual_api_key_here
```

4. **Start the server**

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Usage

### Endpoints

| Method | Endpoint      | Description                              |
|--------|---------------|------------------------------------------|
| GET    | /             | Agent info and API documentation         |
| GET    | /health       | Health check                             |
| POST   | /customize    | Upload files and get suggestions         |

### Example: Get Suggestions

**Request**

```bash
curl -X POST http://localhost:3000/customize \
  -F "resume=@resume.txt" \
  -F "job=@job.txt"
```

**Response**

```json
{
  "success": true,
  "suggestions": [
    {
      "category": "skills",
      "suggestion": "Add 'React.js' to your technical skills section",
      "priority": "high"
    },
    {
      "category": "experience",
      "suggestion": "Highlight teamwork experience under your most recent role",
      "priority": "medium"
    },
    {
      "category": "keywords",
      "suggestion": "Include 'API integration' in your summary section",
      "priority": "high"
    }
  ],
  "metadata": {
    "resumeLength": 1247,
    "jobDescriptionLength": 892,
    "suggestionsCount": 3,
    "timestamp": "2025-11-08T04:30:00.000Z"
  }
}
```

## Testing with Example Files

### Using cURL

```bash
# Create example files
echo "Software Engineer with 5 years experience in Python and JavaScript..." > resume.txt
echo "Looking for a Senior Full-Stack Developer with React, Node.js, and AWS experience..." > job.txt

# Send request
curl -X POST http://localhost:3000/customize \
  -F "resume=@resume.txt" \
  -F "job=@job.txt"
```

### Using Postman

1. Create a new POST request to `http://localhost:3000/customize`
2. Go to Body > form-data
3. Add two file fields:
   - Key: `resume`, Value: select your resume.txt file
   - Key: `job`, Value: select your job.txt file
4. Send the request

### Using Python

```python
import requests

files = {
    'resume': open('resume.txt', 'rb'),
    'job': open('job.txt', 'rb')
}

response = requests.post('http://localhost:3000/customize', files=files)
print(response.json())
```

## Agent Workflow

The system follows an agentic AI pattern:

1. **User Action**: Uploads resume.txt and job.txt files
2. **Agent Step 1**: File Reader Tool reads both files
3. **Agent Step 2**: Analyzes job description for requirements
4. **Agent Step 3**: Compares resume against job requirements
5. **Agent Step 4**: Suggestion Tool generates improvements via Groq API
6. **Agent Output**: Returns structured JSON with actionable suggestions

## Configuration

### Environment Variables

| Variable       | Required | Default | Description                    |
|----------------|----------|---------|--------------------------------|
| GROQ_API_KEY   | Yes      | -       | Your Groq API key              |
| PORT           | No       | 3000    | Server port                    |

### Model Configuration

The agent uses `llama3-70b-8192` by default. You can modify this in `services/aiAgent.js`:

```javascript
const MODEL = "llama3-70b-8192"; // Change to other Groq models
```

Available models:
- `llama3-70b-8192` (recommended - fast & powerful)
- `llama3-8b-8192` (faster, less detailed)
- `mixtral-8x7b-32768` (alternative)

## Project Structure Details

### `index.js` - Main Server
- Express.js setup with CORS
- File upload handling with Multer
- Input validation
- Error handling
- API endpoints

### `services/aiAgent.js` - AI Agent Core
- **FileReaderTool**: Encapsulates file reading logic
- **SuggestionTool**: Interfaces with Groq API
- **analyzeResume**: Main orchestration function
- Agent metadata and introspection

## Error Handling

The API provides clear error messages:

```json
{
  "error": "Both resume and job files are required",
  "received": {
    "resume": false,
    "job": true
  }
}
```

Common errors:
- Missing files (400)
- Empty files (400)
- Invalid file types (400)
- AI API failures (500)
- File size too large (400)

## Deployment

### Local/Cloud Deployment

This app can be deployed to:
- **Vercel**: Add `vercel.json` configuration
- **Render**: Works out of the box
- **Railway**: Auto-detects Node.js
- **Replit**: Just run `npm start`
- **Heroku**: Add Procfile

### Docker (Optional)

```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Development

### File Watching

```bash
npm run dev  # Uses nodemon for auto-reload
```

### Logging

The agent provides detailed console output:

```
🤖 Resume Customizer Agent - Starting Analysis
==================================================

[Step 1] Initializing agent tools...
[Step 2] Agent Action: Reading uploaded files...
  ✓ Resume loaded: 1247 characters
  ✓ Job description loaded: 892 characters
[Step 3] Agent Action: Analyzing and generating suggestions...
  → Using model: llama3-70b-8192
[Step 4] Agent Action: Structuring recommendations...
  ✓ Generated 5 suggestions

==================================================
✅ Agent Analysis Complete
```

## Troubleshooting

### "Missing API key" error
- Ensure `.env` file exists with valid `GROQ_API_KEY`
- Check the key at [console.groq.com](https://console.groq.com)

### "Only .txt files allowed" error
- Make sure files have `.txt` extension
- Files must have `text/plain` MIME type

### Port already in use
- Change PORT in `.env` file
- Or stop the process using port 3000

## License

MIT

## Contributing

Feel free to open issues or submit pull requests to improve the agent!

## Future Enhancements

- [ ] Add web interface for file upload
- [ ] Support PDF resume parsing
- [ ] Generate customized resume output
- [ ] Add multiple AI provider support (OpenAI, Claude)
- [ ] Batch processing for multiple jobs
- [ ] Save and track suggestions history

---

Built with the power of Agentic AI and Groq's blazing-fast inference.
