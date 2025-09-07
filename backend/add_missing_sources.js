const mysql = require('mysql2/promise');

async function addMissingSources() {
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
    console.log('📋 Current sources in database:', existingSources.map(s => s.source_name));

    // Sources that should exist based on the frontend
    const requiredSources = [
      { source_name: 'danbooru', display_name: 'Danbooru', base_url: 'https://danbooru.donmai.us' },
      { source_name: 'e621', display_name: 'e621', base_url: 'https://e621.net' },
      { source_name: 'e926', display_name: 'e926', base_url: 'https://e926.net' },
      { source_name: 'e6ai', display_name: 'e6ai', base_url: 'https://e6ai.net' },
      { source_name: 'yandere', display_name: 'Yandere', base_url: 'https://yande.re' }
    ];

    console.log('\n🔧 Adding missing sources...');
    
    for (const source of requiredSources) {
      const sourceExists = existingSources.some(existing => existing.source_name === source.source_name);
      
      if (!sourceExists) {
        console.log(`➕ Adding ${source.source_name}...`);
        await connection.execute(
          'INSERT INTO api_sources (source_name, display_name, base_url, is_active) VALUES (?, ?, ?, ?)',
          [source.source_name, source.display_name, source.base_url, true]
        );
        console.log(`✅ Added ${source.source_name}`);
      } else {
        console.log(`✅ ${source.source_name} already exists`);
      }
    }

    console.log('\n🔍 Final check - all sources in database:');
    const [finalSources] = await connection.execute('SELECT * FROM api_sources');
    console.table(finalSources);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await connection.end();
  }
}

addMissingSources();
