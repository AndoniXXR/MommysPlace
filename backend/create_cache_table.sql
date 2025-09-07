-- ============================================================================
-- TABLA DE CACHE PARA MOMMYAPP
-- ============================================================================

USE mommyapp;

CREATE TABLE IF NOT EXISTS cache_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cache_key VARCHAR(255) UNIQUE NOT NULL,
    cache_value JSON NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_cache_key (cache_key),
    INDEX idx_expires_at (expires_at),
    INDEX idx_created_at (created_at)
);

-- Limpiar cualquier entrada expirada existente
DELETE FROM cache_entries WHERE expires_at <= NOW();

-- Mostrar estructura de la tabla
DESCRIBE cache_entries;

-- Mostrar conteo actual
SELECT COUNT(*) as total_cache_entries FROM cache_entries;