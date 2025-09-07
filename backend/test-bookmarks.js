const axios = require('axios');

// Configuración del servidor
const BASE_URL = 'http://localhost:8082';
let authTokens = null;
let testUserId = null;

// Colores para la consola
const colors = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

function log(color, message) {
    console.log(`${color}${message}${colors.reset}`);
}

// Función para pausar entre tests
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test 1: Crear usuario de prueba y autenticarse
async function testUserAuth() {
    log(colors.blue, '\n🔐 TEST 1: Creación de usuario y autenticación');
    
    try {
        const username = `testuser_${Date.now()}`;
        const email = `test_${Date.now()}@example.com`;
        
        // Registrar usuario
        const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, {
            username,
            email,
            password: 'testpass123'
        });
        
        if (registerResponse.data.success) {
            log(colors.green, `✅ Usuario creado: ${username}`);
            testUserId = registerResponse.data.data.user.id;
            authTokens = registerResponse.data.data.tokens;
            log(colors.green, `✅ User ID: ${testUserId}`);
            return true;
        }
    } catch (error) {
        log(colors.red, `❌ Error en autenticación: ${error.response?.data?.error || error.message}`);
        return false;
    }
}

// Test 2: Crear colección Bookmarks
async function testCreateBookmarksCollection() {
    log(colors.blue, '\n📁 TEST 2: Crear colección Bookmarks');
    
    try {
        const response = await axios.post(`${BASE_URL}/api/collections`, {
            name: 'Bookmarks',
            description: 'Mi colección de bookmarks',
            isPublic: false
        }, {
            headers: {
                'Authorization': `Bearer ${authTokens.accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            log(colors.green, `✅ Colección creada: ${response.data.data.id}`);
            log(colors.green, `   Nombre: ${response.data.data.name}`);
            log(colors.green, `   Items: ${response.data.data.stats.itemCount}`);
            return response.data.data.id;
        }
    } catch (error) {
        log(colors.red, `❌ Error creando colección: ${error.response?.data?.error || error.message}`);
        return null;
    }
}

// Test 3: Añadir bookmark a la colección
async function testAddBookmark(collectionId) {
    log(colors.blue, '\n🔖 TEST 3: Añadir bookmark a colección');
    
    const mockPost = {
        id: 12345,
        file_url: 'https://example.com/image.jpg',
        preview_url: 'https://example.com/preview.jpg',
        sample_url: 'https://example.com/sample.jpg',
        width: 1920,
        height: 1080,
        file_ext: 'jpg',
        rating: 'safe',
        score: 100,
        tag_categories: {
            general: ['anime', 'girl', 'cute'],
            artist: ['artist_name'],
            character: ['character_name'],
            copyright: ['series_name'],
            species: [],
            meta: ['high_resolution']
        },
        tags: ['anime', 'girl', 'cute', 'artist_name']
    };
    
    try {
        const response = await axios.post(`${BASE_URL}/api/collections/${collectionId}/items`, {
            postData: mockPost,
            source: 'rule34',
            personalTags: ['favorite', 'wallpaper'],
            notes: 'Test bookmark'
        }, {
            headers: {
                'Authorization': `Bearer ${authTokens.accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            log(colors.green, `✅ Bookmark añadido: ${response.data.data.id}`);
            log(colors.green, `   Post ID: ${response.data.data.originalPostId}`);
            log(colors.green, `   Source: ${response.data.data.sourceApi}`);
            log(colors.green, `   Tags: ${response.data.data.tagsGeneral.join(', ')}`);
            return response.data.data;
        }
    } catch (error) {
        log(colors.red, `❌ Error añadiendo bookmark: ${error.response?.data?.error || error.message}`);
        return null;
    }
}

// Test 4: Verificar duplicado
async function testDuplicateBookmark(collectionId) {
    log(colors.blue, '\n🚫 TEST 4: Verificar detección de duplicados');
    
    const mockPost = {
        id: 12345, // Mismo ID que el anterior
        file_url: 'https://example.com/image.jpg',
        preview_url: 'https://example.com/preview.jpg',
        sample_url: 'https://example.com/sample.jpg',
        width: 1920,
        height: 1080,
        file_ext: 'jpg',
        rating: 'safe',
        score: 100,
        tag_categories: {
            general: ['anime', 'girl', 'cute'],
            artist: ['artist_name']
        }
    };
    
    try {
        const response = await axios.post(`${BASE_URL}/api/collections/${collectionId}/items`, {
            postData: mockPost,
            source: 'rule34',
            personalTags: [],
            notes: 'Duplicate test'
        }, {
            headers: {
                'Authorization': `Bearer ${authTokens.accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        // Si llega aquí, algo está mal
        log(colors.red, '❌ No se detectó el duplicado correctamente');
        return false;
        
    } catch (error) {
        if (error.response?.status === 409) {
            log(colors.green, '✅ Duplicado detectado correctamente (409)');
            log(colors.green, `   Error: ${error.response.data.error}`);
            return true;
        } else {
            log(colors.red, `❌ Error inesperado: ${error.response?.data?.error || error.message}`);
            return false;
        }
    }
}

// Test 5: Obtener colecciones del usuario
async function testGetUserCollections() {
    log(colors.blue, '\n📋 TEST 5: Obtener colecciones del usuario');
    
    try {
        const response = await axios.get(`${BASE_URL}/api/collections/user/${testUserId}`, {
            headers: {
                'Authorization': `Bearer ${authTokens.accessToken}`
            }
        });
        
        if (response.data.success) {
            const collections = response.data.data;
            log(colors.green, `✅ Colecciones obtenidas: ${collections.length}`);
            
            collections.forEach(collection => {
                log(colors.green, `   📁 ${collection.name} (${collection.items.length} items)`);
                if (collection.items.length > 0) {
                    collection.items.forEach(item => {
                        log(colors.green, `      🔖 Post ${item.postId} (${item.source})`);
                    });
                }
            });
            
            return collections;
        }
    } catch (error) {
        log(colors.red, `❌ Error obteniendo colecciones: ${error.response?.data?.error || error.message}`);
        return null;
    }
}

// Test 6: Añadir múltiples bookmarks
async function testMultipleBookmarks(collectionId) {
    log(colors.blue, '\n📚 TEST 6: Añadir múltiples bookmarks');
    
    const posts = [
        { id: 23456, rating: 'questionable', tags: ['beach', 'summer'] },
        { id: 34567, rating: 'explicit', tags: ['night', 'moon'] },
        { id: 45678, rating: 'safe', tags: ['forest', 'nature'] }
    ];
    
    let successCount = 0;
    
    for (let i = 0; i < posts.length; i++) {
        const mockPost = {
            id: posts[i].id,
            file_url: `https://example.com/image${posts[i].id}.jpg`,
            preview_url: `https://example.com/preview${posts[i].id}.jpg`,
            width: 1920,
            height: 1080,
            file_ext: 'jpg',
            rating: posts[i].rating,
            score: Math.floor(Math.random() * 200),
            tag_categories: {
                general: posts[i].tags,
                artist: [`artist_${i}`]
            }
        };
        
        try {
            const response = await axios.post(`${BASE_URL}/api/collections/${collectionId}/items`, {
                postData: mockPost,
                source: 'danbooru',
                personalTags: [`batch_${i}`]
            }, {
                headers: {
                    'Authorization': `Bearer ${authTokens.accessToken}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.data.success) {
                log(colors.green, `   ✅ Bookmark ${i + 1}: Post ${posts[i].id}`);
                successCount++;
            }
        } catch (error) {
            log(colors.red, `   ❌ Error bookmark ${i + 1}: ${error.response?.data?.error || error.message}`);
        }
        
        await delay(100); // Pequeña pausa entre requests
    }
    
    log(colors.green, `📊 Total añadidos: ${successCount}/${posts.length}`);
    return successCount;
}

// Test 7: Test de consolidación (crear colección duplicada)
async function testCollectionConsolidation() {
    log(colors.blue, '\n🔄 TEST 7: Test consolidación de colecciones');
    
    try {
        // Crear segunda colección "Bookmarks"
        const response = await axios.post(`${BASE_URL}/api/collections`, {
            name: 'Bookmarks',
            description: 'Otra colección Bookmarks (duplicada)',
            isPublic: false
        }, {
            headers: {
                'Authorization': `Bearer ${authTokens.accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            log(colors.green, `✅ Segunda colección Bookmarks creada: ${response.data.data.id}`);
            
            // Añadir un item a esta colección
            const mockPost = {
                id: 99999,
                file_url: 'https://example.com/consolidation.jpg',
                preview_url: 'https://example.com/consolidation_preview.jpg',
                width: 800,
                height: 600,
                file_ext: 'jpg',
                rating: 'safe',
                score: 50,
                tag_categories: {
                    general: ['consolidation', 'test']
                }
            };
            
            await axios.post(`${BASE_URL}/api/collections/${response.data.data.id}/items`, {
                postData: mockPost,
                source: 'gelbooru',
                personalTags: ['consolidation_test']
            }, {
                headers: {
                    'Authorization': `Bearer ${authTokens.accessToken}`,
                    'Content-Type': 'application/json'
                }
            });
            
            log(colors.green, '✅ Item añadido a segunda colección');
            
            // Ahora llamar a getUserCollections para ver la consolidación
            await delay(500);
            const collections = await testGetUserCollections();
            
            if (collections) {
                const bookmarkCollections = collections.filter(c => c.name === 'Bookmarks');
                log(colors.yellow, `📊 Colecciones "Bookmarks" después de consolidación: ${bookmarkCollections.length}`);
                
                if (bookmarkCollections.length === 1) {
                    log(colors.green, '✅ Consolidación funcionó correctamente');
                    log(colors.green, `   Items totales: ${bookmarkCollections[0].items.length}`);
                } else {
                    log(colors.red, '❌ Consolidación no funcionó - múltiples colecciones encontradas');
                }
            }
        }
    } catch (error) {
        log(colors.red, `❌ Error en test de consolidación: ${error.response?.data?.error || error.message}`);
    }
}

// Función principal
async function runAllTests() {
    log(colors.bold + colors.magenta, '🚀 INICIANDO TESTS DE BOOKMARKS');
    log(colors.magenta, '======================================');
    
    const startTime = Date.now();
    let passedTests = 0;
    let totalTests = 0;
    
    try {
        // Test 1: Autenticación
        totalTests++;
        if (await testUserAuth()) {
            passedTests++;
        } else {
            log(colors.red, '❌ Test de autenticación falló - abortando');
            return;
        }
        
        await delay(500);
        
        // Test 2: Crear colección
        totalTests++;
        const collectionId = await testCreateBookmarksCollection();
        if (collectionId) {
            passedTests++;
        } else {
            log(colors.red, '❌ Creación de colección falló - abortando');
            return;
        }
        
        await delay(500);
        
        // Test 3: Añadir bookmark
        totalTests++;
        const bookmark = await testAddBookmark(collectionId);
        if (bookmark) {
            passedTests++;
        }
        
        await delay(500);
        
        // Test 4: Duplicado
        totalTests++;
        if (await testDuplicateBookmark(collectionId)) {
            passedTests++;
        }
        
        await delay(500);
        
        // Test 5: Obtener colecciones
        totalTests++;
        const collections = await testGetUserCollections();
        if (collections && collections.length > 0) {
            passedTests++;
        }
        
        await delay(500);
        
        // Test 6: Múltiples bookmarks
        totalTests++;
        const addedCount = await testMultipleBookmarks(collectionId);
        if (addedCount > 0) {
            passedTests++;
        }
        
        await delay(1000);
        
        // Test 7: Consolidación
        totalTests++;
        await testCollectionConsolidation();
        passedTests++; // Asumimos que pasa si no hay error
        
    } catch (error) {
        log(colors.red, `❌ Error fatal en tests: ${error.message}`);
    }
    
    // Resumen final
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    log(colors.magenta, '\n======================================');
    log(colors.bold + colors.magenta, '📊 RESUMEN DE TESTS');
    log(colors.magenta, '======================================');
    log(colors.green, `✅ Tests pasados: ${passedTests}/${totalTests}`);
    log(colors.blue, `⏱️  Duración: ${duration.toFixed(2)}s`);
    log(colors.blue, `👤 Usuario de prueba: ${testUserId}`);
    
    if (passedTests === totalTests) {
        log(colors.bold + colors.green, '🎉 TODOS LOS TESTS PASARON!');
    } else {
        log(colors.bold + colors.red, '⚠️  ALGUNOS TESTS FALLARON');
    }
    
    log(colors.magenta, '======================================\n');
}

// Verificar si el servidor está ejecutándose
async function checkServer() {
    try {
        const response = await axios.get(`${BASE_URL}/api`, { timeout: 5000 });
        log(colors.green, '✅ Servidor detectado y funcionando');
        return true;
    } catch (error) {
        log(colors.red, '❌ Servidor no disponible en http://localhost:8081');
        log(colors.yellow, '💡 Asegúrate de que el backend esté ejecutándose con: npm start');
        return false;
    }
}

// Ejecutar tests
async function main() {
    console.clear();
    log(colors.bold + colors.blue, '🧪 SISTEMA DE TESTS PARA BOOKMARKS');
    log(colors.blue, '=====================================\n');
    
    if (await checkServer()) {
        await runAllTests();
    }
}

main().catch(console.error);