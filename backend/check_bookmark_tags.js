const mysql = require('mysql2/promise');

async function checkBookmarkTags() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔍 Checking how tags are stored in bookmarks...');
    
    // Get recent bookmarks with their tag data
    const [bookmarks] = await connection.execute(`
      SELECT 
        id,
        original_post_id,
        source_api,
        tags_general,
        tags_artist,
        tags_character,
        tags_copyright,
        tags_species,
        tags_meta,
        tags_custom,
        api_data
      FROM collection_items 
      ORDER BY added_at DESC 
      LIMIT 3
    `);

    console.log('\n📋 Recent bookmarks and their tag structure:');
    
    bookmarks.forEach((bookmark, index) => {
      console.log(`\n--- Bookmark ${index + 1} ---`);
      console.log(`Post ID: ${bookmark.original_post_id}`);
      console.log(`Source: ${bookmark.source_api}`);
      
      console.log('\n🏷️ Tag Categories:');
      console.log('General:', JSON.parse(bookmark.tags_general || '[]'));
      console.log('Artist:', JSON.parse(bookmark.tags_artist || '[]'));
      console.log('Character:', JSON.parse(bookmark.tags_character || '[]'));
      console.log('Copyright:', JSON.parse(bookmark.tags_copyright || '[]'));
      console.log('Species:', JSON.parse(bookmark.tags_species || '[]'));
      console.log('Meta:', JSON.parse(bookmark.tags_meta || '[]'));
      console.log('Custom:', JSON.parse(bookmark.tags_custom || '[]'));
      
      // Check what's in api_data
      const apiData = JSON.parse(bookmark.api_data || '{}');
      console.log('\n📊 API Data keys:', Object.keys(apiData));
      
      if (apiData.tags) {
        console.log('API Data tags type:', Array.isArray(apiData.tags) ? 'array' : typeof apiData.tags);
        if (Array.isArray(apiData.tags)) {
          console.log('API Data tags sample:', apiData.tags.slice(0, 5));
        }
      }
      
      if (apiData.tag_categories) {
        console.log('API Data tag_categories keys:', Object.keys(apiData.tag_categories));
      }
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

checkBookmarkTags();
