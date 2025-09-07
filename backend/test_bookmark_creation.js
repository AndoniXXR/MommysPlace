const mysql = require('mysql2/promise');

async function testBookmarkCreation() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🧪 Testing bookmark creation with correct tag format...');
    
    // Simulate what the backend should receive and process
    const testPostData = {
      tag_string_general: 'test_tag_1 test_tag_2 furry anthro',
      tag_string_artist: 'test_artist',
      tag_string_character: 'test_character',
      tag_string_copyright: '',
      tag_string_species: 'canine wolf',
      tag_string_meta: 'digital_art hi_res'
    };

    console.log('📋 Test input:', testPostData);

    // Simulate backend processing
    let tagsGeneral = [];
    let tagsArtist = [];
    let tagsCharacter = [];
    let tagsCopyright = [];
    let tagsSpecies = [];
    let tagsMeta = [];

    // Apply the fixed backend logic
    if (testPostData.tag_string_general) {
      tagsGeneral = typeof testPostData.tag_string_general === 'string' 
        ? testPostData.tag_string_general.split(' ').filter(tag => tag.trim() !== '')
        : Array.isArray(testPostData.tag_string_general) 
          ? testPostData.tag_string_general
          : [];
    }
    if (testPostData.tag_string_artist) {
      tagsArtist = typeof testPostData.tag_string_artist === 'string'
        ? testPostData.tag_string_artist.split(' ').filter(tag => tag.trim() !== '')
        : Array.isArray(testPostData.tag_string_artist)
          ? testPostData.tag_string_artist
          : [];
    }
    if (testPostData.tag_string_character) {
      tagsCharacter = typeof testPostData.tag_string_character === 'string'
        ? testPostData.tag_string_character.split(' ').filter(tag => tag.trim() !== '')
        : Array.isArray(testPostData.tag_string_character)
          ? testPostData.tag_string_character
          : [];
    }
    if (testPostData.tag_string_species) {
      tagsSpecies = typeof testPostData.tag_string_species === 'string'
        ? testPostData.tag_string_species.split(' ').filter(tag => tag.trim() !== '')
        : Array.isArray(testPostData.tag_string_species)
          ? testPostData.tag_string_species
          : [];
    }
    if (testPostData.tag_string_meta) {
      tagsMeta = typeof testPostData.tag_string_meta === 'string'
        ? testPostData.tag_string_meta.split(' ').filter(tag => tag.trim() !== '')
        : Array.isArray(testPostData.tag_string_meta)
          ? testPostData.tag_string_meta
          : [];
    }

    console.log('\n🔧 Processed arrays:');
    console.log('General:', tagsGeneral);
    console.log('Artist:', tagsArtist);
    console.log('Character:', tagsCharacter);
    console.log('Species:', tagsSpecies);
    console.log('Meta:', tagsMeta);

    console.log('\n📦 JSON.stringify results:');
    console.log('General JSON:', JSON.stringify(tagsGeneral));
    console.log('Artist JSON:', JSON.stringify(tagsArtist));
    console.log('Character JSON:', JSON.stringify(tagsCharacter));
    console.log('Species JSON:', JSON.stringify(tagsSpecies));
    console.log('Meta JSON:', JSON.stringify(tagsMeta));

    // Get a collection ID to use
    const [collections] = await connection.execute(`
      SELECT id FROM collections WHERE name = 'Bookmarks' LIMIT 1
    `);

    if (collections.length === 0) {
      console.log('❌ No Bookmarks collection found');
      return;
    }

    const collectionId = collections[0].id;
    const testPostId = `TEST_${Date.now()}`;

    console.log(`\n💾 Inserting test bookmark with collection ID: ${collectionId}`);

    // Insert test bookmark
    await connection.execute(`
      INSERT INTO collection_items (
        collection_id,
        original_post_id,
        source_api,
        file_url,
        preview_url,
        width,
        height,
        rating,
        score,
        tags_general,
        tags_artist,
        tags_character,
        tags_copyright,
        tags_species,
        tags_meta,
        api_data,
        added_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [
      collectionId,
      testPostId,
      'e621', // Use a valid source
      'https://example.com/test.jpg',
      'https://example.com/test_preview.jpg',
      800,
      600,
      'safe',
      100,
      JSON.stringify(tagsGeneral),
      JSON.stringify(tagsArtist),
      JSON.stringify(tagsCharacter),
      JSON.stringify(tagsCopyright),
      JSON.stringify(tagsSpecies),
      JSON.stringify(tagsMeta),
      JSON.stringify(testPostData)
    ]);

    console.log('✅ Test bookmark inserted');

    // Retrieve and verify
    const [results] = await connection.execute(`
      SELECT 
        id,
        original_post_id,
        tags_general,
        tags_artist,
        tags_character,
        tags_species,
        tags_meta
      FROM collection_items 
      WHERE original_post_id = ?
    `, [testPostId]);

    if (results.length > 0) {
      const bookmark = results[0];
      console.log(`\n🔍 Verification of test bookmark ${bookmark.id}:`);
      
      const categories = ['tags_general', 'tags_artist', 'tags_character', 'tags_species', 'tags_meta'];
      categories.forEach(category => {
        const tagData = bookmark[category];
        console.log(`\n${category}:`);
        console.log(`  Raw value: ${tagData}`);
        console.log(`  Type: ${typeof tagData}`);
        
        try {
          const parsed = JSON.parse(tagData);
          console.log(`  ✅ Valid JSON: ${Array.isArray(parsed) ? parsed.length + ' tags' : typeof parsed}`);
          if (Array.isArray(parsed) && parsed.length > 0) {
            console.log(`  Tags: ${parsed.join(', ')}`);
          }
        } catch (error) {
          console.log(`  ❌ Invalid JSON: ${error.message}`);
        }
      });

      // Clean up test bookmark
      await connection.execute(`DELETE FROM collection_items WHERE original_post_id = ?`, [testPostId]);
      console.log(`\n🗑️ Cleaned up test bookmark`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

testBookmarkCreation();
