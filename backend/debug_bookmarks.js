const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'hola123',
  host: 'localhost',
  database: 'rule34app_db',
  port: 5432
});

async function debugBookmarks() {
  try {
    console.log('🔍 Debugging bookmark data in PostgreSQL...');
    console.log('===============================================\n');

    // Check users table
    console.log('1. USERS TABLE:');
    const usersResult = await pool.query('SELECT id, username, email FROM users');
    console.table(usersResult.rows);

    // Check collections table  
    console.log('\n2. COLLECTIONS TABLE:');
    const collectionsResult = await pool.query(`
      SELECT id, name, user_id, created_at, updated_at 
      FROM collections 
      ORDER BY created_at DESC
    `);
    console.table(collectionsResult.rows);

    // Check collection_items table
    console.log('\n3. COLLECTION_ITEMS TABLE:');
    const itemsResult = await pool.query(`
      SELECT 
        ci.id,
        ci.collection_id,
        ci.post_id,
        ci.title,
        ci.thumbnail_url,
        ci.source,
        ci.rating,
        ci.added_at,
        c.name as collection_name,
        c.user_id
      FROM collection_items ci
      JOIN collections c ON ci.collection_id = c.id
      ORDER BY ci.added_at DESC
    `);
    console.table(itemsResult.rows);

    // Check for the specific user mentioned in logs (b66d0f17-9ade-418c-9376-6d23dcd209af)
    const userId = 'b66d0f17-9ade-418c-9376-6d23dcd209af';
    console.log(`\n4. BOOKMARKS FOR USER ${userId}:`);
    
    const userBookmarksResult = await pool.query(`
      SELECT 
        ci.post_id,
        ci.title,
        ci.source,
        ci.rating,
        ci.added_at,
        c.name as collection_name
      FROM collection_items ci
      JOIN collections c ON ci.collection_id = c.id
      WHERE c.user_id = $1 AND c.name = 'Bookmarks'
      ORDER BY ci.added_at DESC
    `, [userId]);
    
    console.log(`Found ${userBookmarksResult.rows.length} bookmarks for this user:`);
    console.table(userBookmarksResult.rows);

    // Check for duplicate collections
    console.log('\n5. CHECKING FOR DUPLICATE BOOKMARK COLLECTIONS:');
    const duplicatesResult = await pool.query(`
      SELECT user_id, name, COUNT(*) as count
      FROM collections 
      WHERE name = 'Bookmarks'
      GROUP BY user_id, name
      HAVING COUNT(*) > 1
    `);
    
    if (duplicatesResult.rows.length > 0) {
      console.log('⚠️ Found duplicate bookmark collections:');
      console.table(duplicatesResult.rows);
    } else {
      console.log('✅ No duplicate bookmark collections found');
    }

    // Check specific posts mentioned by user (5826941)
    console.log('\n6. CHECKING FOR SPECIFIC POST (5826941):');
    const specificPostResult = await pool.query(`
      SELECT * FROM collection_items 
      WHERE post_id = '5826941'
    `);
    
    if (specificPostResult.rows.length > 0) {
      console.log('✅ Found post 5826941 in database:');
      console.table(specificPostResult.rows);
    } else {
      console.log('❌ Post 5826941 not found in database');
    }

    console.log('\n===============================================');
    console.log('Debug complete!');
    
  } catch (error) {
    console.error('❌ Error debugging database:', error);
  } finally {
    await pool.end();
  }
}

debugBookmarks();