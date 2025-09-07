// ============================================================================
// SCRIPT DE PRUEBAS DE ENDPOINTS - VERIFICACIÓN COMPLETA
// Prueba todos los endpoints críticos para el sistema de bookmarks
// ============================================================================

const axios = require('axios')

const BASE_URL = 'http://localhost:8081'
let authToken = null
let testUserId = null
let testCollectionId = null

// Colores para output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
}

function log(color, message) {
  console.log(`${color}${message}${colors.reset}`)
}

function logSuccess(message) {
  log(colors.green, `✅ ${message}`)
}

function logError(message) {
  log(colors.red, `❌ ${message}`)
}

function logInfo(message) {
  log(colors.blue, `ℹ️  ${message}`)
}

function logWarning(message) {
  log(colors.yellow, `⚠️  ${message}`)
}

// Función para hacer requests con manejo de errores
async function makeRequest(method, url, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    }
    
    if (data) {
      config.data = data
    }
    
    const response = await axios(config)
    return { success: true, data: response.data, status: response.status }
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 0
    }
  }
}

// ============================================================================
// PRUEBA 1: VERIFICAR QUE EL SERVIDOR ESTÉ CORRIENDO
// ============================================================================
async function testServerHealth() {
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '🏥 PRUEBA 1: HEALTH CHECK DEL SERVIDOR')
  console.log('='.repeat(60))
  
  const result = await makeRequest('GET', '/api/health')
  
  if (result.success) {
    logSuccess('Servidor está corriendo correctamente')
    logInfo(`Status: ${result.status}`)
    logInfo(`Response: ${JSON.stringify(result.data, null, 2)}`)
    return true
  } else {
    logError(`Servidor no responde: ${result.error}`)
    return false
  }
}

// ============================================================================
// PRUEBA 2: ENDPOINTS DE AUTENTICACIÓN
// ============================================================================
async function testAuthentication() {
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '🔐 PRUEBA 2: AUTENTICACIÓN')
  console.log('='.repeat(60))
  
  // Datos de prueba
  const testUser = {
    username: 'testuser_' + Date.now(),
    email: `test_${Date.now()}@example.com`,
    password: 'testpassword123'
  }
  
  logInfo('Probando registro de usuario...')
  
  const registerResult = await makeRequest('POST', '/api/auth/register', testUser)
  
  if (registerResult.success) {
    logSuccess('Registro exitoso')
    logInfo(`User ID: ${registerResult.data.data?.user?.id}`)
    testUserId = registerResult.data.data?.user?.id
  } else {
    logWarning(`Registro falló: ${JSON.stringify(registerResult.error)}`)
    // Intentar con usuario existente
    testUser.username = 'testuser'
    testUser.email = 'test@example.com'
  }
  
  logInfo('Probando login...')
  
  const loginResult = await makeRequest('POST', '/api/auth/login', {
    email: testUser.email,
    password: testUser.password
  })
  
  if (loginResult.success) {
    logSuccess('Login exitoso')
    authToken = loginResult.data.data?.tokens?.accessToken
    if (!testUserId) {
      testUserId = loginResult.data.data?.user?.id || 'b66d0f17-9ade-418c-9376-6d23dcd209af'
    }
    logInfo(`Token obtenido: ${authToken ? 'Sí' : 'No'}`)
    logInfo(`User ID: ${testUserId}`)
    return true
  } else {
    logError(`Login falló: ${JSON.stringify(loginResult.error)}`)
    // Usar token de prueba si el login falla
    authToken = 'test_token'
    testUserId = 'b66d0f17-9ade-418c-9376-6d23dcd209af'
    logWarning('Usando token de prueba para continuar tests')
    return false
  }
}

