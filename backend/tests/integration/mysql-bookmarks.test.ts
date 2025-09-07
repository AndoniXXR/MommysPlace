// ============================================================================
// TESTS DE INTEGRACIÓN - SISTEMA DE BOOKMARKS CON MYSQL
// Verificación completa de funcionalidad de bookmarks con nueva base de datos
// ============================================================================

import { describe, test, expect, beforeAll, afterAll, beforeEach } from '@jest/globals'
import { getDatabase, initializeDatabase } from '../../src/database/Database'
import { CollectionsController } from '../../src/controllers/CollectionsController'
import { Request, Response } from 'express'

describe('MySQL Bookmarks Integration Tests', () => {
  let db: any
  let collectionsController: CollectionsController
  let testUserId: string
  let testCollectionId: string

  // Mock Request y Response objects
  const createMockRequest = (params: any = {}, body: any = {}, query: any = {}, user: any = null): Partial<Request> => ({
    params,
    body,
    query,
    user
  } as any)

  const createMockResponse = (): any => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      data: null as any
    }
    
    res.json.mockImplementation((data: any) => {
      res.data = data
      return res
    })
    
    return res
  }

  beforeAll(async () => {
    console.log('🧪 Iniciando tests de integración MySQL...')
    
    // Inicializar conexión a base de datos
    try {
      await initializeDatabase()
      db = getDatabase()
      collectionsController = new CollectionsController()
      console.log('✅ Conexión a base de datos MySQL establecida')
    } catch (error) {
      console.error('❌ Error conectando a base de datos:', error)
      throw error
    }
  })

  afterAll(async () => {
    console.log('🧹 Limpiando tests...')
    if (db) {
      await db.close()
    }
  })

  beforeEach(async () => {
    // Setup datos de prueba
    testUserId = 'b66d0f17-9ade-418c-9376-6d23dcd209af' // Usuario de prueba del SQL
    testCollectionId = 'col_bookmarks_testuser' // Colección de prueba
  })

  // ========================================================================
  // TEST 1: CONEXIÓN Y ESTRUCTURA DE BASE DE DATOS
  // ========================================================================
  test('should connect to MySQL database successfully', async () => {
    expect(db).toBeDefined()
    
    // Verificar estadísticas de la base de datos
    const stats = await db.getStats()
    console.log('📊 Database stats:', stats)
    
    expect(stats.total_users).toBeGreaterThanOrEqual(1)
    expect(stats.total_collections).toBeGreaterThanOrEqual(1)
    expect(stats.active_apis).toBeGreaterThanOrEqual(6)
  })

  test('should verify all required tables exist', async () => {
    const requiredTables = [
      'users', 'collections', 'collection_items', 
      'api_sources', 'cache', 'user_sessions'
    ]

    for (const table of requiredTables) {
      const result = await db.get(
        'SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
        ['mommyapp', table]
      )
      expect(result.count).toBe(1)
    }
  })

  test('should verify API sources are configured', async () => {
    const apiSources = await db.all('SELECT * FROM api_sources WHERE is_active = true')
    expect(apiSources.length).toBeGreaterThanOrEqual(6)
    
    const sourceNames = apiSources.map((api: any) => api.source_name)
    expect(sourceNames).toContain('rule34')
    expect(sourceNames).toContain('danbooru')
    expect(sourceNames).toContain('e621')
  })

  // ========================================================================
  // TEST 2: OBTENER COLECCIONES DE USUARIO
  // ========================================================================
  test('should get user collections successfully', async () => {
    const req = createMockRequest({ userId: testUserId }, {}, { limit: '10' })
    const res = createMockResponse()

    await collectionsController.getUserCollections(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.data.success).toBe(true)
    expect(res.data.data).toBeInstanceOf(Array)
    expect(res.data.data.length).toBeGreaterThanOrEqual(1)
    
    // Verificar estructura de colección
    const collection = res.data.data[0]
    expect(collection).toHaveProperty('id')
    expect(collection).toHaveProperty('name')
    expect(collection).toHaveProperty('userId', testUserId)
    expect(collection).toHaveProperty('items')
    expect(collection).toHaveProperty('stats')
  })

  // ========================================================================
  // TEST 3: CREAR NUEVA COLECCIÓN
  // ========================================================================
  test('should create new collection successfully', async () => {
    const newCollectionData = {
      name: 'Test Collection',
      description: 'Collection created by integration test',
      isPublic: false
    }

    const req = createMockRequest({}, newCollectionData, {}, { id: testUserId })
    const res = createMockResponse()

    await collectionsController.createCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.data.success).toBe(true)
    expect(res.data.data).toHaveProperty('id')
    expect(res.data.data.name).toBe(newCollectionData.name)
    expect(res.data.data.userId).toBe(testUserId)

    // Guardar ID para tests posteriores
    const createdCollectionId = res.data.data.id

    // Limpiar: eliminar colección creada
    await db.run('DELETE FROM collections WHERE id = ?', [createdCollectionId])
  })

  // ========================================================================
  // TEST 4: AGREGAR BOOKMARK A COLECCIÓN
  // ========================================================================
  test('should add bookmark to collection successfully', async () => {
    // Datos de un post simulado (formato típico de API)
    const mockPostData = {
      id: 12345,
      file_url: 'https://example.com/images/12345.jpg',
      preview_url: 'https://example.com/thumbs/12345_thumb.jpg',
      sample_url: 'https://example.com/samples/12345_sample.jpg',
      width: 1200,
      height: 800,
      file_ext: 'jpg',
      rating: 'safe',
      score: 150,
      tag_categories: {
        general: ['anime', 'girl', 'solo'],
        artist: ['test_artist'],
        character: ['test_character'],
        copyright: ['test_series'],
        species: [],
        meta: ['high_res']
      },
      tags: ['anime', 'girl', 'solo', 'test_artist']
    }

    const bookmarkData = {
      personalTags: ['favorite', 'wallpaper'],
      notes: 'Beautiful artwork for collection',
      postData: mockPostData,
      source: 'rule34'
    }

    const req = createMockRequest({ id: testCollectionId }, bookmarkData)
    const res = createMockResponse()

    await collectionsController.addToCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.data.success).toBe(true)
    expect(res.data.data).toHaveProperty('originalPostId', mockPostData.id.toString())
    expect(res.data.data).toHaveProperty('sourceApi', 'rule34')
    expect(res.data.data).toHaveProperty('fileUrl', mockPostData.file_url)
    expect(res.data.meta).toHaveProperty('itemAdded', true)

    // Verificar que se guardó en la base de datos
    const savedItem = await db.get(
      'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
      [testCollectionId, mockPostData.id.toString(), 'rule34']
    )

    expect(savedItem).toBeDefined()
    expect(savedItem.file_url).toBe(mockPostData.file_url)
    expect(savedItem.rating).toBe(mockPostData.rating)
    expect(JSON.parse(savedItem.tags_general)).toEqual(mockPostData.tag_categories.general)
    expect(JSON.parse(savedItem.personal_tags)).toEqual(bookmarkData.personalTags)
    expect(savedItem.notes).toBe(bookmarkData.notes)
  })

  test('should prevent duplicate bookmarks', async () => {
    const duplicatePostData = {
      id: 12345, // Mismo ID del test anterior
      file_url: 'https://example.com/images/12345.jpg',
      preview_url: 'https://example.com/thumbs/12345_thumb.jpg',
      width: 1200,
      height: 800,
      file_ext: 'jpg',
      rating: 'safe',
      score: 150,
      tag_categories: { general: ['anime'] },
      tags: ['anime']
    }

    const req = createMockRequest(
      { id: testCollectionId },
      { postData: duplicatePostData, source: 'rule34' }
    )
    const res = createMockResponse()

    await collectionsController.addToCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.data.success).toBe(false)
    expect(res.data.error).toContain('already exists')
  })

  // ========================================================================
  // TEST 5: OBTENER COLECCIÓN CON ITEMS
  // ========================================================================
  test('should get collection with bookmarks', async () => {
    const req = createMockRequest({ id: testCollectionId })
    const res = createMockResponse()

    await collectionsController.getCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.data.success).toBe(true)
    expect(res.data.data).toHaveProperty('items')
    expect(res.data.data.items.length).toBeGreaterThanOrEqual(1)

    // Verificar estructura del item
    const item = res.data.data.items[0]
    expect(item).toHaveProperty('originalPostId')
    expect(item).toHaveProperty('sourceApi')
    expect(item).toHaveProperty('fileUrl')
    expect(item).toHaveProperty('tagsGeneral')
    expect(item).toHaveProperty('personalTags')
    expect(item).toHaveProperty('addedAt')
  })

  // ========================================================================
  // TEST 6: BÚSQUEDAS Y FILTROS
  // ========================================================================
  test('should handle different API data formats', async () => {
    // Test con formato de Danbooru
    const danbooruPostData = {
      id: 67890,
      file_url: 'https://danbooru.example.com/data/67890.png',
      preview_file_url: 'https://danbooru.example.com/preview/67890.jpg',
      tag_string: 'danbooru_test highres original',
      tag_categories: {
        general: ['highres', 'original'],
        artist: ['danbooru_artist'],
        character: [],
        copyright: ['original'],
        species: [],
        meta: []
      },
      rating: 'g',
      score: 200,
      width: 1920,
      height: 1080,
      file_ext: 'png'
    }

    const req = createMockRequest(
      { id: testCollectionId },
      {
        postData: danbooruPostData,
        source: 'danbooru',
        personalTags: ['danbooru_test'],
        notes: 'Test from Danbooru API'
      }
    )
    const res = createMockResponse()

    await collectionsController.addToCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.data.success).toBe(true)
    expect(res.data.data.sourceApi).toBe('danbooru')
  })

  // ========================================================================
  // TEST 7: ELIMINAR BOOKMARK
  // ========================================================================
  test('should remove bookmark from collection', async () => {
    const req = createMockRequest(
      { id: testCollectionId },
      {
        originalPostId: '12345',
        sourceApi: 'rule34'
      }
    )
    const res = createMockResponse()

    await collectionsController.removeFromCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.data.success).toBe(true)
    expect(res.data.meta).toHaveProperty('itemRemoved', true)

    // Verificar que se eliminó de la base de datos
    const deletedItem = await db.get(
      'SELECT * FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
      [testCollectionId, '12345', 'rule34']
    )

    expect(deletedItem).toBeUndefined()
  })

  // ========================================================================
  // TEST 8: MANEJO DE ERRORES
  // ========================================================================
  test('should handle invalid collection ID', async () => {
    const req = createMockRequest({ id: 'invalid_collection_id' })
    const res = createMockResponse()

    await collectionsController.getCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.data.success).toBe(false)
    expect(res.data.error).toContain('not found')
  })

  test('should handle missing post data', async () => {
    const req = createMockRequest(
      { id: testCollectionId },
      { source: 'rule34' } // Sin postData
    )
    const res = createMockResponse()

    await collectionsController.addToCollection(req as Request, res as Response)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.data.success).toBe(false)
    expect(res.data.error).toContain('Post data is required')
  })

  // ========================================================================
  // TEST 9: VERIFICACIÓN DE INTEGRIDAD DE DATOS
  // ========================================================================
  test('should maintain data integrity with triggers', async () => {
    // Verificar que los contadores se actualizan correctamente
    const collectionBefore = await db.get(
      'SELECT item_count FROM collections WHERE id = ?',
      [testCollectionId]
    )

    // Agregar un nuevo item
    const testPost = {
      id: 99999,
      file_url: 'https://test.com/test.jpg',
      preview_url: 'https://test.com/test_thumb.jpg',
      width: 800,
      height: 600,
      file_ext: 'jpg',
      rating: 'safe',
      score: 10,
      tag_categories: { general: ['test'] }
    }

    const req = createMockRequest(
      { id: testCollectionId },
      { postData: testPost, source: 'rule34' }
    )
    const res = createMockResponse()

    await collectionsController.addToCollection(req as Request, res as Response)

    const collectionAfter = await db.get(
      'SELECT item_count FROM collections WHERE id = ?',
      [testCollectionId]
    )

    expect(collectionAfter.item_count).toBe(collectionBefore.item_count + 1)

    // Limpiar
    await db.run(
      'DELETE FROM collection_items WHERE collection_id = ? AND original_post_id = ? AND source_api = ?',
      [testCollectionId, '99999', 'rule34']
    )
  })

  // ========================================================================
  // TEST 10: RENDIMIENTO Y ESTADÍSTICAS
  // ========================================================================
  test('should provide performance metrics', async () => {
    const startTime = Date.now()
    
    // Ejecutar varias operaciones
    await db.all('SELECT * FROM collections LIMIT 10')
    await db.all('SELECT * FROM collection_items LIMIT 10')
    await db.all('SELECT * FROM api_sources')
    
    const endTime = Date.now()
    const executionTime = endTime - startTime

    console.log(`⚡ Database operations completed in ${executionTime}ms`)
    expect(executionTime).toBeLessThan(1000) // Menos de 1 segundo
  })
})

// ============================================================================
// TESTS DE LIMPIEZA Y MANTENIMIENTO
// ============================================================================
describe('Database Maintenance Tests', () => {
  let db: any

  beforeAll(async () => {
    db = getDatabase()
  })

  test('should clean expired cache entries', async () => {
    // Insertar entrada de caché expirada
    await db.run(
      'INSERT INTO cache (cache_key, data, expires_at) VALUES (?, ?, ?)',
      ['test_expired_key', '{"test": true}', new Date(Date.now() - 86400000)] // 1 día atrás
    )

    // Ejecutar limpieza
    await db.cleanExpired()

    // Verificar que se eliminó
    const expiredEntry = await db.get(
      'SELECT * FROM cache WHERE cache_key = ?',
      ['test_expired_key']
    )

    expect(expiredEntry).toBeUndefined()
  })
})

console.log('🧪 MySQL Bookmarks Integration Tests configured successfully!')
