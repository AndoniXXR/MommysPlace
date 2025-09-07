-- ============================================================================
-- MOMMYAPP DATABASE - SISTEMA DE BOOKMARKS MEJORADO
-- Soporte robusto para múltiples APIs (Rule34, Danbooru, E621, Gelbooru, etc.)
-- Versión: 2.0 - Optimizado para manejo de datos heterogéneos
-- ============================================================================

DROP DATABASE IF EXISTS mommyapp;
CREATE DATABASE mommyapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mommyapp;

-- ============================================================================
-- TABLA DE USUARIOS
-- ============================================================================
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url TEXT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255) NULL,
    reset_token VARCHAR(255) NULL,
    reset_token_expires TIMESTAMP NULL,
    preferences JSON DEFAULT ('{}'),
    stats JSON DEFAULT ('{"bookmarks_count": 0, "collections_count": 0, "total_items": 0}'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_users_email (email),
    INDEX idx_users_username (username),
    INDEX idx_users_verification (verification_token),
    INDEX idx_users_reset_token (reset_token)
);

-- ============================================================================
-- TABLA DE COLECCIONES
-- ============================================================================
CREATE TABLE collections (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id CHAR(36) NOT NULL,
    description TEXT NULL,
    cover_image_url TEXT NULL,
    is_public BOOLEAN DEFAULT FALSE,
    is_system BOOLEAN DEFAULT FALSE COMMENT 'Para colecciones especiales como Bookmarks',
    item_count INT UNSIGNED DEFAULT 0,
    view_count INT UNSIGNED DEFAULT 0,
    tags JSON DEFAULT ('[]') COMMENT 'Tags de la colección para categorización',
    settings JSON DEFAULT ('{"sort_order": "newest", "privacy": "private", "allow_comments": false}'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_collections_user_id (user_id),
    INDEX idx_collections_name (name),
    INDEX idx_collections_public (is_public),
    INDEX idx_collections_user_name (user_id, name),
    INDEX idx_collections_system (is_system),
    INDEX idx_collections_updated (updated_at DESC)
);

-- ============================================================================
-- CONFIGURACIÓN DE APIs SOPORTADAS
-- ============================================================================
CREATE TABLE api_sources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    source_name VARCHAR(50) UNIQUE NOT NULL COMMENT 'rule34, danbooru, e621, etc.',
    display_name VARCHAR(100) NOT NULL,
    base_url VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    rate_limit_per_hour INT DEFAULT 1000,
    supported_formats JSON DEFAULT ('["jpg", "png", "gif", "webm", "mp4"]'),
    field_mappings JSON NOT NULL COMMENT 'Mapeo de campos específicos de cada API',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_api_sources_name (source_name),
    INDEX idx_api_sources_active (is_active)
);

