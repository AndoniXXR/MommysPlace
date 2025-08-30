import request from 'supertest'
import app from '../../src/app'

describe('Discovery API', () => {
  describe('GET /api/discovery/tags/search', () => {
    it('should search tags successfully', async () => {
      const response = await request(app)
        .get('/api/discovery/tags/search')
        .query({ q: 'pokemon', limit: 10 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.query).toBe('pokemon')
    })

    it('should validate search query', async () => {
      const response = await request(app)
        .get('/api/discovery/tags/search')
        .query({ q: '' })
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.meta.validationErrors).toBeDefined()
    })

    it('should handle invalid characters', async () => {
      const response = await request(app)
        .get('/api/discovery/tags/search')
        .query({ q: 'test@#$%' })
        .expect(400)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toContain('Validation failed')
    })
  })

  describe('GET /api/discovery/suggestions/:source', () => {
    it('should return suggestions for source', async () => {
      const response = await request(app)
        .get('/api/discovery/suggestions/danbooru')
        .query({ type: 'trending', limit: 15 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.suggestion_type).toBe('trending')
    })

    it('should handle different suggestion types', async () => {
      const types = ['trending', 'personalized', 'random']
      
      for (const type of types) {
        const response = await request(app)
          .get('/api/discovery/suggestions/danbooru')
          .query({ type, limit: 5 })
          .expect(200)

        expect(response.body.meta.suggestion_type).toBe(type)
      }
    })
  })

  describe('GET /api/discovery/explore/categories', () => {
    it('should return content categories', async () => {
      const response = await request(app)
        .get('/api/discovery/explore/categories')
        .query({ depth: 'medium' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.exploration_depth).toBe('medium')
    })
  })

  describe('GET /api/discovery/semantic/similar', () => {
    it('should find similar tags', async () => {
      const response = await request(app)
        .get('/api/discovery/semantic/similar')
        .query({ tag: 'pokemon', threshold: 0.7, limit: 10 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.origin_tag).toBe('pokemon')
    })

    it('should validate threshold parameter', async () => {
      const response = await request(app)
        .get('/api/discovery/semantic/similar')
        .query({ tag: 'pokemon', threshold: 1.5 })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('GET /api/discovery/trends/analytics', () => {
    it('should return trending analytics', async () => {
      const response = await request(app)
        .get('/api/discovery/trends/analytics')
        .query({ timeframe: 'week', metric: 'popularity' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.metric_analyzed).toBe('popularity')
    })
  })

  describe('POST /api/discovery/feedback', () => {
    it('should accept feedback submission', async () => {
      const feedback = {
        query: 'pokemon',
        results: ['pokemon', 'pikachu'],
        rating: 5,
        comment: 'Great results!'
      }

      const response = await request(app)
        .post('/api/discovery/feedback')
        .send(feedback)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.feedback_id).toBeDefined()
    })
  })

  describe('GET /api/discovery/autocomplete/:source', () => {
    it('should provide autocomplete suggestions', async () => {
      const response = await request(app)
        .get('/api/discovery/autocomplete/danbooru')
        .query({ prefix: 'pok', limit: 10 })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.prefix_length).toBe(3)
    })

    it('should validate prefix length', async () => {
      const response = await request(app)
        .get('/api/discovery/autocomplete/danbooru')
        .query({ prefix: 'a'.repeat(50) })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })
})