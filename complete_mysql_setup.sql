CREATE DATABASE rule34app_db;
USE rule34app_db;

CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP NULL,
    preferences JSON DEFAULT ('{}'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE collections (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id CHAR(36) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    item_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE collection_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    collection_id VARCHAR(255) NOT NULL,
    original_post_id VARCHAR(255) NOT NULL,
    source_api VARCHAR(50) NOT NULL,
    file_url TEXT,
    preview_url TEXT,
    sample_url TEXT,
    width INT,
    height INT,
    file_ext VARCHAR(10),
    rating VARCHAR(20),
    score INT DEFAULT 0,
    tags_general JSON DEFAULT ('[]'),
    tags_artist JSON DEFAULT ('[]'),
    tags_character JSON DEFAULT ('[]'),
    tags_copyright JSON DEFAULT ('[]'),
    tags_species JSON DEFAULT ('[]'),
    tags_meta JSON DEFAULT ('[]'),
    personal_tags JSON DEFAULT ('[]'),
    notes TEXT,
    position INT DEFAULT 0,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
    UNIQUE KEY unique_item_per_collection (collection_id, original_post_id, source_api)
);

CREATE TABLE cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cache_key VARCHAR(512) UNIQUE NOT NULL,
    data JSON NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_sessions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    refresh_token VARCHAR(512) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_agent TEXT,
    ip_address VARCHAR(45),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_collections_user_id ON collections(user_id);
CREATE INDEX idx_collections_name ON collections(name);
CREATE INDEX idx_collections_user_name ON collections(user_id, name);
CREATE INDEX idx_collection_items_collection_id ON collection_items(collection_id);
CREATE INDEX idx_collection_items_original_post_id ON collection_items(original_post_id);
CREATE INDEX idx_collection_items_source_api ON collection_items(source_api);
CREATE INDEX idx_collection_items_added_at ON collection_items(added_at);
CREATE INDEX idx_cache_key ON cache(cache_key);
CREATE INDEX idx_cache_expires_at ON cache(expires_at);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_refresh_token ON user_sessions(refresh_token);

DELIMITER //
CREATE TRIGGER update_collection_item_count_insert 
    AFTER INSERT ON collection_items
    FOR EACH ROW
BEGIN
    UPDATE collections 
    SET item_count = item_count + 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.collection_id;
END//

CREATE TRIGGER update_collection_item_count_delete 
    AFTER DELETE ON collection_items
    FOR EACH ROW
BEGIN
    UPDATE collections 
    SET item_count = item_count - 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.collection_id;
END//
DELIMITER ;

INSERT INTO users (id, username, email, password_hash, is_verified) VALUES 
('b66d0f17-9ade-418c-9376-6d23dcd209af', 'testuser', 'test@example.com', '$2b$10$hash', true);

INSERT INTO collections (id, name, user_id, description) VALUES 
('col_test_bookmarks', 'Bookmarks', 'b66d0f17-9ade-418c-9376-6d23dcd209af', 'User bookmarks collection');