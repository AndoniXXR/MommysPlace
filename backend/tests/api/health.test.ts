import request from 'supertest'
import app from '../../src/app'

describe('Health API', () => {
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('status', 'healthy')
      expect(response.body.data).toHaveProperty('uptime')
      expect(response.body.data).toHaveProperty('services')
      expect(response.body.meta.healthCheck).toBe(true)
    })

    it('should include service statuses', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200)

      expect(response.body.data.services).toHaveProperty('database')
      expect(response.body.data.services).toHaveProperty('cache')
      expect(response.body.data.services).toHaveProperty('externalApis')
    })
  })

  describe('GET /api/health/status', () => {
    it('should return system status', async () => {
      const response = await request(app)
        .get('/api/health/status')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('api', 'operational')
      expect(response.body.data).toHaveProperty('gallery', 'operational')
      expect(response.body.data).toHaveProperty('discovery', 'operational')
      expect(response.body.data).toHaveProperty('media', 'operational')
    })
  })

  describe('GET /api/health/metrics', () => {
    it('should return system metrics', async () => {
      const response = await request(app)
        .get('/api/health/metrics')
        .expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty('requests')
      expect(response.body.data).toHaveProperty('gallery')
      expect(response.body.data).toHaveProperty('discovery')
      expect(response.body.data).toHaveProperty('media')
      expect(response.body.data).toHaveProperty('system')
    })

    it('should include performance metrics', async () => {
      const response = await request(app)
        .get('/api/health/metrics')
        .expect(200)

      expect(response.body.data.requests).toHaveProperty('total')
      expect(response.body.data.requests).toHaveProperty('averageResponseTime')
      expect(response.body.data.system).toHaveProperty('uptime')
      expect(response.body.data.system).toHaveProperty('memoryUsage')
    })
  })
})

describe('API Root', () => {
  describe('GET /api', () => {
    it('should return API welcome message', async () => {
      const response = await request(app)
        .get('/api')
        .expect(200)

      expect(response.body).toHaveProperty('message')
      expect(response.body).toHaveProperty('endpoints')
      expect(response.body.endpoints).toHaveProperty('gallery')
      expect(response.body.endpoints).toHaveProperty('discovery')
      expect(response.body.endpoints).toHaveProperty('media')
    })
  })

  describe('GET /nonexistent', () => {
    it('should return 404 with creative message', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toContain('nowhere')
      expect(response.body.meta.availableEndpoints).toBeDefined()
    })
  })
})