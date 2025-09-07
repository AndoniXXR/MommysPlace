const mysql = require('mysql2/promise');

async function checkSources() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔍 Checking api_sources table...');
    const [sources] = await connection.execute('SELECT * FROM api_sources');
    console.log('📋 Available sources in database:');
    console.table(sources);

    console.log('\n🔍 Checking collection_items table structure...');
    const [columns] = await connection.execute('DESCRIBE collection_items');
    console.log('📋 collection_items columns:');
    console.table(columns);

    console.log('\n🔍 Checking foreign key constraints...');
    const [constraints] = await connection.execute(`
      SELECT 
        CONSTRAINT_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE TABLE_NAME = 'collection_items' 
      AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log('📋 Foreign key constraints:');
    console.table(constraints);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

checkSources();
