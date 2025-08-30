import request from 'supertest'
import app from '../../src/app'

describe('Gallery API', () => {
  describe('GET /api/gallery/sources', () => {
    it('should return available gallery sources', async () => {
      const response = await request(app)
        .get('/api/gallery/sources')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.data.length).toBeGreaterThan(0)
      expect(response.body.meta).toHaveProperty('total_sources')
    })
  })

  describe('GET /api/gallery/:source/feed', () => {
    it('should return feed from valid source', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/feed')
        .query({ limit: 5, tags: 'pokemon' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.pagination).toBeDefined()
      expect(response.body.meta.source).toBe('danbooru')
    })

    it('should reject invalid source', async () => {
      const response = await request(app)
        .get('/api/gallery/invalid-source/feed')
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toContain('not recognized')
    })

    it('should validate limit parameter', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/feed')
        .query({ limit: 200 })
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.meta.validationErrors).toBeDefined()
    })
  })

  describe('GET /api/gallery/:source/spotlight/:id', () => {
    it('should return specific content item', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/spotlight/12345')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('id')
      expect(response.body.meta.spotlight).toBe(true)
    })

    it('should handle non-existent content', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/spotlight/999999999')
        .expect(404)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toContain('vanished')
    })
  })

  describe('GET /api/gallery/:source/discover', () => {
    it('should return discovery content', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/discover')
        .query({ type: 'trending', limit: 10 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.discovery_type).toBe('trending')
    })
  })

  describe('GET /api/gallery/:source/random-picks', () => {
    it('should return random content', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/random-picks')
        .query({ count: 5 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.random_seed).toBeDefined()
    })
  })

  describe('GET /api/gallery/:source/stats', () => {
    it('should return source statistics', async () => {
      const response = await request(app)
        .get('/api/gallery/danbooru/stats')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('id', 'danbooru')
      expect(response.body.data).toHaveProperty('stats')
      expect(response.body.data).toHaveProperty('reliability')
    })
  })
})