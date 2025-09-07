-- ============================================================================
-- TABLA SIMPLE DE BOOKMARKS - SIN CACHE COMPLEJO
-- Sistema directo y confiable para bookmarks de usuario
-- ============================================================================

USE mommyapp;

-- Crear tabla simple de bookmarks si no existe
CREATE TABLE IF NOT EXISTS user_bookmarks (
    id VARCHAR(255) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    post_id VARCHAR(255) NOT NULL,
    source_api VARCHAR(50) NOT NULL COMMENT 'danbooru, rule34, e621, etc.',
    post_data JSON NOT NULL COMMENT 'Datos completos del post para mostrar sin API calls',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices para performance
    INDEX idx_user_bookmarks_user_id (user_id),
    INDEX idx_user_bookmarks_post (user_id, post_id, source_api),
    INDEX idx_user_bookmarks_created (created_at DESC),
    
    -- Constraint único para evitar duplicados
    UNIQUE KEY unique_user_post (user_id, post_id, source_api),
    
    -- Foreign key si existe tabla users
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Verificar que la tabla se creó correctamente
DESCRIBE user_bookmarks;
