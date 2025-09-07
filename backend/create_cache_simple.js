const mysql = require('mysql2/promise');

async function createCacheTable() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: 'hola123',
        database: 'mommyapp'
    });

    try {
        console.log('📋 Creando tabla cache_entries...');
        
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS cache_entries (
                id INT AUTO_INCREMENT PRIMARY KEY,
                cache_key VARCHAR(255) UNIQUE NOT NULL,
                cache_value JSON NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_cache_key (cache_key),
                INDEX idx_expires_at (expires_at),
                INDEX idx_created_at (created_at)
            )
        `;
        
        await connection.execute(createTableSQL);
        console.log('✅ Tabla cache_entries creada exitosamente');
        
        // Verificar la tabla
        const [rows] = await connection.execute('DESCRIBE cache_entries');
        console.log('📊 Estructura de la tabla:');
        console.table(rows);
        
        // Contar registros
        const [countRows] = await connection.execute('SELECT COUNT(*) as total FROM cache_entries');
        console.log(`📈 Total de registros en cache: ${countRows[0].total}`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
        console.log('🔒 Conexión cerrada');
    }
}

createCacheTable();