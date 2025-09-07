// Script de prueba rápida para verificar la conexión MySQL y operaciones básicas
require('dotenv').config()

const { getDatabase, initializeDatabase } = require('./dist/database/Database')
const { CollectionsController } = require('./dist/controllers/CollectionsController')

async function testMySQLConnection() {
  console.log('🧪 Iniciando prueba de conexión MySQL...')
  
  try {
    // 1. Inicializar base de datos
    await initializeDatabase()
    console.log('✅ Conexión establecida exitosamente')
    
    const db = getDatabase()
    
    // 2. Verificar estadísticas
    const stats = await db.getStats()
    console.log('📊 Estadísticas de base de datos:', stats)
    
    // 3. Verificar usuarios
    const users = await db.all('SELECT * FROM users')
    console.log(`👥 Usuarios encontrados: ${users.length}`)
    
    // 4. Verificar colecciones
    const collections = await db.all('SELECT * FROM collections')
    console.log(`📁 Colecciones encontradas: ${collections.length}`)
    
    // 5. Verificar APIs configuradas
    const apis = await db.all('SELECT source_name, display_name, is_active FROM api_sources')
    console.log(`🌐 APIs configuradas: ${apis.length}`)
    apis.forEach(api => {
      console.log(`  - ${api.display_name} (${api.source_name}): ${api.is_active ? '✅' : '❌'}`)
    })
    
    // 6. Probar inserción de bookmark simulado
    const testCollectionId = 'col_bookmarks_testuser'
    const testUserId = 'b66d0f17-9ade-418c-9376-6d23dcd209af'
    
    console.log('🔖 Probando inserción de bookmark...')
    
    // Mock de datos de post
    const mockPost = {
      id: 999888,
      file_url: 'https://test.example.com/test_image.jpg',
      preview_url: 'https://test.example.com/test_thumb.jpg',
      sample_url: 'https://test.example.com/test_sample.jpg',
      width: 1200,
      height: 800,
      file_ext: 'jpg',
      rating: 'safe',
      score: 100,
      tag_categories: {
        general: ['test', 'verification'],
        artist: ['test_artist'],
        character: ['test_character'],
        copyright: ['test_series'],
        species: [],
        meta: ['high_quality']
      }
    }
    
    // Insertar item de prueba
    const insertResult = await db.run(`
      INSERT INTO collection_items (
        collection_id, original_post_id, source_api,
        file_url, preview_url, sample_url,
        width, height, file_ext, rating, score,
        tags_general, tags_artist, tags_character, 
        tags_copyright, tags_species, tags_meta,
        personal_tags, notes, position
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      testCollectionId,
      mockPost.id.toString(),
      'rule34',
      mockPost.file_url,
      mockPost.preview_url,
      mockPost.sample_url,
      mockPost.width,
      mockPost.height,
      mockPost.file_ext,
      mockPost.rating,
      mockPost.score,
      JSON.stringify(mockPost.tag_categories.general),
      JSON.stringify(mockPost.tag_categories.artist),
      JSON.stringify(mockPost.tag_categories.character),
      JSON.stringify(mockPost.tag_categories.copyright),
      JSON.stringify(mockPost.tag_categories.species),
      JSON.stringify(mockPost.tag_categories.meta),
      JSON.stringify(['test_tag', 'verification']),
      'Item de prueba insertado por test script',
      0
    ])
    
    console.log('✅ Bookmark insertado exitosamente:', {
      insertId: insertResult.insertId,
      affectedRows: insertResult.affectedRows
    })
    
    // 7. Verificar que se insertó correctamente
    const insertedItem = await db.get(
      'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
      [testCollectionId, mockPost.id.toString(), 'rule34']
    )
    
    if (insertedItem) {
      console.log('✅ Item verificado en base de datos')
      console.log('📊 Detalles del item:', {
        id: insertedItem.id,
        post_id: insertedItem.original_post_id,
        source: insertedItem.source_api,
        rating: insertedItem.rating,
        tags_general: insertedItem.tags_general,
        personal_tags: insertedItem.personal_tags
      })
    }
    
    // 8. Verificar contadores automáticos
    const collectionAfter = await db.get(
      'SELECT item_count FROM collections WHERE id = ?',
      [testCollectionId]
    )
    console.log('📊 Contador de items en colección:', collectionAfter.item_count)
    
    // 9. Limpiar datos de prueba
    await db.run(
      'DELETE FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
      [testCollectionId, mockPost.id.toString(), 'rule34']
    )
    console.log('🧹 Datos de prueba limpiados')
    
    // 10. Cerrar conexión
    await db.close()
    console.log('✅ Conexión cerrada correctamente')
    
    console.log('\n🎉 PRUEBA COMPLETADA EXITOSAMENTE - Sistema MySQL funcionando correctamente!')
    
  } catch (error) {
    console.error('❌ Error durante la prueba:', error)
    process.exit(1)
  }
}

// Ejecutar prueba
testMySQLConnection()
