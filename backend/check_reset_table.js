// Script para crear la tabla password_reset_tokens en MySQL
const mysql = require('mysql2/promise');

async function createPasswordResetTokensTable() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    // Verificar estructura de la tabla users primero
    console.log('🔍 Verificando estructura de la tabla users...');
    const [userColumns] = await connection.query(`DESCRIBE users`);
    console.table(userColumns);
    
    // Encontrar el tipo de la columna id en users
    const idColumn = userColumns.find(col => col.Field === 'id');
    const userIdType = idColumn ? idColumn.Type : 'INT';
    console.log(`📋 Tipo de columna users.id: ${userIdType}`);

    // Verificar si la tabla existe
    const [tables] = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = 'mommyapp' 
      AND TABLE_NAME = 'password_reset_tokens'
    `);

    if (tables.length === 0) {
      console.log('📋 Tabla password_reset_tokens no existe, creándola...');
      
      // Crear tabla sin foreign key primero
      await connection.query(`
        CREATE TABLE password_reset_tokens (
          id VARCHAR(36) PRIMARY KEY,
          user_id ${userIdType} NOT NULL,
          token VARCHAR(255) NOT NULL UNIQUE,
          expires_at DATETIME NOT NULL,
          used BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_token (token),
          INDEX idx_user_id (user_id),
          INDEX idx_expires_at (expires_at)
        )
      `);
      
      console.log('✅ Tabla password_reset_tokens creada exitosamente');
    } else {
      console.log('✅ Tabla password_reset_tokens ya existe');
    }

    // Verificar estructura de la tabla
    const [columns] = await connection.query(`DESCRIBE password_reset_tokens`);
    console.log('📊 Estructura de la tabla:');
    console.table(columns);

    // Verificar si hay usuarios en la tabla users
    const [users] = await connection.query(`
      SELECT id, username, email 
      FROM users 
      WHERE email = 'andonicarrillo79@gmail.com'
    `);

    if (users.length > 0) {
      console.log('✅ Usuario encontrado:', users[0]);
    } else {
      console.log('❌ Usuario con email andonicarrillo79@gmail.com NO encontrado');
      
      // Mostrar usuarios existentes
      const [allUsers] = await connection.query(`SELECT id, username, email FROM users LIMIT 5`);
      console.log('👥 Usuarios en la base de datos:');
      console.table(allUsers);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

createPasswordResetTokensTable();