-- ============================================================================
-- TABLA DE ITEMS DE COLECCIÓN - DISEÑO ROBUSTO PARA MÚLTIPLES APIs
-- ============================================================================
CREATE TABLE collection_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    collection_id VARCHAR(255) NOT NULL,
    
    -- === IDENTIFICACIÓN DEL POST ===
    original_post_id VARCHAR(255) NOT NULL COMMENT 'ID del post en la API original',
    source_api VARCHAR(50) NOT NULL COMMENT 'Fuente: rule34, danbooru, e621, etc.',
    source_url TEXT NULL COMMENT 'URL original del post en la fuente',
    
    -- === INFORMACIÓN DE ARCHIVOS (FLEXIBLE) ===
    file_url TEXT NULL COMMENT 'URL del archivo original',
    file_size BIGINT UNSIGNED NULL COMMENT 'Tamaño en bytes',
    file_ext VARCHAR(20) NULL COMMENT 'Extensión: jpg, png, gif, webm, mp4',
    file_md5 VARCHAR(32) NULL COMMENT 'Hash MD5 del archivo',
    
    -- === URLS DE VISTA ===
    preview_url TEXT NULL COMMENT 'Thumbnail pequeño',
    sample_url TEXT NULL COMMENT 'Imagen de tamaño medio',
    preview_width INT UNSIGNED NULL,
    preview_height INT UNSIGNED NULL,
    
    -- === DIMENSIONES Y METADATOS ===
    width INT UNSIGNED NULL COMMENT 'Ancho original',
    height INT UNSIGNED NULL COMMENT 'Alto original',
    aspect_ratio DECIMAL(10,4) NULL COMMENT 'width/height para búsquedas',
    duration INT NULL COMMENT 'Duración para videos en segundos',
    
    -- === CALIFICACIÓN Y PUNTUACIÓN ===
    rating VARCHAR(20) NULL COMMENT 'safe, questionable, explicit',
    score INT DEFAULT 0 COMMENT 'Puntuación en la API original',
    favorites_count INT UNSIGNED DEFAULT 0 COMMENT 'Número de favoritos',
    
    -- === SISTEMA DE TAGS CATEGORIZADOS ===
    tags_general JSON DEFAULT ('[]') COMMENT 'Tags generales',
    tags_artist JSON DEFAULT ('[]') COMMENT 'Artistas',
    tags_character JSON DEFAULT ('[]') COMMENT 'Personajes',
    tags_copyright JSON DEFAULT ('[]') COMMENT 'Series/Franquicias',
    tags_species JSON DEFAULT ('[]') COMMENT 'Especies (para furry/anthro)',
    tags_meta JSON DEFAULT ('[]') COMMENT 'Meta tags (calidad, etc.)',
    tags_custom JSON DEFAULT ('[]') COMMENT 'Tags personalizados del usuario',
    
    -- === DATOS ESPECÍFICOS DE CADA API ===
    api_data JSON DEFAULT ('{}') COMMENT 'Datos raw completos de la API original',
    api_metadata JSON DEFAULT ('{}') COMMENT 'Metadatos adicionales por API',
    
    -- === INFORMACIÓN PERSONAL DEL USUARIO ===
    personal_tags JSON DEFAULT ('[]') COMMENT 'Tags privados del usuario',
    personal_rating TINYINT NULL COMMENT 'Rating personal 1-5',
    notes TEXT NULL COMMENT 'Notas privadas del usuario',
    is_favorite BOOLEAN DEFAULT FALSE COMMENT 'Marcado como favorito personal',
    
    -- === ORGANIZACIÓN ===
    position INT UNSIGNED DEFAULT 0 COMMENT 'Posición en la colección',
    folder VARCHAR(255) NULL COMMENT 'Subcarpeta opcional dentro de colección',
    
    -- === TIMESTAMPS ===
    original_created_at TIMESTAMP NULL COMMENT 'Fecha original del post en la API',
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- === ESTADO Y CACHÉ ===
    is_available BOOLEAN DEFAULT TRUE COMMENT 'Si el archivo original sigue disponible',
    last_checked_at TIMESTAMP NULL COMMENT 'Última vez que se verificó disponibilidad',
    cached_locally BOOLEAN DEFAULT FALSE COMMENT 'Si se guardó copia local',
    cache_path VARCHAR(500) NULL COMMENT 'Ruta del archivo en caché local',
    
    -- === CONSTRAINTS ===
    FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
    FOREIGN KEY (source_api) REFERENCES api_sources(source_name) ON UPDATE CASCADE,
    UNIQUE KEY unique_item_per_collection (collection_id, original_post_id, source_api),
    
    -- === INDICES PARA RENDIMIENTO ===
    INDEX idx_collection_items_collection_id (collection_id),
    INDEX idx_collection_items_source (source_api),
    INDEX idx_collection_items_post_id (original_post_id),
    INDEX idx_collection_items_rating (rating),
    INDEX idx_collection_items_score (score DESC),
    INDEX idx_collection_items_added_at (added_at DESC),
    INDEX idx_collection_items_position (collection_id, position),
    INDEX idx_collection_items_favorites (is_favorite),
    INDEX idx_collection_items_dimensions (width, height),
    INDEX idx_collection_items_aspect_ratio (aspect_ratio),
    INDEX idx_collection_items_file_ext (file_ext),
    INDEX idx_collection_items_available (is_available),
    INDEX idx_collection_items_md5 (file_md5),
    
    -- === ÍNDICES FULLTEXT PARA BÚSQUEDA DE TEXTO ===
    FULLTEXT KEY ft_notes (notes),
    FULLTEXT KEY ft_combined_search (notes)
);

-- ============================================================================
-- TABLA DE CACHÉ INTELIGENTE
-- ============================================================================
CREATE TABLE cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cache_key VARCHAR(512) UNIQUE NOT NULL,
    cache_namespace VARCHAR(100) NOT NULL DEFAULT 'general' COMMENT 'api_data, search, tags, etc.',
    data JSON NOT NULL,
    data_size INT UNSIGNED COMMENT 'Tamaño de los datos en bytes',
    hit_count INT UNSIGNED DEFAULT 0 COMMENT 'Número de veces accedido',
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_cache_key (cache_key),
    INDEX idx_cache_namespace (cache_namespace),
    INDEX idx_cache_expires_at (expires_at),
    INDEX idx_cache_last_accessed (last_accessed_at),
    INDEX idx_cache_hit_count (hit_count DESC)
);

