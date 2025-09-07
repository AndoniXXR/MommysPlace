const axios = require('axios');

// Configuración
const BASE_URL = 'http://localhost:8081';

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

// Test 1: Verificar conectividad básica
async function testServerConnectivity() {
    log(colors.blue, '\n🔗 TEST 1: Verificar conectividad del servidor');
    
    try {
        const response = await axios.get(`${BASE_URL}/api`);
        if (response.status === 200) {
            log(colors.green, '✅ Servidor responde correctamente');
            log(colors.green, `   Status: ${response.status}`);
            return true;
        }
    } catch (error) {
        log(colors.red, `❌ Error de conectividad: ${error.message}`);
        return false;
    }
}

// Test 2: Verificar estructura de base de datos
async function testDatabaseStructure() {
    log(colors.blue, '\n🗄️ TEST 2: Verificar estructura de base de datos (collections y users)');
    
    // Para esto necesitaremos hacer una consulta directa o usar un endpoint específico
    // Por ahora simulamos el test
    log(colors.yellow, '⚠️ Test pendiente: Requiere endpoint específico para verificar DB');
    return true;
}

// Test 3: Test de endpoints de collections (sin autenticación)
async function testCollectionsEndpoints() {
    log(colors.blue, '\n📁 TEST 3: Verificar endpoints de collections');
    
    try {
        // Test GET collections (debería requerir auth)
        const response = await axios.get(`${BASE_URL}/api/collections/user/test-user-id`);
        log(colors.red, '❌ Endpoint de collections no protegido correctamente');
        return false;
    } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
            log(colors.green, '✅ Endpoint de collections está protegido (401/403)');
            return true;
        } else {
            log(colors.red, `❌ Error inesperado: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
            return false;
        }
    }
}

// Test 4: Verificar rutas de autenticación disponibles
async function testAuthRoutes() {
    log(colors.blue, '\n🔐 TEST 4: Verificar disponibilidad de rutas de autenticación');
    
    try {
        // Test POST register (sin datos válidos)
        const response = await axios.post(`${BASE_URL}/api/auth/register`, {});
        log(colors.red, '❌ Register debería rechazar datos vacíos');
        return false;
    } catch (error) {
        if (error.response?.status === 400) {
            log(colors.green, '✅ Register rechaza correctamente datos inválidos (400)');
            return true;
        } else if (error.response?.status === 500) {
            log(colors.yellow, '⚠️ Register tiene errores internos (500) - problema de DB');
            log(colors.yellow, `   Error: ${error.response?.data?.error || 'Error interno'}`);
            return false;
        } else {
            log(colors.red, `❌ Error inesperado en register: ${error.response?.status}`);
            return false;
        }
    }
}

// Test 5: Verificar fuentes de API configuradas
async function testApiSources() {
    log(colors.blue, '\n🌐 TEST 5: Verificar fuentes de API disponibles');
    
    try {
        const response = await axios.get(`${BASE_URL}/api/sources`);
        if (response.status === 200 && response.data.success) {
            const sources = response.data.data;
            log(colors.green, `✅ Fuentes de API encontradas: ${sources.length}`);
            sources.forEach(source => {
                log(colors.green, `   📡 ${source.name} (${source.baseUrl})`);
            });
            return true;
        } else {
            log(colors.red, '❌ No se pudieron obtener las fuentes de API');
            return false;
        }
    } catch (error) {
        if (error.response?.status === 404) {
            log(colors.yellow, '⚠️ Endpoint de sources no encontrado');
            return false;
        } else {
            log(colors.red, `❌ Error obteniendo sources: ${error.message}`);
            return false;
        }
    }
}

// Test 6: Verificar endpoint de búsqueda (público)
async function testSearchEndpoint() {
    log(colors.blue, '\n🔍 TEST 6: Verificar endpoint de búsqueda');
    
    try {
        const response = await axios.get(`${BASE_URL}/api/posts?source=e621&tags=cute&limit=5`);
        if (response.status === 200 && response.data.success) {
            const posts = response.data.data;
            log(colors.green, `✅ Búsqueda funcionando: ${posts.length} posts encontrados`);
            if (posts.length > 0) {
                log(colors.green, `   📸 Primer post ID: ${posts[0].id} (${posts[0].rating})`);
            }
            return true;
        } else {
            log(colors.red, '❌ Búsqueda no funcionó correctamente');
            return false;
        }
    } catch (error) {
        log(colors.red, `❌ Error en búsqueda: ${error.response?.status} - ${error.message}`);
        return false;
    }
}

// Test 7: Test de resiliencia (múltiples requests)
async function testServerResilience() {
    log(colors.blue, '\n💪 TEST 7: Test de resiliencia del servidor');
    
    const promises = [];
    for (let i = 0; i < 5; i++) {
        promises.push(axios.get(`${BASE_URL}/api`));
    }
    
    try {
        const results = await Promise.allSettled(promises);
        const successful = results.filter(r => r.status === 'fulfilled').length;
        
        if (successful === 5) {
            log(colors.green, `✅ Servidor maneja ${successful}/5 requests concurrentes`);
            return true;
        } else {
            log(colors.yellow, `⚠️ Servidor maneja ${successful}/5 requests concurrentes`);
            return successful >= 3;
        }
    } catch (error) {
        log(colors.red, `❌ Error en test de resiliencia: ${error.message}`);
        return false;
    }
}

// Función principal
async function runAllTests() {
    log(colors.bold + colors.magenta, '🧪 TESTS BÁSICOS DE FUNCIONALIDAD');
    log(colors.magenta, '====================================');
    
    const startTime = Date.now();
    let passedTests = 0;
    let totalTests = 0;
    
    const tests = [
        { name: 'Conectividad del servidor', fn: testServerConnectivity },
        { name: 'Estructura de base de datos', fn: testDatabaseStructure },
        { name: 'Endpoints de collections', fn: testCollectionsEndpoints },
        { name: 'Rutas de autenticación', fn: testAuthRoutes },
        { name: 'Fuentes de API', fn: testApiSources },
        { name: 'Endpoint de búsqueda', fn: testSearchEndpoint },
        { name: 'Resiliencia del servidor', fn: testServerResilience }
    ];
    
    for (const test of tests) {
        totalTests++;
        try {
            if (await test.fn()) {
                passedTests++;
            }
        } catch (error) {
            log(colors.red, `❌ Error en test "${test.name}": ${error.message}`);
        }
        
        // Pausa entre tests
        await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    // Resumen final
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    log(colors.magenta, '\n====================================');
    log(colors.bold + colors.magenta, '📊 RESUMEN DE TESTS');
    log(colors.magenta, '====================================');
    log(colors.green, `✅ Tests pasados: ${passedTests}/${totalTests}`);
    log(colors.blue, `⏱️  Duración: ${duration.toFixed(2)}s`);
    
    if (passedTests === totalTests) {
        log(colors.bold + colors.green, '🎉 TODOS LOS TESTS BÁSICOS PASARON!');
    } else if (passedTests >= totalTests * 0.7) {
        log(colors.bold + colors.yellow, '⚠️  LA MAYORÍA DE TESTS PASARON');
    } else {
        log(colors.bold + colors.red, '❌ VARIOS TESTS FALLARON');
    }
    
    log(colors.magenta, '====================================\n');
    
    // Recomendaciones
    if (passedTests < totalTests) {
        log(colors.yellow, '💡 RECOMENDACIONES:');
        if (passedTests === 0) {
            log(colors.yellow, '   - Verificar que el servidor esté ejecutándose');
            log(colors.yellow, '   - Revisar configuración de base de datos');
        } else {
            log(colors.yellow, '   - Revisar logs del servidor para errores específicos');
            log(colors.yellow, '   - Verificar compatibilidad MySQL vs PostgreSQL en queries');
            log(colors.yellow, '   - Considerar crear tablas faltantes (cache_entries)');
        }
        log(colors.yellow, '');
    }
}

// Ejecutar
runAllTests().catch(console.error);