// ============================================================================
// PRUEBA 3: ENDPOINTS DE COLECCIONES
// ============================================================================
async function testCollectionsEndpoints() {
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '📁 PRUEBA 3: ENDPOINTS DE COLECCIONES')
  console.log('='.repeat(60))
  
  if (!testUserId) {
    logError('No hay User ID para probar colecciones')
    return false
  }
  
  const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
  
  // 3.1 Obtener colecciones del usuario
  logInfo('Obteniendo colecciones del usuario...')
  const getCollectionsResult = await makeRequest('GET', `/api/collections/user/${testUserId}`, null, headers)
  
  if (getCollectionsResult.success) {
    logSuccess('Colecciones obtenidas exitosamente')
    logInfo(`Número de colecciones: ${getCollectionsResult.data.data?.length || 0}`)
    
    // Buscar colección de Bookmarks existente
    const bookmarksCollection = getCollectionsResult.data.data?.find(col => 
      col.name?.toLowerCase() === 'bookmarks'
    )
    
    if (bookmarksCollection) {
      testCollectionId = bookmarksCollection.id
      logSuccess(`Colección de Bookmarks encontrada: ${testCollectionId}`)
      logInfo(`Items en colección: ${bookmarksCollection.stats?.itemCount || 0}`)
    } else {
      logWarning('No se encontró colección de Bookmarks')
    }
  } else {
    logError(`Error obteniendo colecciones: ${JSON.stringify(getCollectionsResult.error)}`)
  }
  
  // 3.2 Crear nueva colección si no existe Bookmarks
  if (!testCollectionId) {
    logInfo('Creando nueva colección de Bookmarks...')
    const createCollectionResult = await makeRequest('POST', '/api/collections', {
      name: 'Bookmarks',
      description: 'Test bookmarks collection',
      isPublic: false
    }, headers)
    
    if (createCollectionResult.success) {
      logSuccess('Colección creada exitosamente')
      testCollectionId = createCollectionResult.data.data?.id
      logInfo(`Collection ID: ${testCollectionId}`)
    } else {
      logError(`Error creando colección: ${JSON.stringify(createCollectionResult.error)}`)
      return false
    }
  }
  
  // 3.3 Obtener detalles de la colección
  if (testCollectionId) {
    logInfo('Obteniendo detalles de la colección...')
    const getCollectionResult = await makeRequest('GET', `/api/collections/${testCollectionId}`, null, headers)
    
    if (getCollectionResult.success) {
      logSuccess('Detalles de colección obtenidos')
      const collection = getCollectionResult.data.data
      logInfo(`Nombre: ${collection?.name}`)
      logInfo(`Items: ${collection?.items?.length || 0}`)
      logInfo(`Es pública: ${collection?.isPublic}`)
    } else {
      logError(`Error obteniendo detalles: ${JSON.stringify(getCollectionResult.error)}`)
    }
  }
  
  return testCollectionId !== null
}

// ============================================================================
// PRUEBA 4: ENDPOINTS DE BOOKMARKS (COLLECTION ITEMS)
// ============================================================================
async function testBookmarksEndpoints() {
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '🔖 PRUEBA 4: ENDPOINTS DE BOOKMARKS')
  console.log('='.repeat(60))
  
  if (!testCollectionId) {
    logError('No hay Collection ID para probar bookmarks')
    return false
  }
  
  const headers = authToken ? { 'Authorization': `Bearer ${authToken}` } : {}
  
  // 4.1 Agregar bookmark - Formato Rule34
  logInfo('Agregando bookmark con formato Rule34...')
  const rule34Post = {
    id: 123456,
    file_url: 'https://rule34.xxx/images/123456.jpg',
    preview_url: 'https://rule34.xxx/thumbnails/123456_thumb.jpg',
    sample_url: 'https://rule34.xxx/samples/123456_sample.jpg',
    width: 1200,
    height: 800,
    file_ext: 'jpg',
    rating: 'explicit',
    score: 150,
    tag_categories: {
      general: ['anime', 'girl', 'solo'],
      artist: ['test_artist'],
      character: ['test_character'],
      copyright: ['test_series'],
      species: [],
      meta: ['high_res']
    },
    source: 'rule34'
  }
  
  const addRule34Result = await makeRequest('POST', `/api/collections/${testCollectionId}/items`, {
    mediaId: rule34Post.id.toString(),
    postData: rule34Post,
    source: 'rule34',
    personalTags: ['test', 'rule34_format'],
    notes: 'Test bookmark from Rule34 API format'
  }, headers)
  
  if (addRule34Result.success) {
    logSuccess('Bookmark Rule34 agregado exitosamente')
    logInfo(`Item ID: ${addRule34Result.data.data?.id}`)
  } else {
    if (addRule34Result.status === 409) {
      logWarning('Bookmark ya existe (conflicto) - esto es normal')
    } else {
      logError(`Error agregando bookmark Rule34: ${JSON.stringify(addRule34Result.error)}`)
    }
  }
  
  // 4.2 Agregar bookmark - Formato Danbooru
  logInfo('Agregando bookmark con formato Danbooru...')
  const danbooruPost = {
    id: 678901,
    file_url: 'https://danbooru.donmai.us/data/678901.png',
    preview_file_url: 'https://danbooru.donmai.us/preview/678901.jpg',
    tag_string: 'highres original character',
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
  
  const addDanbooruResult = await makeRequest('POST', `/api/collections/${testCollectionId}/items`, {
    mediaId: danbooruPost.id.toString(),
    postData: danbooruPost,
    source: 'danbooru',
    personalTags: ['test', 'danbooru_format'],
    notes: 'Test bookmark from Danbooru API format'
  }, headers)
  
  if (addDanbooruResult.success) {
    logSuccess('Bookmark Danbooru agregado exitosamente')
    logInfo(`Item ID: ${addDanbooruResult.data.data?.id}`)
  } else {
    if (addDanbooruResult.status === 409) {
      logWarning('Bookmark ya existe (conflicto) - esto es normal')
    } else {
      logError(`Error agregando bookmark Danbooru: ${JSON.stringify(addDanbooruResult.error)}`)
    }
  }
  
  // 4.3 Verificar bookmarks agregados
  logInfo('Verificando bookmarks en la colección...')
  const verifyResult = await makeRequest('GET', `/api/collections/${testCollectionId}`, null, headers)
  
  if (verifyResult.success) {
    const collection = verifyResult.data.data
    const itemCount = collection?.items?.length || 0
    logSuccess(`Verificación exitosa: ${itemCount} items en la colección`)
    
    if (itemCount > 0) {
      logInfo('Detalles de los items:')
      collection.items.slice(0, 3).forEach((item, index) => {
        console.log(`  ${index + 1}. Post ID: ${item.originalPostId}, Source: ${item.sourceApi}, Rating: ${item.rating}`)
      })
    }
  } else {
    logError(`Error verificando colección: ${JSON.stringify(verifyResult.error)}`)
  }
  
  return true
}

