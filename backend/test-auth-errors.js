#!/usr/bin/env node

/**
 * Complete Authentication Error Testing Script
 * Tests all different error scenarios for better UX
 */

const axios = require('axios');

async function testDuplicateUsername() {
  console.log('🧪 Testing duplicate username...');
  const testUser = {
    username: 'testuser_fixed', // Use a fixed username that might already exist
    email: `test_${Date.now()}@example.com`,
    password: 'ValidPass123!'
  };

  try {
    // First registration
    await axios.post('http://localhost:8081/api/auth/register', testUser);
    console.log('✅ First registration successful');
    
    // Try to register again with same username
    const duplicateUser = {
      ...testUser,
      email: `different_${Date.now()}@example.com`
    };
    
    await axios.post('http://localhost:8081/api/auth/register', duplicateUser);
    console.log('❌ Duplicate username was accepted (should not happen)');
    
  } catch (error) {
    if (error.response && error.response.status === 409) {
      console.log('✅ Duplicate username correctly rejected');
      console.log('Error message:', error.response.data.message || error.response.data.error);
    } else {
      console.log('⚠️ Unexpected error:', error.response?.data || error.message);
    }
  }
}

async function testDuplicateEmail() {
  console.log('\n🧪 Testing duplicate email...');
  const fixedEmail = 'fixed_test@example.com';
  
  try {
    // First registration
    const firstUser = {
      username: `user1_${Date.now()}`,
      email: fixedEmail,
      password: 'ValidPass123!'
    };
    
    await axios.post('http://localhost:8081/api/auth/register', firstUser);
    console.log('✅ First registration successful');
    
    // Try to register again with same email
    const secondUser = {
      username: `user2_${Date.now()}`,
      email: fixedEmail,
      password: 'ValidPass123!'
    };
    
    await axios.post('http://localhost:8081/api/auth/register', secondUser);
    console.log('❌ Duplicate email was accepted (should not happen)');
    
  } catch (error) {
    if (error.response && error.response.status === 409) {
      console.log('✅ Duplicate email correctly rejected');
      console.log('Error message:', error.response.data.message || error.response.data.error);
    } else {
      console.log('⚠️ Unexpected error:', error.response?.data || error.message);
    }
  }
}

async function testInvalidLogin() {
  console.log('\n🧪 Testing invalid login credentials...');
  
  try {
    const response = await axios.post('http://localhost:8081/api/auth/login', {
      usernameOrEmail: 'nonexistent_user_12345',
      password: 'wrongpassword'
    });
    
    console.log('❌ Invalid login was accepted (should not happen)');
    
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ Invalid login correctly rejected');
      console.log('Error message:', error.response.data.message || error.response.data.error);
    } else {
      console.log('⚠️ Unexpected error:', error.response?.data || error.message);
    }
  }
}

async function testValidLoginAfterRegistration() {
  console.log('\n🧪 Testing valid login after registration...');
  
  const testUser = {
    username: `logintest_${Date.now()}`,
    email: `logintest_${Date.now()}@example.com`,
    password: 'ValidPass123!'
  };

  try {
    // Register first
    await axios.post('http://localhost:8081/api/auth/register', testUser);
    console.log('✅ Registration successful');
    
    // Now try to login
    const loginResponse = await axios.post('http://localhost:8081/api/auth/login', {
      usernameOrEmail: testUser.username,
      password: testUser.password
    });
    
    console.log('✅ Login successful after registration');
    console.log('User ID:', loginResponse.data.data.user.id);
    
  } catch (error) {
    console.log('❌ Login failed after registration:', error.response?.data || error.message);
  }
}

async function testPasswordValidation() {
  console.log('\n🧪 Testing password validation messages...');
  
  const testCases = [
    { password: '123', expectedError: 'at least 8 characters' },
    { password: 'alllowercase123!', expectedError: 'uppercase letter' },
    { password: 'ALLUPPERCASE123!', expectedError: 'lowercase letter' },
    { password: 'NoNumbers!', expectedError: 'number' },
    { password: 'NoSpecialChar123', expectedError: 'special character' },
    { password: 'password123', expectedError: 'too common' }
  ];

  for (const testCase of testCases) {
    try {
      await axios.post('http://localhost:8081/api/auth/register', {
        username: `test_${Date.now()}`,
        email: `test_${Date.now()}@example.com`,
        password: testCase.password
      });
      
      console.log(`❌ Password "${testCase.password}" was accepted (should be rejected)`);
      
    } catch (error) {
      if (error.response && error.response.status === 400) {
        const errorData = error.response.data;
        const errors = errorData.meta?.validationErrors || [errorData.error];
        const foundExpectedError = errors.some(err => 
          err.toLowerCase().includes(testCase.expectedError.toLowerCase())
        );
        
        if (foundExpectedError) {
          console.log(`✅ Password "${testCase.password}" correctly rejected - ${testCase.expectedError}`);
        } else {
          console.log(`⚠️ Password "${testCase.password}" rejected but wrong error: ${errors[0]}`);
        }
      }
    }
  }
}

async function runAllTests() {
  console.log('🔐 Complete Authentication Error Testing\n');

  try {
    // Check if server is running
    await axios.get('http://localhost:8081/api/health');
    console.log('✅ Backend server is running\n');
    
    await testDuplicateUsername();
    await testDuplicateEmail();
    await testInvalidLogin();
    await testValidLoginAfterRegistration();
    await testPasswordValidation();
    
    console.log('\n🎉 All tests completed!');
    console.log('\n💡 Now try the frontend to see the improved error messages:');
    console.log('   - Go to http://localhost:3000');
    console.log('   - Try registering with existing credentials');
    console.log('   - Try logging in with wrong credentials');
    console.log('   - Notice the specific, helpful error messages');
    
  } catch (error) {
    console.log('❌ Backend server is not running or not responding');
    console.log('Please start the backend server with: npm run dev');
  }
}

runAllTests();
