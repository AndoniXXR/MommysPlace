const mysql = require('mysql2/promise');

async function deleteAllBookmarks() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🗑️ Deleting all existing bookmarks...');
    
    const [result] = await connection.execute('DELETE FROM collection_items');
    console.log(`✅ Deleted ${result.affectedRows} bookmarks`);
    
    console.log('✨ Database cleaned. Now create a new bookmark from the frontend to test the new tag parsing!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

deleteAllBookmarks();
