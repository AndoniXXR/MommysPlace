const mysql = require('mysql2/promise');

async function fixUserSessionsTable() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: 'hola123',
        database: 'mommyapp'
    });

    try {
        console.log('🔧 Verificando estructura de user_sessions...');
        
        // Verificar estructura actual
        const [structure] = await connection.execute('DESCRIBE user_sessions');
        console.log('📊 Estructura actual:');
        console.table(structure);
        
        // Arreglar el campo refresh_token si existe
        try {
            console.log('🔧 Modificando campo refresh_token para permitir NULL...');
            await connection.execute('ALTER TABLE user_sessions MODIFY COLUMN refresh_token TEXT NULL');
            console.log('✅ Campo refresh_token actualizado');
        } catch (error) {
            console.log('ℹ️ Campo refresh_token ya está correcto o no existe');
        }
        
        // Verificar si necesitamos añadir columnas faltantes
        const hasExpiresAt = structure.some(field => field.Field === 'expires_at');
        if (!hasExpiresAt) {
            console.log('🔧 Añadiendo campo expires_at...');
            await connection.execute('ALTER TABLE user_sessions ADD COLUMN expires_at TIMESTAMP NULL');
            console.log('✅ Campo expires_at añadido');
        }
        
        // Mostrar estructura final
        const [finalStructure] = await connection.execute('DESCRIBE user_sessions');
        console.log('📊 Estructura final:');
        console.table(finalStructure);
        
        // Limpiar sesiones existentes
        await connection.execute('DELETE FROM user_sessions');
        console.log('🧹 Sesiones existentes limpiadas');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
        console.log('🔒 Conexión cerrada');
    }
}

fixUserSessionsTable();