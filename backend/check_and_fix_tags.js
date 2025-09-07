const mysql = require('mysql2/promise');

async function checkAndFixBookmarkTags() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔍 Checking bookmark tags data...');
    
    // Get all bookmarks to check their tag structure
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
        added_at
      FROM collection_items 
      ORDER BY added_at DESC 
      LIMIT 10
    `);

    console.log(`\n📋 Found ${bookmarks.length} bookmarks to analyze:`);
    
    let validCount = 0;
    let invalidCount = 0;
    const invalidBookmarks = [];

    bookmarks.forEach((bookmark, index) => {
      console.log(`\n--- Bookmark ${index + 1} ---`);
      console.log(`Post ID: ${bookmark.original_post_id}`);
      console.log(`Source: ${bookmark.source_api}`);
      
      let isValid = true;
      const categories = ['tags_general', 'tags_artist', 'tags_character', 'tags_copyright', 'tags_species', 'tags_meta'];
      
      categories.forEach(category => {
        const tagData = bookmark[category];
        try {
          if (tagData) {
            const parsed = JSON.parse(tagData);
            console.log(`✅ ${category}: ${Array.isArray(parsed) ? parsed.length + ' tags' : 'valid JSON'}`);
            if (Array.isArray(parsed) && parsed.length > 0) {
              console.log(`   Sample: ${parsed.slice(0, 3).join(', ')}`);
            }
          } else {
            console.log(`⚪ ${category}: empty`);
          }
        } catch (error) {
          console.log(`❌ ${category}: INVALID JSON - ${typeof tagData} - ${String(tagData).substring(0, 50)}...`);
          isValid = false;
        }
      });
      
      if (isValid) {
        validCount++;
      } else {
        invalidCount++;
        invalidBookmarks.push(bookmark);
      }
    });

    console.log(`\n📊 Summary:`);
    console.log(`✅ Valid bookmarks: ${validCount}`);
    console.log(`❌ Invalid bookmarks: ${invalidCount}`);

    if (invalidCount > 0) {
      console.log(`\n🔧 Would you like to fix invalid bookmarks? They contain malformed JSON.`);
      console.log(`Invalid bookmark IDs: ${invalidBookmarks.map(b => b.id).join(', ')}`);
    }

    // Test a new bookmark insertion to verify current logic works
    console.log(`\n🧪 Testing tag processing logic...`);
    
    // Simulate how the backend processes different tag formats
    const testCases = [
      {
        name: 'E621 style (categorized)',
        data: {
          tag_string_general: 'anthro furry canine',
          tag_string_artist: 'artist_name',
          tag_string_character: 'character_name',
          tag_string_species: 'wolf canid'
        }
      },
      {
        name: 'Simple array style',
        data: {
          tags: ['tag1', 'tag2', 'tag3', 'artist:artist_name']
        }
      },
      {
        name: 'Tag string style',
        data: {
          tag_string: 'tag1 tag2 tag3 artist_name'
        }
      }
    ];

    testCases.forEach(testCase => {
      console.log(`\n🧪 Test case: ${testCase.name}`);
      console.log(`Input:`, testCase.data);
      
      // Simulate backend logic
      let tagsGeneral = [];
      let tagsArtist = [];
      let tagsCharacter = [];
      let tagsSpecies = [];

      if (testCase.data.tag_string_general) {
        tagsGeneral = testCase.data.tag_string_general.split(' ').filter(tag => tag.trim() !== '');
      }
      if (testCase.data.tag_string_artist) {
        tagsArtist = testCase.data.tag_string_artist.split(' ').filter(tag => tag.trim() !== '');
      }
      if (testCase.data.tag_string_character) {
        tagsCharacter = testCase.data.tag_string_character.split(' ').filter(tag => tag.trim() !== '');
      }
      if (testCase.data.tag_string_species) {
        tagsSpecies = testCase.data.tag_string_species.split(' ').filter(tag => tag.trim() !== '');
      }

      if (testCase.data.tags && Array.isArray(testCase.data.tags)) {
        if (tagsGeneral.length === 0 && tagsArtist.length === 0) {
          tagsGeneral = testCase.data.tags;
        }
      }

      if (testCase.data.tag_string && typeof testCase.data.tag_string === 'string') {
        const allTags = testCase.data.tag_string.split(' ').filter(tag => tag.trim() !== '');
        if (tagsGeneral.length === 0 && tagsArtist.length === 0) {
          tagsGeneral = allTags;
        }
      }

      console.log(`Result:`, {
        general: tagsGeneral,
        artist: tagsArtist,
        character: tagsCharacter,
        species: tagsSpecies
      });
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

checkAndFixBookmarkTags();
