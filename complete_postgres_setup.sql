CREATE DATABASE rule34app_db;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMPTZ,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE collections (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    item_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE collection_items (
    id SERIAL PRIMARY KEY,
    collection_id VARCHAR(255) NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    original_post_id VARCHAR(255) NOT NULL,
    source_api VARCHAR(50) NOT NULL,
    file_url TEXT,
    preview_url TEXT,
    sample_url TEXT,
    width INTEGER,
    height INTEGER,
    file_ext VARCHAR(10),
    rating VARCHAR(20),
    score INTEGER DEFAULT 0,
    tags_general JSONB DEFAULT '[]',
    tags_artist JSONB DEFAULT '[]',
    tags_character JSONB DEFAULT '[]',
    tags_copyright JSONB DEFAULT '[]',
    tags_species JSONB DEFAULT '[]',
    tags_meta JSONB DEFAULT '[]',
    personal_tags JSONB DEFAULT '[]',
    notes TEXT,
    position INTEGER DEFAULT 0,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(collection_id, original_post_id, source_api)
);

CREATE TABLE cache (
    id SERIAL PRIMARY KEY,
    cache_key VARCHAR(512) UNIQUE NOT NULL,
    data JSONB NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(512) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_used_at TIMESTAMPTZ DEFAULT NOW(),
    user_agent TEXT,
    ip_address INET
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
CREATE INDEX idx_collection_items_tags_general ON collection_items USING GIN(tags_general);
CREATE INDEX idx_cache_key ON cache(cache_key);
CREATE INDEX idx_cache_expires_at ON cache(expires_at);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_refresh_token ON user_sessions(refresh_token);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION update_collection_item_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE collections 
        SET item_count = item_count + 1,
            updated_at = NOW()
        WHERE id = NEW.collection_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE collections 
        SET item_count = item_count - 1,
            updated_at = NOW()
        WHERE id = OLD.collection_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_collection_item_count_insert 
    AFTER INSERT ON collection_items
    FOR EACH ROW EXECUTE FUNCTION update_collection_item_count();

CREATE TRIGGER update_collection_item_count_delete 
    AFTER DELETE ON collection_items
    FOR EACH ROW EXECUTE FUNCTION update_collection_item_count();

INSERT INTO users (id, username, email, password_hash, is_verified) VALUES 
('b66d0f17-9ade-418c-9376-6d23dcd209af', 'testuser', 'test@example.com', '$2b$10$hash', true);

INSERT INTO collections (id, name, user_id, description) VALUES 
('col_test_bookmarks', 'Bookmarks', 'b66d0f17-9ade-418c-9376-6d23dcd209af', 'User bookmarks collection');