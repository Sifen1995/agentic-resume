import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Test with llama-3.3-70b-versatile
const testModel = async (modelName) => {
  console.log(`\n🧪 Testing model: ${modelName}`);
  console.log('='  .repeat(50));

  try {
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: modelName,
        messages: [
          {
            role: 'user',
            content: 'Say "Hello! I am working correctly."'
          }
        ],
        max_tokens: 50
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Success!');
    console.log('Response:', response.data.choices[0].message.content);
    console.log('Model:', response.data.model);
    return true;
  } catch (error) {
    console.log('❌ Failed');
    if (error.response) {
      console.log('Error:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.log('Error:', error.message);
    }
    return false;
  }
};

// Test multiple models
(async () => {
  console.log('API Key:', GROQ_API_KEY ? 'Found ✓' : 'Missing ✗');

  await testModel('llama-3.3-70b-versatile');
  await testModel('llama-3.1-8b-instant');
  await testModel('llama3-70b-8192'); // This should fail
})();
