#!/usr/bin/env node

/**
 * Security Test Script
 * 
 * Este script verifica que las mejoras de seguridad implementadas funcionen correctamente.
 * Para usar: node security-check.js
 * 
 * Nota: Asegúrate de que el backend esté corriendo en puerto 3001
 */

const axios = require('axios');

// Simple color functions for compatibility
const colors = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`
};

const BASE_URL = 'http://localhost:8081';

class SecurityTester {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  async test(name, testFn) {
    process.stdout.write(`Testing ${name}... `);
    try {
      await testFn();
      console.log(colors.green('✓ PASSED'));
      this.passed++;
    } catch (error) {
      console.log(colors.red('✗ FAILED'));
      console.log(colors.red(`  Error: ${error.message}`));
      this.failed++;
    }
  }

  async checkServerRunning() {
    try {
      await axios.get(`${BASE_URL}/api/health`);
      console.log(colors.green('✓ Backend server is running'));
      return true;
    } catch (error) {
      console.log(colors.red('✗ Backend server is not running'));
      console.log(colors.yellow('Please start the backend server first: npm run dev'));
      return false;
    }
  }

  async testSecurityHeaders() {
    const response = await axios.get(`${BASE_URL}/api/health`);
    
    const requiredHeaders = [
      'x-content-type-options',
      'x-frame-options',
      'x-xss-protection',
      'strict-transport-security',
      'content-security-policy'
    ];

    for (const header of requiredHeaders) {
      if (!response.headers[header]) {
        throw new Error(`Missing security header: ${header}`);
      }
    }
  }

  async testWeakPasswordRejection() {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: 'testuser',
        password: '123',
        email: 'test@example.com'
      });
      
      if (response.data.success === true) {
        throw new Error('Weak password was accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Expected behavior
        return;
      }
      throw error;
    }
  }

  async testCommonPasswordRejection() {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: 'testuser2',
        password: 'password123',
        email: 'test2@example.com'
      });
      
      if (response.data.success === true) {
        throw new Error('Common password was accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Expected behavior
        return;
      }
      throw error;
    }
  }

  async testReservedUsernameRejection() {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: 'admin',
        password: 'StrongPass123!',
        email: 'admin@example.com'
      });
      
      if (response.data.success === true) {
        throw new Error('Reserved username was accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Expected behavior
        return;
      }
      throw error;
    }
  }

  async testXSSInputSanitization() {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: '<script>alert("xss")</script>',
        password: 'StrongPass123!',
        email: 'test@example.com'
      });
      
      if (response.data.success === true) {
        throw new Error('XSS input was accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Expected behavior - should be rejected
        return;
      }
      throw error;
    }
  }

  async testFailedLoginHandling() {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/login`, {
        username: 'nonexistentuser',
        password: 'wrongpassword'
      });
      
      if (response.data.success === true) {
        throw new Error('Invalid login was accepted');
      }
    } catch (error) {
      if (error.response && error.response.status === 401) {
        // Expected behavior
        return;
      }
      throw error;
    }
  }

  async testValidStrongPassword() {
    try {
      // This should pass validation but fail at DB level since we don't have real DB
      const response = await axios.post(`${BASE_URL}/api/auth/register`, {
        username: 'validuser123',
        password: 'StrongPass123!@#',
        email: 'valid@example.com'
      });
      
      // Should get past validation but fail at DB insert
      if (response.data.success === false && 
          !response.data.message.includes('Password must be') &&
          !response.data.message.includes('too common') &&
          !response.data.message.includes('reserved')) {
        // This is expected - validation passed but DB operation failed
        return;
      }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        // Expected - validation passed but DB not configured for tests
        return;
      }
      throw error;
    }
  }

  async runAllTests() {
    console.log(colors.cyan('🔐 Security Tests for Rule34 App\n'));

    const isRunning = await this.checkServerRunning();
    if (!isRunning) {
      return;
    }

    console.log('\n' + colors.cyan('Running security tests...\n'));

    await this.test('Security Headers Present', () => this.testSecurityHeaders());
    await this.test('Weak Password Rejection', () => this.testWeakPasswordRejection());
    await this.test('Common Password Rejection', () => this.testCommonPasswordRejection());
    await this.test('Reserved Username Rejection', () => this.testReservedUsernameRejection());
    await this.test('XSS Input Sanitization', () => this.testXSSInputSanitization());
    await this.test('Failed Login Handling', () => this.testFailedLoginHandling());
    await this.test('Valid Strong Password Validation', () => this.testValidStrongPassword());

    console.log('\n' + colors.cyan('Test Results:'));
    console.log(colors.green(`✓ Passed: ${this.passed}`));
    console.log(colors.red(`✗ Failed: ${this.failed}`));
    
    if (this.failed === 0) {
      console.log('\n' + colors.green('🎉 All security tests passed!'));
    } else {
      console.log('\n' + colors.red('❌ Some security tests failed. Please review the implementation.'));
    }
  }
}

// Run tests
const tester = new SecurityTester();
tester.runAllTests().catch(console.error);
