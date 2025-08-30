import { config } from '../src/config/environment'

beforeAll(() => {
  console.log('🧪 Test environment setup')
})

afterAll(() => {
  console.log('✅ Test cleanup completed')
})

beforeEach(() => {
  jest.clearAllMocks()
})

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test_jwt_secret'
process.env.DB_TYPE = 'sqlite'
process.env.DB_NAME = ':memory:'