-- ============================================================================
-- TABLA DE SESIONES DE USUARIO MEJORADA
-- ============================================================================
CREATE TABLE user_sessions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    refresh_token VARCHAR(512) NOT NULL,
    access_token_hash VARCHAR(255) NOT NULL COMMENT 'Hash del access token para invalidación',
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    user_agent TEXT NULL,
    ip_address VARCHAR(45) NULL,
    device_info JSON DEFAULT ('{}') COMMENT 'Información del dispositivo',
    is_active BOOLEAN DEFAULT TRUE,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_user_sessions_user_id (user_id),
    INDEX idx_user_sessions_refresh_token (refresh_token),
    INDEX idx_user_sessions_expires_at (expires_at),
    INDEX idx_user_sessions_active (is_active),
    INDEX idx_user_sessions_last_used (last_used_at DESC)
);

-- ============================================================================
-- TABLA DE LOGS DE ACTIVIDAD (OPCIONAL PERO ÚTIL PARA DEBUG)
-- ============================================================================
CREATE TABLE activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36) NULL,
    action VARCHAR(100) NOT NULL COMMENT 'bookmark_added, collection_created, etc.',
    entity_type VARCHAR(50) NOT NULL COMMENT 'collection, item, user',
    entity_id VARCHAR(255) NOT NULL,
    details JSON DEFAULT ('{}') COMMENT 'Detalles específicos de la acción',
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_activity_user_id (user_id),
    INDEX idx_activity_action (action),
    INDEX idx_activity_entity (entity_type, entity_id),
    INDEX idx_activity_created_at (created_at DESC)
);

-- ============================================================================
-- TRIGGERS PARA MANTENER CONTADORES AUTOMÁTICAMENTE
-- ============================================================================
DELIMITER //

-- Trigger para incrementar contador al agregar item
CREATE TRIGGER update_collection_item_count_insert 
    AFTER INSERT ON collection_items
    FOR EACH ROW
