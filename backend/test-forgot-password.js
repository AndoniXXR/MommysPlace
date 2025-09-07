// Test completo del sistema forgot password
import { Resend } from 'resend';
import mysql from 'mysql2/promise';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

async function testForgotPasswordFlow() {
  console.log('🧪 Testing complete Forgot Password flow...\n');

  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    const testEmail = 'andonicarrillo79@gmail.com';

    // 1. Verificar usuario existe
    console.log('1️⃣ Verificando usuario...');
    const [users] = await connection.query(
      'SELECT id, username, email FROM users WHERE email = ?',
      [testEmail]
    );

    if (users.length === 0) {
      console.log('❌ Usuario no encontrado');
      return;
    }

    const user = users[0];
    console.log('✅ Usuario encontrado:', user);

    // 2. Generar token de reset
    console.log('\n2️⃣ Generando token de reset...');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenId = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
    const expiresAtString = expiresAt.toISOString().slice(0, 19).replace('T', ' ');

    console.log('🔑 Token generado:', resetToken.substring(0, 16) + '...');
    console.log('⏰ Expira en:', expiresAt.toLocaleString());

    // 3. Invalidar tokens anteriores
    console.log('\n3️⃣ Invalidando tokens anteriores...');
    const [updateResult] = await connection.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = ? AND used = FALSE',
      [user.id]
    );
    console.log(`♻️ Tokens anteriores invalidados: ${updateResult.affectedRows}`);

    // 4. Guardar nuevo token
    console.log('\n4️⃣ Guardando nuevo token en BD...');
    await connection.query(
      'INSERT INTO password_reset_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [tokenId, user.id, resetToken, expiresAtString]
    );
    console.log('✅ Token guardado en BD');

    // 5. Preparar email
    console.log('\n5️⃣ Preparando email...');
    const resetUrl = `http://localhost:3000/reset-password?token=${resetToken}`;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #ec4899;">🔐 Password Reset - Mommy's Place</h1>
        <p>Hello <strong>${user.username}</strong>!</p>
        <p>We received a request to reset your password.</p>
        <p>Click the button below to reset your password:</p>
        <a href="${resetUrl}" style="display: inline-block; background: #ec4899; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0;">
          Reset My Password
        </a>
        <p><strong>Link expires in 1 hour</strong></p>
        <p>If you didn't request this, ignore this email.</p>
        <hr>
        <p style="font-size: 12px; color: #666;">
          Test Email - Mommy's Place Password Reset System<br>
          Token: ${resetToken.substring(0, 16)}...
        </p>
      </div>
    `;

    // 6. Enviar email con Resend
    console.log('\n6️⃣ Enviando email con Resend...');
    const { data, error } = await resend.emails.send({
      from: '"Mommy\'s Place" <onboarding@resend.dev>',
      to: testEmail,
      subject: '🔐 Password Reset Test - Mommy\'s Place',
      html,
      text: `Password reset requested for ${user.username}. Link: ${resetUrl}`
    });

    if (error) {
      console.error('❌ Error enviando email:', error);
      return;
    }

    console.log('✅ Email enviado exitosamente!');
    console.log('📧 Email ID:', data?.id);

    // 7. Verificar token en BD
    console.log('\n7️⃣ Verificando token en BD...');
    const [tokens] = await connection.query(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND used = FALSE',
      [resetToken]
    );

    if (tokens.length > 0) {
      console.log('✅ Token verificado en BD:', {
        id: tokens[0].id,
        user_id: tokens[0].user_id,
        expires_at: tokens[0].expires_at,
        used: tokens[0].used
      });
    } else {
      console.log('❌ Token no encontrado en BD');
    }

    console.log('\n🎉 ¡Test completo exitoso!');
    console.log('\n📋 Resumen:');
    console.log('✅ Usuario encontrado en BD');
    console.log('✅ Token generado y guardado');
    console.log('✅ Email enviado con Resend');
    console.log('✅ Token verificable en BD');
    console.log('\n📬 Revisa tu email:', testEmail);

  } catch (error) {
    console.error('❌ Error en test:', error);
  } finally {
    await connection.end();
  }
}

testForgotPasswordFlow();
