const mysql = require('mysql2/promise');

async function fixExistingBookmarkTags() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔧 Fixing existing bookmark tags...');
    
    // Get all bookmarks that need fixing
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
        tags_meta
      FROM collection_items
    `);

    console.log(`📋 Found ${bookmarks.length} bookmarks to process`);
    
    let fixedCount = 0;
    let alreadyValidCount = 0;

    for (const bookmark of bookmarks) {
      let needsUpdate = false;
      const updates = {};
      
      const categories = ['tags_general', 'tags_artist', 'tags_character', 'tags_copyright', 'tags_species', 'tags_meta'];
      
      categories.forEach(category => {
        const tagData = bookmark[category];
        
        if (tagData) {
          try {
            // Try to parse as JSON first
            JSON.parse(tagData);
            // If successful, it's already valid JSON
            // console.log(`✅ ${category} already valid for bookmark ${bookmark.id}`);
          } catch (error) {
            // If parsing fails, it's likely a comma-separated string
            console.log(`🔧 Fixing ${category} for bookmark ${bookmark.id} (${bookmark.source_api})`);
            
            // Convert comma-separated string to array, then to JSON
            const tagString = String(tagData);
            let tagArray;
            
            if (tagString.includes(',')) {
              // Comma-separated
              tagArray = tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
            } else if (tagString.includes(' ')) {
              // Space-separated
              tagArray = tagString.split(' ').map(tag => tag.trim()).filter(tag => tag !== '');
            } else {
              // Single tag or empty
              tagArray = tagString.trim() ? [tagString.trim()] : [];
            }
            
            updates[category] = JSON.stringify(tagArray);
            needsUpdate = true;
            
            console.log(`   Converting: "${tagString.substring(0, 50)}..." -> ${tagArray.length} tags`);
          }
        }
      });
      
      if (needsUpdate) {
        // Build the update query
        const setClauses = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(bookmark.id);
        
        await connection.execute(
          `UPDATE collection_items SET ${setClauses} WHERE id = ?`,
          values
        );
        
        console.log(`✅ Fixed bookmark ${bookmark.id} (${bookmark.source_api}) - updated ${Object.keys(updates).length} categories`);
        fixedCount++;
      } else {
        alreadyValidCount++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`✅ Already valid: ${alreadyValidCount}`);
    console.log(`🔧 Fixed: ${fixedCount}`);
    console.log(`📌 Total processed: ${bookmarks.length}`);

    // Verify a few bookmarks after fixing
    console.log(`\n🔍 Verifying fixes...`);
    const [verification] = await connection.execute(`
      SELECT 
        id,
        original_post_id,
        source_api,
        tags_general,
        tags_artist,
        tags_character
      FROM collection_items 
      ORDER BY id DESC 
      LIMIT 3
    `);

    verification.forEach((bookmark, index) => {
      console.log(`\n--- Verification ${index + 1} ---`);
      console.log(`Post ID: ${bookmark.original_post_id} (${bookmark.source_api})`);
      
      ['tags_general', 'tags_artist', 'tags_character'].forEach(category => {
        const tagData = bookmark[category];
        try {
          if (tagData) {
            const parsed = JSON.parse(tagData);
            console.log(`✅ ${category}: ${Array.isArray(parsed) ? parsed.length + ' tags' : 'valid'} - ${parsed.slice(0, 3).join(', ')}`);
          } else {
            console.log(`⚪ ${category}: empty`);
          }
        } catch (error) {
          console.log(`❌ ${category}: STILL INVALID!`);
        }
      });
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

fixExistingBookmarkTags();
