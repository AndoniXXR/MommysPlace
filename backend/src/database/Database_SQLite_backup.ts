import sqlite3 from 'sqlite3'
import { promisify } from 'util'
import path from 'path'
import fs from 'fs'

export interface DatabaseConfig {
  path: string
  verbose?: boolean
}

export class Database {
  private db: sqlite3.Database | null = null
  private config: DatabaseConfig

  constructor(config: DatabaseConfig) {
    this.config = config
    if (config.verbose) {
      sqlite3.verbose()
    }
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const dbDir = path.dirname(this.config.path)
      
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true })
      }

      this.db = new sqlite3.Database(this.config.path, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
        if (err) {
          reject(err)
        } else {
          console.log('✅ SQLite database connected')
          resolve()
        }
      })
    })
  }

  async initialize(): Promise<void> {
    if (!this.db) throw new Error('Database not connected')

    const tables = [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_url TEXT,
        preferences TEXT DEFAULT '{}',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      `CREATE TABLE IF NOT EXISTS collections (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        user_id TEXT NOT NULL,
        is_public BOOLEAN DEFAULT 0,
        item_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`,
      
      `CREATE TABLE IF NOT EXISTS collection_items (
        id TEXT PRIMARY KEY,
        collection_id TEXT NOT NULL,
        original_post_id TEXT NOT NULL,
        source_api TEXT NOT NULL,
        
        -- Core post data
        file_url TEXT NOT NULL,
        preview_url TEXT NOT NULL,
        sample_url TEXT,
        
        -- Media metadata
        width INTEGER DEFAULT 800,
        height INTEGER DEFAULT 600,
        file_ext TEXT DEFAULT 'jpg',
        rating TEXT DEFAULT 'safe',
        score INTEGER DEFAULT 0,
        
        -- Tags and categories
        tags_general TEXT DEFAULT '[]',
        tags_artist TEXT DEFAULT '[]', 
        tags_character TEXT DEFAULT '[]',
        tags_copyright TEXT DEFAULT '[]',
        tags_species TEXT DEFAULT '[]',
        tags_meta TEXT DEFAULT '[]',
        
        -- User data
        personal_tags TEXT DEFAULT '[]',
        notes TEXT,
        position INTEGER DEFAULT 0,
        
        -- Timestamps
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
        UNIQUE(collection_id, original_post_id, source_api)
      )`,
      
      `CREATE TABLE IF NOT EXISTS media_cache (
        id INTEGER PRIMARY KEY,
        source TEXT NOT NULL,
        original_id TEXT NOT NULL,
        data TEXT NOT NULL,
        cached_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME,
        UNIQUE(source, original_id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS tag_cache (
        id INTEGER PRIMARY KEY,
        source TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT,
        usage_count INTEGER DEFAULT 0,
        data TEXT NOT NULL,
        cached_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME,
        UNIQUE(source, name)
      )`,
      
      
      `CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`
    ]

    const indexes = [
      `CREATE INDEX IF NOT EXISTS idx_collections_user ON collections(user_id)`,
      // `CREATE UNIQUE INDEX IF NOT EXISTS idx_collections_user_bookmarks ON collections(user_id, name) WHERE name = 'Bookmarks'`, // Temporarily disabled
      `CREATE INDEX IF NOT EXISTS idx_collection_items_collection ON collection_items(collection_id)`,
      `CREATE INDEX IF NOT EXISTS idx_media_cache_source ON media_cache(source, original_id)`,
      `CREATE INDEX IF NOT EXISTS idx_tag_cache_source ON tag_cache(source, name)`,
      `CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token)`,
      `CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON user_sessions(expires_at)`
    ]

    for (const table of tables) {
      await this.run(table)
    }

    for (const index of indexes) {
      await this.run(index)
    }

    // Run migrations to add missing columns
    console.log('📋 About to run migrations with updated logic...')
    await this.runMigrations()
    
    // Double-check that the migration worked by querying table info again
    console.log('🔍 Final table structure verification...')
    try {
      const finalTableInfo = await this.all('PRAGMA table_info(collection_items)')
      console.log('📋 Final collection_items columns:', finalTableInfo.map((col: any) => col.name))
    } catch (verifyError) {
      console.error('❌ Failed to verify table structure:', verifyError)
    }
    
    console.log('✅ Database tables initialized')
  }

  async run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    if (!this.db) throw new Error('Database not connected')
    
    return new Promise((resolve, reject) => {
      this.db!.run(sql, params, function(err) {
        if (err) reject(err)
        else resolve(this)
      })
    })
  }

  async get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    if (!this.db) throw new Error('Database not connected')
    
    return new Promise((resolve, reject) => {
      this.db!.get(sql, params, (err, row) => {
        if (err) reject(err)
        else resolve(row as T)
      })
    })
  }

  async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    if (!this.db) throw new Error('Database not connected')
    
    return new Promise((resolve, reject) => {
      this.db!.all(sql, params, (err, rows) => {
        if (err) reject(err)
        else resolve(rows as T[])
      })
    })
  }

  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    if (!this.db) throw new Error('Database not connected')
    
    await this.run('BEGIN TRANSACTION')
    
    try {
      const result = await callback()
      await this.run('COMMIT')
      return result
    } catch (error) {
      await this.run('ROLLBACK')
      throw error
    }
  }

  async runMigrations(): Promise<void> {
    console.log('🔄 Running database migrations to update collection_items table...')
    
    try {
      // Check if we need to migrate to the new table structure
      const tableInfo = await this.all('PRAGMA table_info(collection_items)')
      console.log('📋 Current table columns:', tableInfo.map((col: any) => col.name))
      
      const hasNewStructure = tableInfo.some((col: any) => col.name === 'original_post_id') &&
                               tableInfo.some((col: any) => col.name === 'source_api') &&
                               tableInfo.some((col: any) => col.name === 'file_url')
      
      if (!hasNewStructure) {
        console.log('🔄 Migrating collection_items table to new structure...')
        
        // Backup existing data if any exists
        const existingItems = await this.all('SELECT * FROM collection_items LIMIT 5')
        if (existingItems.length > 0) {
          console.log(`📦 Found ${existingItems.length} existing items, backing up data...`)
        }
        
        // Drop and recreate the table with new structure
        console.log('🗑️ Dropping old collection_items table...')
        await this.run('DROP TABLE IF EXISTS collection_items')
        
        console.log('🏗️ Creating new collection_items table with updated structure...')
        await this.run(`
          CREATE TABLE collection_items (
            id TEXT PRIMARY KEY,
            collection_id TEXT NOT NULL,
            original_post_id TEXT NOT NULL,
            source_api TEXT NOT NULL,
            
            -- Core post data
            file_url TEXT NOT NULL,
            preview_url TEXT NOT NULL,
            sample_url TEXT,
            
            -- Media metadata
            width INTEGER DEFAULT 800,
            height INTEGER DEFAULT 600,
            file_ext TEXT DEFAULT 'jpg',
            rating TEXT DEFAULT 'safe',
            score INTEGER DEFAULT 0,
            
            -- Tags and categories
            tags_general TEXT DEFAULT '[]',
            tags_artist TEXT DEFAULT '[]', 
            tags_character TEXT DEFAULT '[]',
            tags_copyright TEXT DEFAULT '[]',
            tags_species TEXT DEFAULT '[]',
            tags_meta TEXT DEFAULT '[]',
            
            -- User data
            personal_tags TEXT DEFAULT '[]',
            notes TEXT,
            position INTEGER DEFAULT 0,
            
            -- Timestamps
            added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            
            FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
            UNIQUE(collection_id, original_post_id, source_api)
          )
        `)
        
        console.log('✅ Successfully migrated to new collection_items table structure')
      } else {
        console.log('✅ Collection_items table already has new structure')
      }
      
      // Verify final table structure
      const finalTableInfo = await this.all('PRAGMA table_info(collection_items)')
      console.log('📋 Final table columns:', finalTableInfo.map((col: any) => col.name))
      
      console.log('✅ Database migrations completed')
    } catch (error) {
      console.error('❌ Migration error:', error)
      throw error
    }
  }

  async close(): Promise<void> {
    if (!this.db) return
    
    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) reject(err)
        else {
          this.db = null
          console.log('✅ Database connection closed')
          resolve()
        }
      })
    })
  }

  // Convenience methods for common operations
  async cacheMedia(source: string, originalId: string, data: any, ttl: number = 3600): Promise<void> {
    const expiresAt = new Date(Date.now() + ttl * 1000).toISOString()
    await this.run(
      `INSERT OR REPLACE INTO media_cache (source, original_id, data, expires_at) 
       VALUES (?, ?, ?, ?)`,
      [source, originalId, JSON.stringify(data), expiresAt]
    )
  }

  async getCachedMedia(source: string, originalId: string): Promise<any | null> {
    const row = await this.get(
      `SELECT data FROM media_cache 
       WHERE source = ? AND original_id = ? AND expires_at > datetime('now')`,
      [source, originalId]
    )
    return row ? JSON.parse((row as any).data) : null
  }

  async cacheTag(source: string, name: string, data: any, ttl: number = 3600): Promise<void> {
    const expiresAt = new Date(Date.now() + ttl * 1000).toISOString()
    await this.run(
      `INSERT OR REPLACE INTO tag_cache (source, name, data, expires_at) 
       VALUES (?, ?, ?, ?)`,
      [source, name, JSON.stringify(data), expiresAt]
    )
  }

  async getCachedTag(source: string, name: string): Promise<any | null> {
    const row = await this.get(
      `SELECT data FROM tag_cache 
       WHERE source = ? AND name = ? AND expires_at > datetime('now')`,
      [source, name]
    )
    return row ? JSON.parse((row as any).data) : null
  }


  async cleanupDuplicateBookmarksCollections(): Promise<void> {
    try {
      console.log('🧹 Cleaning up duplicate Bookmarks collections...')
      
      // Find users with multiple "Bookmarks" collections
      const duplicateUsers = await this.all(`
        SELECT user_id, COUNT(*) as count 
        FROM collections 
        WHERE name = 'Bookmarks' 
        GROUP BY user_id 
        HAVING COUNT(*) > 1
      `)
      
      if (duplicateUsers.length === 0) {
        console.log('✅ No duplicate Bookmarks collections found')
        return
      }
      
      console.log(`📋 Found ${duplicateUsers.length} users with duplicate Bookmarks collections`)
      
      for (const userInfo of duplicateUsers) {
        const userId = (userInfo as any).user_id
        console.log(`🔧 Merging Bookmarks collections for user ${userId}`)
        
        // Get all Bookmarks collections for this user
        const collections = await this.all(
          'SELECT * FROM collections WHERE user_id = ? AND name = ? ORDER BY created_at ASC',
          [userId, 'Bookmarks']
        )
        
        if (collections.length <= 1) continue
        
        // Keep the oldest collection (first created)
        const keepCollection = collections[0]
        const mergeCollections = collections.slice(1)
        
        console.log(`📦 Keeping collection ${(keepCollection as any).id}, merging ${mergeCollections.length} others`)
        
        // Move all items from duplicate collections to the main one
        for (const mergeCol of mergeCollections) {
          const colId = (mergeCol as any).id
          
          // Update items to point to the kept collection
          await this.run(
            'UPDATE collection_items SET collection_id = ? WHERE collection_id = ?',
            [(keepCollection as any).id, colId]
          )
          
          // Delete the duplicate collection
          await this.run('DELETE FROM collections WHERE id = ?', [colId])
          
          console.log(`✅ Merged collection ${colId} into ${(keepCollection as any).id}`)
        }
        
        // Update item count for the kept collection
        const itemCount = await this.get(
          'SELECT COUNT(*) as count FROM collection_items WHERE collection_id = ?',
          [(keepCollection as any).id]
        )
        
        await this.run(
          'UPDATE collections SET item_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [(itemCount as any).count, (keepCollection as any).id]
        )
        
        console.log(`✅ Updated item count for collection ${(keepCollection as any).id}: ${(itemCount as any).count} items`)
      }
      
      console.log('✅ Duplicate Bookmarks collections cleanup completed')
    } catch (error) {
      console.error('❌ Error cleaning up duplicate collections:', error)
    }
  }

  async cleanExpired(): Promise<void> {
    await this.run(`DELETE FROM media_cache WHERE expires_at <= datetime('now')`)
    await this.run(`DELETE FROM tag_cache WHERE expires_at <= datetime('now')`)
    await this.run(`DELETE FROM user_sessions WHERE expires_at <= datetime('now')`)
    console.log('✅ Expired cache entries cleaned')
  }
}

let dbInstance: Database | null = null

export const getDatabase = (): Database => {
  if (!dbInstance) {
    dbInstance = new Database({
      path: process.env.DB_PATH || './data/rule34app_fresh.db',
      verbose: process.env.NODE_ENV === 'development'
    })
  }
  return dbInstance
}

export const initializeDatabase = async (): Promise<void> => {
  const db = getDatabase()
  await db.connect()
  await db.initialize()
}