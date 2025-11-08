import fs from 'fs';
import { analyzeResume } from './services/aiAgent.js';

console.log('\n🧪 Direct Agent Test (bypassing Express server)\n');
console.log('='.repeat(60));

async function testDirect() {
  try {
    // Read the example files
    const resumeText = fs.readFileSync('example-resume.txt', 'utf8');
    const jobText = fs.readFileSync('example-job.txt', 'utf8');

    console.log(`Resume length: ${resumeText.length} characters`);
    console.log(`Job description length: ${jobText.length} characters\n`);

    // Call the agent directly
    const suggestions = await analyzeResume(resumeText, jobText);

    console.log('\n📋 Results:');
    console.log('='.repeat(60));
    console.log(`Total suggestions: ${suggestions.length}\n`);

    suggestions.forEach((suggestion, index) => {
      console.log(`${index + 1}. [${suggestion.category?.toUpperCase() || 'GENERAL'}]`);
      console.log(`   Priority: ${suggestion.priority || 'N/A'}`);
      console.log(`   ${suggestion.suggestion}\n`);
    });

    console.log('✅ Test completed successfully!');
  } catch (error) {
    console.error('\n❌ Test failed:');
    console.error('Error:', error.message);
    if (error.response) {
      console.error('API Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testDirect();
