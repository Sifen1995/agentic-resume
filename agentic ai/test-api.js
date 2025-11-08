import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';

const API_URL = 'http://localhost:3000';

async function testAPI() {
  console.log('\n🧪 Testing Resume Customizer Agent API\n');
  console.log('='.repeat(60));

  try {
    // Test 1: Health check
    console.log('\n[Test 1] Checking API health...');
    const healthResponse = await axios.get(`${API_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);

    // Test 2: Get agent info
    console.log('\n[Test 2] Getting agent info...');
    const infoResponse = await axios.get(`${API_URL}/`);
    console.log('✅ Agent info retrieved:');
    console.log('   Name:', infoResponse.data.agent.name);
    console.log('   Model:', infoResponse.data.agent.model);

    // Test 3: Upload files and get suggestions
    console.log('\n[Test 3] Uploading files and requesting suggestions...');

    const form = new FormData();
    form.append('resume', fs.createReadStream('example-resume.txt'));
    form.append('job', fs.createReadStream('example-job.txt'));

    const customizeResponse = await axios.post(
      `${API_URL}/customize`,
      form,
      {
        headers: form.getHeaders(),
      }
    );

    console.log('✅ Suggestions received!\n');
    console.log('Metadata:', customizeResponse.data.metadata);
    console.log(`\nSuggestions (${customizeResponse.data.suggestions.length}):`);
    console.log('─'.repeat(60));

    customizeResponse.data.suggestions.forEach((suggestion, index) => {
      console.log(`\n${index + 1}. [${suggestion.category?.toUpperCase() || 'GENERAL'}] - Priority: ${suggestion.priority || 'N/A'}`);
      console.log(`   ${suggestion.suggestion}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('✅ All tests passed!\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

// Run tests
testAPI();
