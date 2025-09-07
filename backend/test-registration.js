#!/usr/bin/env node

/**
 * Quick Registration Test
 * Tests the registration endpoint with detailed error reporting
 */

const axios = require('axios');

async function testRegistration() {
  const testUser = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: 'ValidPass123!'
  };

  console.log('🧪 Testing registration with:', {
    username: testUser.username,
    email: testUser.email,
    password: '***hidden***'
  });

  try {
    const response = await axios.post('http://localhost:8081/api/auth/register', testUser, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('✅ Registration successful!');
    console.log('Response:', response.data);
    
  } catch (error) {
    if (error.response) {
      console.log(`❌ Registration failed with status ${error.response.status}`);
      console.log('Error response:', error.response.data);
      
      if (error.response.status === 429) {
        console.log('🚨 Rate limit exceeded - this is expected during testing');
      } else if (error.response.status === 400) {
        console.log('🔍 Validation error - check the error message above');
      }
    } else if (error.request) {
      console.log('❌ No response from server');
      console.log('Request error:', error.message);
    } else {
      console.log('❌ Request setup error:', error.message);
    }
  }
}

// Test weak password
async function testWeakPassword() {
  console.log('\n🧪 Testing weak password validation...');
  
  try {
    const response = await axios.post('http://localhost:8081/api/auth/register', {
      username: 'testuser_weak',
      email: 'weak@example.com',
      password: '123'
    });
    
    console.log('❌ Weak password was accepted (this should not happen)');
    
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Weak password correctly rejected');
      console.log('Error message:', error.response.data.message || error.response.data.error);
    } else {
      console.log('⚠️ Unexpected error:', error.response?.data || error.message);
    }
  }
}

async function runTests() {
  console.log('🔐 Registration Tests\n');
  
  try {
    // Check if server is running
    await axios.get('http://localhost:8081/api/health');
    console.log('✅ Backend server is running\n');
    
    await testRegistration();
    await testWeakPassword();
    
  } catch (error) {
    console.log('❌ Backend server is not running or not responding');
    console.log('Please start the backend server with: npm run dev');
  }
}

runTests();
