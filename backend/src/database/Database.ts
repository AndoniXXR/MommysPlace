import mysql from 'mysql2/promise'
import { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise'

export interface DatabaseConfig {
  host: string
  port: number
  database: string
  user: string
  password: string
  verbose?: boolean
}

export class Database {
  private pool: Pool | null = null
  private config: DatabaseConfig

  constructor(config: DatabaseConfig) {
    this.config = config
  }

  async connect(): Promise<void> {
    try {
      this.pool = mysql.createPool({
        host: this.config.host,
        port: this.config.port,
        database: this.config.database,
        user: this.config.user,
        password: this.config.password,
        connectionLimit: 10,
        queueLimit: 0,
        charset: 'utf8mb4',
        timezone: 'Z'
      })

      // Probar la conexión
      const connection = await this.pool.getConnection()
      await connection.ping()
      connection.release()
      
      console.log('✅ MySQL database connected to mommyapp')
    } catch (error) {
      console.error('❌ Error connecting to MySQL:', error)
      throw error
    }
  }

  async initialize(): Promise<void> {
    if (!this.pool) throw new Error('Database not connected')

    console.log('📋 Initializing database tables...')
    console.log('✅ Using existing mommyapp database schema created by codigosql.sql')
    console.log('📊 Verifying database structure...')
    
    // Verificar que las tablas principales existen
    const requiredTables = ['users', 'collections', 'collection_items', 'api_sources']
    
    for (const tableName of requiredTables) {
      const [rows] = await this.pool.execute<RowDataPacket[]>(
        'SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
        ['mommyapp', tableName]
      )
      
      if (rows[0].count === 0) {
        throw new Error(`Required table '${tableName}' not found. Please run codigosql.sql first.`)
      }
    }
    
    console.log('✅ All required tables found in mommyapp database')
    
    // Verificar datos iniciales de API sources
    const [apiSources] = await this.pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) as count FROM api_sources'
    )
    
    console.log(`📊 Found ${apiSources[0].count} API sources configured`)
    console.log('✅ Database initialization completed successfully')
  }

  async run(query: string, params: any[] = []): Promise<ResultSetHeader> {
    if (!this.pool) throw new Error('Database not connected')
    
    const [result] = await this.pool.execute<ResultSetHeader>(query, params)
    return result
  }

  async get<T>(query: string, params: any[] = []): Promise<T | undefined> {
    if (!this.pool) throw new Error('Database not connected')
    
    const [rows] = await this.pool.execute<RowDataPacket[]>(query, params)
    return rows[0] as T | undefined
  }

  async all<T>(query: string, params: any[] = []): Promise<T[]> {
    if (!this.pool) throw new Error('Database not connected')
    
    const [rows] = await this.pool.execute<RowDataPacket[]>(query, params)
    return rows as T[]
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end()
      this.pool = null
      console.log('✅ MySQL database connection closed')
    }
  }

  async transaction<T>(callback: (connection: PoolConnection) => Promise<T>): Promise<T> {
    if (!this.pool) throw new Error('Database not connected')
    
    const connection = await this.pool.getConnection()
    try {
      await connection.beginTransaction()
      const result = await callback(connection)
      await connection.commit()
      return result
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }

  // Métodos de limpieza optimizados para MySQL
  async cleanExpired(): Promise<void> {
    await this.run(`DELETE FROM cache WHERE expires_at <= NOW()`)
    await this.run(`DELETE FROM user_sessions WHERE expires_at <= NOW()`)
    await this.run(`DELETE FROM activity_logs WHERE created_at <= DATE_SUB(NOW(), INTERVAL 7 DAY)`)
    console.log('✅ Expired cache entries and old logs cleaned')
  }

  // Método específico para obtener estadísticas de la base de datos
  async getStats(): Promise<any> {
    const [rows] = await this.pool!.execute<RowDataPacket[]>(`
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM collections) as total_collections,
        (SELECT COUNT(*) FROM collection_items) as total_items,
        (SELECT COUNT(*) FROM api_sources WHERE is_active = true) as active_apis,
        (SELECT COUNT(*) FROM cache) as cache_entries
    `)
    return rows[0]
  }
}

let dbInstance: Database | null = null

export const getDatabase = (): Database => {
  if (!dbInstance) {
    dbInstance = new Database({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3307'),
      database: process.env.DB_NAME || 'mommyapp',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'hola123',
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