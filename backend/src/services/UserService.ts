import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { getDatabase } from '../database/Database'
import { config } from '../config/environment'

export interface User {
  id: string
  username: string
  email: string
  avatarUrl?: string
  preferences: UserPreferences
  createdAt: string
  updatedAt: string
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'auto'
  defaultRating: 'safe' | 'mature' | 'explicit'
  defaultSource: string
  resultsPerPage: number
  autoplayGifs: boolean
  showThumbnails: boolean
  enableNotifications: boolean
  language: string
  privacySettings: {
    profilePublic: boolean
    collectionsPublic: boolean
    analyticsOptOut: boolean
  }
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export class UserService {
  private db = getDatabase()

  async createUser(username: string, email: string, password: string): Promise<User> {
    const existingUser = await this.db.get(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    )

    if (existingUser) {
      throw new Error('Username or email already exists')
    }

    const userId = uuidv4()
    const passwordHash = await bcrypt.hash(password, 12)
    const defaultPreferences: UserPreferences = {
      theme: 'dark',
      defaultRating: 'safe',
      defaultSource: 'danbooru',
      resultsPerPage: 29,
      autoplayGifs: true,
      showThumbnails: true,
      enableNotifications: true,
      language: 'en',
      privacySettings: {
        profilePublic: false,
        collectionsPublic: false,
        analyticsOptOut: false
      }
    }

    await this.db.run(
      `INSERT INTO users (id, username, email, password_hash, preferences) 
       VALUES (?, ?, ?, ?, ?)`,
      [userId, username, email, passwordHash, JSON.stringify(defaultPreferences)]
    )


    return this.getUserById(userId)
  }

  async authenticateUser(usernameOrEmail: string, password: string): Promise<{ user: User; tokens: AuthTokens }> {
    const userRow = await this.db.get(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [usernameOrEmail, usernameOrEmail]
    )

    if (!userRow) {
      throw new Error('Invalid credentials')
    }

    const isValidPassword = await bcrypt.compare(password, (userRow as any).password_hash)
    if (!isValidPassword) {
      throw new Error('Invalid credentials')
    }

    const user = this.mapUserRow(userRow as any)
    const tokens = await this.generateTokens(user.id)


    return { user, tokens }
  }

  async getUserById(id: string): Promise<User> {
    const userRow = await this.db.get('SELECT * FROM users WHERE id = ?', [id])
    if (!userRow) {
      throw new Error('User not found')
    }
    return this.mapUserRow(userRow as any)
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const updateFields: string[] = []
    const updateValues: any[] = []

    if (updates.username) {
      updateFields.push('username = ?')
      updateValues.push(updates.username)
    }

    if (updates.email) {
      updateFields.push('email = ?')
      updateValues.push(updates.email)
    }

    if (updates.avatarUrl !== undefined) {
      updateFields.push('avatar_url = ?')
      updateValues.push(updates.avatarUrl)
    }

    if (updates.preferences) {
      updateFields.push('preferences = ?')
      updateValues.push(JSON.stringify(updates.preferences))
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP')
    updateValues.push(id)

    await this.db.run(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    )

    return this.getUserById(id)
  }

  async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    const userRow = await this.db.get('SELECT password_hash FROM users WHERE id = ?', [id])
    if (!userRow) {
      throw new Error('User not found')
    }

    const isValidPassword = await bcrypt.compare(currentPassword, (userRow as any).password_hash)
    if (!isValidPassword) {
      throw new Error('Invalid current password')
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12)
    await this.db.run(
      'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newPasswordHash, id]
    )

  }

  async deleteUser(id: string): Promise<void> {
    await this.db.transaction(async () => {
      await this.db.run('DELETE FROM user_sessions WHERE user_id = ?', [id])
      await this.db.run('DELETE FROM users WHERE id = ?', [id])
    })
  }

  private async generateTokens(userId: string): Promise<AuthTokens> {
    const accessToken = jwt.sign(
      { userId, type: 'access' } as any,
      config.security.jwt.secret as any,
      { expiresIn: config.security.jwt.expiresIn } as any
    )

    const refreshToken = jwt.sign(
      { userId, type: 'refresh' } as any,
      config.security.jwt.secret as any,
      { expiresIn: config.security.jwt.refreshExpiresIn } as any
    )

    const sessionId = uuidv4()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days

    await this.db.run(
      'INSERT INTO user_sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)',
      [sessionId, userId, refreshToken, expiresAt]
    )

    return {
      accessToken,
      refreshToken,
      expiresIn: 24 * 60 * 60 // 24 hours in seconds
    }
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    try {
      const payload = jwt.verify(refreshToken, config.security.jwt.secret) as any
      if (payload.type !== 'refresh') {
        throw new Error('Invalid token type')
      }

      const session = await this.db.get(
        'SELECT * FROM user_sessions WHERE token = ? AND expires_at > datetime("now")',
        [refreshToken]
      )

      if (!session) {
        throw new Error('Invalid refresh token')
      }

      await this.db.run('DELETE FROM user_sessions WHERE token = ?', [refreshToken])

      return this.generateTokens((session as any).user_id)
    } catch (error) {
      throw new Error('Invalid refresh token')
    }
  }

  async revokeTokens(userId: string): Promise<void> {
    await this.db.run('DELETE FROM user_sessions WHERE user_id = ?', [userId])
  }

  async getUserStats(userId: string): Promise<any> {
    const [collections, totalItems] = await Promise.all([
      this.db.get('SELECT COUNT(*) as count FROM collections WHERE user_id = ?', [userId]),
      this.db.get(
        'SELECT COUNT(*) as count FROM collection_items ci JOIN collections c ON ci.collection_id = c.id WHERE c.user_id = ?',
        [userId]
      )
    ])

    return {
      collections: (collections as any)?.count || 0,
      totalItems: (totalItems as any)?.count || 0,
      memberSince: await this.getUserCreatedAt(userId),
      achievements: await this.getUserAchievements(userId)
    }
  }

  private async getUserCreatedAt(userId: string): Promise<string> {
    const result = await this.db.get('SELECT created_at FROM users WHERE id = ?', [userId])
    return (result as any)?.created_at || new Date().toISOString()
  }

  private async getUserAchievements(userId: string): Promise<string[]> {
    const achievements: string[] = []

    const collectionsCount = await this.db.get(
      'SELECT COUNT(*) as count FROM collections WHERE user_id = ?',
      [userId]
    )
    const itemsCount = await this.db.get(
      'SELECT COUNT(*) as count FROM collection_items ci JOIN collections c ON ci.collection_id = c.id WHERE c.user_id = ?',
      [userId]
    )

    const collections = (collectionsCount as any)?.count || 0
    const items = (itemsCount as any)?.count || 0

    if (collections >= 1) achievements.push('First Collection')
    if (collections >= 5) achievements.push('Collection Master')
    if (collections >= 10) achievements.push('Gallery Curator')

    if (items >= 10) achievements.push('Art Collector')
    if (items >= 50) achievements.push('Art Enthusiast')
    if (items >= 100) achievements.push('Art Connoisseur')

    const accountAge = Date.now() - new Date((await this.getUserCreatedAt(userId))).getTime()
    const daysOld = accountAge / (1000 * 60 * 60 * 24)

    if (daysOld >= 30) achievements.push('Monthly Member')
    if (daysOld >= 365) achievements.push('Annual Veteran')

    return achievements
  }

  private mapUserRow(row: any): User {
    return {
      id: row.id,
      username: row.username,
      email: row.email,
      avatarUrl: row.avatar_url,
      preferences: JSON.parse(row.preferences || '{}'),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }
  }

  async searchUsers(query: string, limit: number = 20): Promise<User[]> {
    const users = await this.db.all(
      'SELECT * FROM users WHERE username LIKE ? OR email LIKE ? LIMIT ?',
      [`%${query}%`, `%${query}%`, limit]
    )

    return users.map(this.mapUserRow)
  }

  async validateToken(token: string): Promise<User | null> {
    try {
      const payload = jwt.verify(token, config.security.jwt.secret) as any
      if (payload.type !== 'access') {
        return null
      }
      return await this.getUserById(payload.userId)
    } catch {
      return null
    }
  }
}