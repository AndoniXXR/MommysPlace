const mysql = require('mysql2/promise');

async function addMissingSourcesWithMappings() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3307,
    user: 'root',
    password: 'hola123',
    database: 'mommyapp'
  });

  try {
    console.log('🔍 Checking current sources...');
    const [existingSources] = await connection.execute('SELECT source_name FROM api_sources');
    const existing = existingSources.map(s => s.source_name);
    console.log('📋 Current sources in database:', existing);

    // Default field mappings structure based on existing data
    const defaultFieldMappings = {
      "id": "id",
      "preview_url": "preview_url", 
      "file_url": "file_url",
      "file_ext": "file_ext",
      "width": "width",
      "height": "height",
      "rating": "rating",
      "score": "score",
      "tags": "tags",
      "created_at": "created_at"
    };

    const defaultFormats = ['jpg', 'png', 'gif', 'webp', 'mp4'];

    // Sources that need to be added
    const sourcesToAdd = [
      { 
        source_name: 'e926', 
        display_name: 'e926', 
        base_url: 'https://e926.net',
        field_mappings: defaultFieldMappings,
        supported_formats: defaultFormats
      },
      { 
        source_name: 'e6ai', 
        display_name: 'e6ai', 
        base_url: 'https://e6ai.net',
        field_mappings: defaultFieldMappings,
        supported_formats: defaultFormats
      }
    ];

    console.log('\n🔧 Adding missing sources...');
    
    for (const source of sourcesToAdd) {
      if (!existing.includes(source.source_name)) {
        console.log(`➕ Adding ${source.source_name}...`);
        await connection.execute(
          `INSERT INTO api_sources 
           (source_name, display_name, base_url, is_active, rate_limit_per_hour, supported_formats, field_mappings) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            source.source_name, 
            source.display_name, 
            source.base_url, 
            1, // is_active
            1000, // rate_limit_per_hour
            JSON.stringify(source.supported_formats),
            JSON.stringify(source.field_mappings)
          ]
        );
        console.log(`✅ Added ${source.source_name}`);
      } else {
        console.log(`✅ ${source.source_name} already exists`);
      }
    }

    console.log('\n🔍 Final check - all sources in database:');
    const [finalSources] = await connection.execute('SELECT source_name, display_name FROM api_sources ORDER BY source_name');
    console.table(finalSources);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

addMissingSourcesWithMappings();
