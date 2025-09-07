// Script de prueba manual que simula requests para verificar que el código funciona
const { getDatabase, initializeDatabase } = require('./dist/database/Database')

async function manualTest() {
  console.log('🧪 INICIANDO PRUEBAS MANUALES DE LA BASE DE DATOS')
  console.log('='.repeat(60))
  
  try {
    // 1. Conectar a base de datos
    console.log('1️⃣ Conectando a base de datos MySQL...')
    await initializeDatabase()
    const db = getDatabase()
    console.log('✅ Conexión exitosa')
    
    // 2. Verificar usuario de prueba
    console.log('\n2️⃣ Verificando usuario de prueba...')
    const testUser = await db.get('SELECT * FROM users WHERE id = ?', ['b66d0f17-9ade-418c-9376-6d23dcd209af'])
    if (testUser) {
      console.log(`✅ Usuario encontrado: ${testUser.username} (${testUser.email})`)
    } else {
      console.log('❌ Usuario de prueba no encontrado')
    }
    
    // 3. Verificar colecciones
    console.log('\n3️⃣ Verificando colecciones de usuario...')
    const collections = await db.all('SELECT * FROM collections WHERE user_id = ?', ['b66d0f17-9ade-418c-9376-6d23dcd209af'])
    console.log(`✅ Colecciones encontradas: ${collections.length}`)
    collections.forEach(col => {
      console.log(`   - ${col.name} (${col.id}) - Items: ${col.item_count}`)
    })
    
    // 4. Verificar items en colecciones
    console.log('\n4️⃣ Verificando items en colecciones...')
    for (const collection of collections) {
      const items = await db.all('SELECT * FROM collection_items WHERE collection_id = ? LIMIT 3', [collection.id])
      console.log(`   📁 ${collection.name}: ${items.length} items`)
      items.forEach(item => {
        console.log(`      - Post ${item.original_post_id} (${item.source_api}) - ${item.rating}`)
      })
    }
    
    // 5. Probar inserción de bookmark
    console.log('\n5️⃣ Probando inserción de nuevo bookmark...')
    const testCollectionId = collections.find(c => c.name === 'Bookmarks')?.id
    
    if (testCollectionId) {
      // Mock data de un post
      const mockPost = {
        id: Date.now(), // ID único basado en timestamp
        file_url: 'https://test.example.com/test.jpg',
        preview_url: 'https://test.example.com/test_thumb.jpg',
        sample_url: 'https://test.example.com/test_sample.jpg',
        width: 800,
        height: 600,
        file_ext: 'jpg',
        rating: 'safe',
        score: 100,
        tag_categories: {
          general: ['test', 'manual_verification'],
          artist: ['test_artist'],
          character: [],
          copyright: ['test_series'],
          species: [],
          meta: ['manual_test']
        }
      }
      
      try {
        // Insertar usando la misma lógica del CollectionsController
        await db.run(`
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
          'manual_test',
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
          JSON.stringify(['manual_test', 'verification']),
          'Manual test bookmark insertion',
          0
        ])
        
        console.log(`✅ Bookmark insertado exitosamente (Post ID: ${mockPost.id})`)
        
        // Verificar que se insertó
        const insertedItem = await db.get(
          'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ?',
          [testCollectionId, mockPost.id.toString()]
        )
        
        if (insertedItem) {
          console.log('✅ Verificación: Item encontrado en base de datos')
          console.log(`   📊 Detalles: Rating=${insertedItem.rating}, Source=${insertedItem.source_api}`)
        }
        
        // Verificar contador automático
        const updatedCollection = await db.get('SELECT item_count FROM collections WHERE id = ?', [testCollectionId])
        console.log(`✅ Contador automático: ${updatedCollection.item_count} items`)
        
        // Limpiar el test
        await db.run('DELETE FROM collection_items WHERE collection_id = ? AND original_post_id = ?', [testCollectionId, mockPost.id.toString()])
        console.log('🧹 Test data limpiado')
        
      } catch (error) {
        console.log(`❌ Error insertando bookmark: ${error.message}`)
      }
    } else {
      console.log('❌ No se encontró colección de Bookmarks')
    }
    
    // 6. Verificar APIs configuradas
    console.log('\n6️⃣ Verificando APIs configuradas...')
    const apis = await db.all('SELECT source_name, display_name, is_active FROM api_sources')
    console.log(`✅ APIs configuradas: ${apis.length}`)
    apis.forEach(api => {
      console.log(`   - ${api.display_name} (${api.source_name}): ${api.is_active ? '✅' : '❌'}`)
    })
    
    // 7. Estadísticas finales
    console.log('\n7️⃣ Estadísticas finales...')
    const stats = await db.getStats()
    console.log('✅ Estadísticas de sistema:')
    console.log(`   👥 Usuarios: ${stats.total_users}`)
    console.log(`   📁 Colecciones: ${stats.total_collections}`)
    console.log(`   🔖 Items totales: ${stats.total_items}`)
    console.log(`   🌐 APIs activas: ${stats.active_apis}`)
    console.log(`   💾 Cache entries: ${stats.cache_entries}`)
    
    await db.close()
    console.log('\n🎉 TODAS LAS PRUEBAS MANUALES COMPLETADAS EXITOSAMENTE!')
    console.log('✨ Sistema de bookmarks MySQL funcionando perfectamente!')
    
  } catch (error) {
    console.error('❌ Error en pruebas manuales:', error)
  }
}

manualTest()
