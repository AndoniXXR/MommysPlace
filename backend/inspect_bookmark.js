const mysql = require('mysql2/promise');

async function inspectSpecificBookmark() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔍 Inspecting specific bookmark...');
    
    // Get the most recent bookmark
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
      ORDER BY id DESC 
      LIMIT 1
    `);

    if (bookmarks.length === 0) {
      console.log('No bookmarks found');
      return;
    }

    const bookmark = bookmarks[0];
    console.log(`\n📋 Bookmark ID: ${bookmark.id}`);
    console.log(`Post ID: ${bookmark.original_post_id}`);
    console.log(`Source: ${bookmark.source_api}`);

    const categories = ['tags_general', 'tags_artist', 'tags_character', 'tags_copyright', 'tags_species', 'tags_meta'];
    
    categories.forEach(category => {
      const tagData = bookmark[category];
      console.log(`\n--- ${category} ---`);
      console.log(`Type: ${typeof tagData}`);
      console.log(`Value: ${tagData}`);
      console.log(`First 100 chars: ${String(tagData).substring(0, 100)}`);
      
      if (tagData) {
        try {
          const parsed = JSON.parse(tagData);
          console.log(`✅ Valid JSON: ${Array.isArray(parsed) ? 'Array with ' + parsed.length + ' items' : typeof parsed}`);
          if (Array.isArray(parsed) && parsed.length > 0) {
            console.log(`Sample tags: ${parsed.slice(0, 5).join(', ')}`);
          }
        } catch (error) {
          console.log(`❌ Invalid JSON: ${error.message}`);
          
          // Try to understand the format
          const tagString = String(tagData);
          if (tagString.includes(',')) {
            const commaSplit = tagString.split(',');
            console.log(`Seems comma-separated: ${commaSplit.length} items`);
            console.log(`Sample: ${commaSplit.slice(0, 3).join(' | ')}`);
          } else if (tagString.includes(' ')) {
            const spaceSplit = tagString.split(' ');
            console.log(`Seems space-separated: ${spaceSplit.length} items`);
            console.log(`Sample: ${spaceSplit.slice(0, 3).join(' | ')}`);
          }
        }
      } else {
        console.log(`Empty/null value`);
      }
    });

    // Now let's try to fix this specific bookmark manually
    console.log(`\n🔧 Attempting manual fix for bookmark ${bookmark.id}...`);
    
    const updates = {};
    let needsUpdate = false;

    categories.forEach(category => {
      const tagData = bookmark[category];
      if (tagData) {
        try {
          JSON.parse(tagData);
          // Already valid
        } catch (error) {
          const tagString = String(tagData);
          let tagArray = [];
          
          if (tagString.includes(',')) {
            tagArray = tagString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
          } else if (tagString.includes(' ')) {
            tagArray = tagString.split(' ').map(tag => tag.trim()).filter(tag => tag !== '');
          } else if (tagString.trim()) {
            tagArray = [tagString.trim()];
          }
          
          const jsonString = JSON.stringify(tagArray);
          updates[category] = jsonString;
          needsUpdate = true;
          
          console.log(`Will update ${category}: ${tagArray.length} tags -> "${jsonString.substring(0, 50)}..."`);
        }
      }
    });

    if (needsUpdate && Object.keys(updates).length > 0) {
      console.log(`\n💾 Applying updates...`);
      
      const setClauses = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(updates);
      values.push(bookmark.id);
      
      console.log(`SQL: UPDATE collection_items SET ${setClauses} WHERE id = ?`);
      console.log(`Values:`, values.map(v => typeof v === 'string' && v.length > 50 ? v.substring(0, 50) + '...' : v));
      
      await connection.execute(
        `UPDATE collection_items SET ${setClauses} WHERE id = ?`,
        values
      );
      
      console.log(`✅ Updated bookmark ${bookmark.id}`);
      
      // Verify the fix
      const [updated] = await connection.execute(`
        SELECT tags_general, tags_artist 
        FROM collection_items 
        WHERE id = ?
      `, [bookmark.id]);
      
      console.log(`\n🔍 Verification after update:`);
      const updatedBookmark = updated[0];
      ['tags_general', 'tags_artist'].forEach(category => {
        const tagData = updatedBookmark[category];
        try {
          if (tagData) {
            const parsed = JSON.parse(tagData);
            console.log(`✅ ${category}: Valid JSON with ${parsed.length} tags`);
          }
        } catch (error) {
          console.log(`❌ ${category}: Still invalid!`);
        }
      });
    } else {
      console.log(`No updates needed`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

inspectSpecificBookmark();