BEGIN
    UPDATE collections 
    SET item_count = item_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.collection_id;
    
    -- Actualizar estadísticas del usuario
    UPDATE users 
    SET stats = JSON_SET(stats, 
        '$.total_items', JSON_EXTRACT(stats, '$.total_items') + 1,
        '$.bookmarks_count', 
        CASE WHEN (SELECT name FROM collections WHERE id = NEW.collection_id) = 'Bookmarks' 
             THEN JSON_EXTRACT(stats, '$.bookmarks_count') + 1 
             ELSE JSON_EXTRACT(stats, '$.bookmarks_count') 
        END
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = (SELECT user_id FROM collections WHERE id = NEW.collection_id);
END//

-- Trigger para decrementar contador al eliminar item
CREATE TRIGGER update_collection_item_count_delete 
    AFTER DELETE ON collection_items
    FOR EACH ROW
BEGIN
    UPDATE collections 
    SET item_count = GREATEST(item_count - 1, 0),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.collection_id;
    
    -- Actualizar estadísticas del usuario
    UPDATE users 
    SET stats = JSON_SET(stats, 
        '$.total_items', GREATEST(JSON_EXTRACT(stats, '$.total_items') - 1, 0),
        '$.bookmarks_count', 
        CASE WHEN (SELECT name FROM collections WHERE id = OLD.collection_id) = 'Bookmarks' 
             THEN GREATEST(JSON_EXTRACT(stats, '$.bookmarks_count') - 1, 0)
             ELSE JSON_EXTRACT(stats, '$.bookmarks_count') 
        END
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = (SELECT user_id FROM collections WHERE id = OLD.collection_id);
END//

-- Trigger para actualizar aspect_ratio automáticamente
CREATE TRIGGER calculate_aspect_ratio 
    BEFORE INSERT ON collection_items
    FOR EACH ROW
BEGIN
    IF NEW.width IS NOT NULL AND NEW.height IS NOT NULL AND NEW.height > 0 THEN
        SET NEW.aspect_ratio = NEW.width / NEW.height;
    END IF;
END//

CREATE TRIGGER update_aspect_ratio 
    BEFORE UPDATE ON collection_items
    FOR EACH ROW
BEGIN
    IF NEW.width IS NOT NULL AND NEW.height IS NOT NULL AND NEW.height > 0 THEN
        SET NEW.aspect_ratio = NEW.width / NEW.height;
    END IF;
END//

DELIMITER ;

-- ============================================================================
-- DATOS INICIALES - CONFIGURACIÓN DE APIs
-- ============================================================================
INSERT INTO api_sources (source_name, display_name, base_url, field_mappings) VALUES 
('rule34', 'Rule 34', 'https://rule34.xxx', 
 '{"id_field": "id", "file_url": "file_url", "preview_url": "preview_url", "tags_field": "tags", "rating_field": "rating", "score_field": "score"}'),

('danbooru', 'Danbooru', 'https://danbooru.donmai.us', 
 '{"id_field": "id", "file_url": "file_url", "preview_url": "preview_file_url", "tags_field": "tag_string", "rating_field": "rating", "score_field": "score"}'),

('e621', 'e621', 'https://e621.net', 
 '{"id_field": "id", "file_url": "file.url", "preview_url": "preview.url", "tags_field": "tags", "rating_field": "rating", "score_field": "score"}'),

('gelbooru', 'Gelbooru', 'https://gelbooru.com', 
 '{"id_field": "id", "file_url": "file_url", "preview_url": "preview_url", "tags_field": "tags", "rating_field": "rating", "score_field": "score"}'),

('yandere', 'yande.re', 'https://yande.re', 
 '{"id_field": "id", "file_url": "file_url", "preview_url": "preview_url", "tags_field": "tags", "rating_field": "rating", "score_field": "score"}'),

('safebooru', 'Safebooru', 'https://safebooru.org', 
 '{"id_field": "id", "file_url": "file_url", "preview_url": "preview_url", "tags_field": "tags", "rating_field": "rating", "score_field": "score"}');

-- ============================================================================
-- USUARIO Y COLECCIÓN DE PRUEBA
-- ============================================================================
INSERT INTO users (id, username, email, password_hash, is_verified) VALUES 
('b66d0f17-9ade-418c-9376-6d23dcd209af', 'testuser', 'test@example.com', '$2b$10$hash', true);

-- Crear colección de Bookmarks del sistema
INSERT INTO collections (id, name, user_id, description, is_system) VALUES 
('col_bookmarks_testuser', 'Bookmarks', 'b66d0f17-9ade-418c-9376-6d23dcd209af', 'User bookmarks collection - auto-created', true);

-- ============================================================================
-- VIEWS ÚTILES PARA CONSULTAS COMUNES
-- ============================================================================

-- Vista para bookmarks con información completa
CREATE VIEW v_bookmarks_detailed AS
SELECT 
    ci.*,
    c.name as collection_name,
    c.user_id,
    u.username,
    JSON_LENGTH(ci.tags_general) + JSON_LENGTH(ci.tags_artist) + JSON_LENGTH(ci.tags_character) + 
    JSON_LENGTH(ci.tags_copyright) + JSON_LENGTH(ci.tags_species) + JSON_LENGTH(ci.tags_meta) as total_tags,
    CASE 
        WHEN ci.width > ci.height THEN 'landscape'
        WHEN ci.height > ci.width THEN 'portrait' 
        ELSE 'square'
    END as orientation
FROM collection_items ci
JOIN collections c ON ci.collection_id = c.id
JOIN users u ON c.user_id = u.id;

-- Vista para estadísticas de colecciones
CREATE VIEW v_collection_stats AS
SELECT 
    c.id,
    c.name,
    c.user_id,
    c.item_count,
    COUNT(ci.id) as actual_item_count,
    AVG(ci.score) as avg_score,
    MIN(ci.added_at) as first_item_added,
    MAX(ci.added_at) as last_item_added,
    COUNT(DISTINCT ci.source_api) as unique_sources,
    SUM(CASE WHEN ci.rating = 'safe' THEN 1 ELSE 0 END) as safe_count,
    SUM(CASE WHEN ci.rating = 'questionable' THEN 1 ELSE 0 END) as questionable_count,
    SUM(CASE WHEN ci.rating = 'explicit' THEN 1 ELSE 0 END) as explicit_count
FROM collections c
LEFT JOIN collection_items ci ON c.id = ci.collection_id
GROUP BY c.id, c.name, c.user_id, c.item_count;

-- ============================================================================
-- PROCEDIMIENTOS ALMACENADOS ÚTILES
-- ============================================================================
DELIMITER //

-- Procedimiento para limpiar caché expirado
CREATE PROCEDURE CleanExpiredCache()
BEGIN
    DELETE FROM cache WHERE expires_at < NOW();
    SELECT ROW_COUNT() as deleted_entries;
END//

-- Procedimiento para obtener estadísticas de usuario
CREATE PROCEDURE GetUserStats(IN user_uuid CHAR(36))
BEGIN
    SELECT 
        u.username,
        u.stats,
        COUNT(DISTINCT c.id) as collections_count,
        COUNT(ci.id) as total_items,
        COUNT(DISTINCT ci.source_api) as unique_sources,
        AVG(ci.score) as avg_item_score,
        COUNT(CASE WHEN ci.is_favorite = true THEN 1 END) as favorites_count
    FROM users u
    LEFT JOIN collections c ON u.id = c.user_id
    LEFT JOIN collection_items ci ON c.id = ci.collection_id
    WHERE u.id = user_uuid
    GROUP BY u.id, u.username, u.stats;
END//

-- Procedimiento para consolidar colecciones duplicadas de bookmarks
CREATE PROCEDURE ConsolidateBookmarkCollections(IN user_uuid CHAR(36))
BEGIN
    DECLARE primary_collection_id VARCHAR(255);
    DECLARE duplicate_count INT DEFAULT 0;
    
    -- Encontrar la colección principal de Bookmarks (la más antigua)
    SELECT id INTO primary_collection_id
    FROM collections 
    WHERE user_id = user_uuid AND name = 'Bookmarks' 
    ORDER BY created_at ASC 
    LIMIT 1;
    
    -- Contar duplicados
    SELECT COUNT(*) - 1 INTO duplicate_count
    FROM collections 
    WHERE user_id = user_uuid AND name = 'Bookmarks';
    
    IF duplicate_count > 0 AND primary_collection_id IS NOT NULL THEN
        -- Mover todos los items a la colección principal
        UPDATE collection_items 
        SET collection_id = primary_collection_id 
        WHERE collection_id IN (
            SELECT id FROM collections 
            WHERE user_id = user_uuid AND name = 'Bookmarks' AND id != primary_collection_id
        );
        
        -- Eliminar colecciones duplicadas
        DELETE FROM collections 
        WHERE user_id = user_uuid AND name = 'Bookmarks' AND id != primary_collection_id;
        
        SELECT CONCAT('Consolidated ', duplicate_count, ' duplicate bookmark collections') as result;
    ELSE
        SELECT 'No duplicate bookmark collections found' as result;
    END IF;
END//

DELIMITER ;

-- ============================================================================
-- EVENTOS PARA MANTENIMIENTO AUTOMÁTICO
-- ============================================================================
SET GLOBAL event_scheduler = ON;

DELIMITER //

-- Evento para limpiar caché expirado cada hora
CREATE EVENT IF NOT EXISTS cleanup_expired_cache
ON SCHEDULE EVERY 1 HOUR
DO
BEGIN
    CALL CleanExpiredCache();
END//

-- Evento para limpiar sesiones expiradas cada día
CREATE EVENT IF NOT EXISTS cleanup_expired_sessions
ON SCHEDULE EVERY 1 DAY
DO
BEGIN
    DELETE FROM user_sessions WHERE expires_at < NOW();
END//

-- Evento para limpiar logs antiguos (más de 30 días) cada semana
CREATE EVENT IF NOT EXISTS cleanup_old_logs
ON SCHEDULE EVERY 1 WEEK
DO
BEGIN
    DELETE FROM activity_logs WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
END//

DELIMITER ;

-- ============================================================================
-- CONFIGURACIONES FINALES Y OPTIMIZACIONES
-- ============================================================================

-- Optimizar configuraciones de MySQL para el uso de JSON
SET SESSION innodb_strict_mode = ON;
SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- ============================================================================
-- MENSAJE FINAL
-- ============================================================================
SELECT 'MOMMYAPP DATABASE CREADA EXITOSAMENTE!' as status,
       'Sistema de bookmarks robusto configurado' as description,
       'Soporte para múltiples APIs implementado' as features,
       DATABASE() as current_database;

-- ============================================================================
-- INFORMACIÓN DEL SISTEMA PARA DEBUG
-- ============================================================================
SELECT 
    'TABLES CREATED' as info,
    COUNT(*) as table_count 
FROM information_schema.tables 
WHERE table_schema = 'mommyapp';

SELECT 
    'INDEXES CREATED' as info,
    COUNT(*) as index_count 
FROM information_schema.statistics 
WHERE table_schema = 'mommyapp';
