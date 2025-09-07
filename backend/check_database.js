const mysql = require('mysql2/promise');

async function checkDatabase() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: 3307,
        user: 'root',
        password: 'hola123',
        database: 'mommyapp'
    });

    try {
        console.log('🔍 Verificando estructura de base de datos...');
        
        // 1. Verificar tablas existentes
        console.log('\n📋 TABLAS:');
        const [tables] = await connection.execute('SHOW TABLES');
        console.table(tables);
        
        // 2. Verificar estructura de users
        console.log('\n👤 ESTRUCTURA TABLE USERS:');
        const [usersStructure] = await connection.execute('DESCRIBE users');
        console.table(usersStructure);
        
        // 3. Verificar estructura de user_sessions
        console.log('\n🔑 ESTRUCTURA TABLE USER_SESSIONS:');
        const [sessionsStructure] = await connection.execute('DESCRIBE user_sessions');
        console.table(sessionsStructure);
        
        // 4. Verificar si existe cache_entries
        console.log('\n💾 VERIFICANDO CACHE_ENTRIES:');
        try {
            const [cacheStructure] = await connection.execute('DESCRIBE cache_entries');
            console.log('✅ Tabla cache_entries existe');
            console.table(cacheStructure);
        } catch (error) {
            if (error.code === 'ER_NO_SUCH_TABLE') {
                console.log('❌ Tabla cache_entries NO existe - necesita crearse');
                
                // Crear tabla cache_entries
                console.log('🔧 Creando tabla cache_entries...');
                await connection.execute(`
                    CREATE TABLE cache_entries (
                        cache_key VARCHAR(512) PRIMARY KEY,
                        cache_value JSON NOT NULL,
                        expires_at TIMESTAMP NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        INDEX idx_cache_expires_at (expires_at)
                    )
                `);
                console.log('✅ Tabla cache_entries creada exitosamente');
            } else {
                throw error;
            }
        }
        
        // 5. Verificar algunos datos de prueba
        console.log('\n📊 DATOS EXISTENTES:');
        const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
        console.log(`Usuarios: ${userCount[0].count}`);
        
        const [sessionCount] = await connection.execute('SELECT COUNT(*) as count FROM user_sessions');
        console.log(`Sesiones: ${sessionCount[0].count}`);
        
        const [collectionCount] = await connection.execute('SELECT COUNT(*) as count FROM collections');
        console.log(`Colecciones: ${collectionCount[0].count}`);
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await connection.end();
        console.log('\n🔒 Conexión cerrada');
    }
}

checkDatabase();