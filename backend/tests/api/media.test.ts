import request from 'supertest'
import app from '../../src/app'

describe('Media API', () => {
  describe('GET /api/media/:id/showcase', () => {
    it('should return media showcase', async () => {
      const response = await request(app)
        .get('/api/media/12345/showcase')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('id', 12345)
      expect(response.body.meta.showcase_mode).toBe(true)
    })

    it('should validate media ID', async () => {
      const response = await request(app)
        .get('/api/media/invalid/showcase')
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('GET /api/media/:id/variants', () => {
    it('should return media variants', async () => {
      const response = await request(app)
        .get('/api/media/12345/variants')
        .query({ quality: 'optimal' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toBeInstanceOf(Array)
      expect(response.body.meta.media_id).toBe(12345)
    })

    it('should filter by format', async () => {
      const response = await request(app)
        .get('/api/media/12345/variants')
        .query({ format: 'webp', quality: 'preview' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.every((variant: any) => variant.format === 'webp')).toBe(true)
    })

    it('should validate format parameter', async () => {
      const response = await request(app)
        .get('/api/media/12345/variants')
        .query({ format: 'invalid' })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('GET /api/media/:id/download', () => {
    it('should prepare download info', async () => {
      const response = await request(app)
        .get('/api/media/12345/download')
        .query({ quality: 'original' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('downloadUrl')
      expect(response.body.data).toHaveProperty('downloadToken')
      expect(response.body.data).toHaveProperty('expiresAt')
    })

    it('should track downloads when requested', async () => {
      const response = await request(app)
        .get('/api/media/12345/download')
        .query({ quality: 'optimal', track_download: true })
        .expect(200)

      expect(response.body.success).toBe(true)
    })
  })

  describe('GET /api/media/:id/analytics', () => {
    it('should return media analytics', async () => {
      const response = await request(app)
        .get('/api/media/12345/analytics')
        .query({ timeframe: 'week', metrics: 'detailed' })
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('metrics')
      expect(response.body.data).toHaveProperty('trends')
    })

    it('should validate timeframe parameter', async () => {
      const response = await request(app)
        .get('/api/media/12345/analytics')
        .query({ timeframe: 'invalid' })
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('POST /api/media/:id/report', () => {
    it('should accept content reports', async () => {
      const report = {
        reason: 'inappropriate_content',
        description: 'Test report',
        anonymous: true
      }

      const response = await request(app)
        .post('/api/media/12345/report')
        .send(report)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data.report_id).toBeDefined()
    })

    it('should validate report reason', async () => {
      const report = {
        reason: 'invalid_reason',
        description: 'Test report'
      }

      const response = await request(app)
        .post('/api/media/12345/report')
        .send(report)
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })

  describe('POST /api/media/:id/collection', () => {
    it('should add media to collection', async () => {
      const data = {
        collection_id: 'col_123',
        user_id: 'user_123',
        tags: ['favorite', 'artwork']
      }

      const response = await request(app)
        .post('/api/media/12345/collection')
        .send(data)
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('success', true)
    })

    it('should validate required fields', async () => {
      const data = {
        collection_id: 'col_123'
      }

      const response = await request(app)
        .post('/api/media/12345/collection')
        .send(data)
        .expect(400)

      expect(response.body.success).toBe(false)
    })
  })
})