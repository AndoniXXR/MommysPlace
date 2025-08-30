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
        media_id INTEGER NOT NULL,
        personal_tags TEXT DEFAULT '[]',
        notes TEXT,
        position INTEGER DEFAULT 0,
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
        UNIQUE(collection_id, media_id)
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
      path: process.env.DB_PATH || './data/rule34app.db',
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