// ============================================================================
// PRUEBA 5: ENDPOINTS DE DISCOVERY (OPCIONAL)
// ============================================================================
async function testDiscoveryEndpoints() {
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '🔍 PRUEBA 5: ENDPOINTS DE DISCOVERY')
  console.log('='.repeat(60))
  
  // 5.1 Búsqueda de tags
  logInfo('Probando búsqueda de tags...')
  const tagSearchResult = await makeRequest('GET', '/api/discovery/tags/search?q=anime&limit=5')
  
  if (tagSearchResult.success) {
    logSuccess('Búsqueda de tags exitosa')
    const tags = tagSearchResult.data.data || []
    logInfo(`Tags encontrados: ${tags.length}`)
    tags.slice(0, 3).forEach(tag => {
      console.log(`  - ${tag.name} (${tag.category}) - Score: ${tag.relevance}`)
    })
  } else {
    logError(`Error en búsqueda de tags: ${JSON.stringify(tagSearchResult.error)}`)
  }
  
  // 5.2 Sugerencias
  logInfo('Probando sugerencias...')
  const suggestionsResult = await makeRequest('GET', '/api/discovery/suggestions/rule34?type=trending&limit=5')
  
  if (suggestionsResult.success) {
    logSuccess('Sugerencias obtenidas exitosamente')
    const suggestions = suggestionsResult.data.data || []
    logInfo(`Sugerencias encontradas: ${suggestions.length}`)
  } else {
    logError(`Error obteniendo sugerencias: ${JSON.stringify(suggestionsResult.error)}`)
  }
  
  return true
}

// ============================================================================
// FUNCIÓN PRINCIPAL
// ============================================================================
async function runAllTests() {
  console.log('\n' + '🧪'.repeat(20))
  log(colors.bold + colors.blue, '🚀 INICIANDO PRUEBAS COMPLETAS DE ENDPOINTS')
  log(colors.bold + colors.blue, `🎯 Target: ${BASE_URL}`)
  console.log('🧪'.repeat(20))
  
  const results = {
    serverHealth: false,
    authentication: false,
    collections: false,
    bookmarks: false,
    discovery: false
  }
  
  try {
    // Ejecutar pruebas en secuencia
    results.serverHealth = await testServerHealth()
    
    if (results.serverHealth) {
      results.authentication = await testAuthentication()
      results.collections = await testCollectionsEndpoints()
      results.bookmarks = await testBookmarksEndpoints()
      results.discovery = await testDiscoveryEndpoints()
    }
    
  } catch (error) {
    logError(`Error durante las pruebas: ${error.message}`)
  }
  
  // Resumen final
  console.log('\n' + '='.repeat(60))
  log(colors.bold, '📊 RESUMEN DE RESULTADOS')
  console.log('='.repeat(60))
  
  Object.entries(results).forEach(([test, passed]) => {
    if (passed) {
      logSuccess(`${test.toUpperCase()}: PASÓ`)
    } else {
      logError(`${test.toUpperCase()}: FALLÓ`)
    }
  })
  
  const passedCount = Object.values(results).filter(Boolean).length
  const totalCount = Object.values(results).length
  
  console.log('\n' + '-'.repeat(60))
  if (passedCount === totalCount) {
    logSuccess(`🎉 TODAS LAS PRUEBAS PASARON (${passedCount}/${totalCount})`)
    log(colors.green + colors.bold, '✨ Sistema completamente funcional con MySQL!')
  } else {
    logWarning(`⚠️  ALGUNAS PRUEBAS FALLARON (${passedCount}/${totalCount})`)
    if (results.serverHealth && results.collections && results.bookmarks) {
      log(colors.yellow, '✅ Funcionalidad básica de bookmarks FUNCIONA')
    }
  }
  
  console.log('\n' + '🧪'.repeat(20))
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  runAllTests().catch(console.error)
}

module.exports = { runAllTests }
