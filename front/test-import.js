// Test para verificar si ForgotPasswordModal se carga correctamente
import React from 'react';

// Test básico de import
try {
  const ForgotPasswordModal = require('@/components/ForgotPasswordModal').default;
  console.log('✅ ForgotPasswordModal imported successfully');
} catch (error) {
  console.error('❌ Error importing ForgotPasswordModal:', error);
}

console.log('🧪 Test completed');
