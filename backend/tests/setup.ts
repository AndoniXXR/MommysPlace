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
process.env.DB_TYPE = 'mysql'
process.env.DB_HOST = 'localhost'
process.env.DB_PORT = '3307'
process.env.DB_USER = 'root'
process.env.DB_PASSWORD = 'hola123'
process.env.DB_NAME = 'mommyapp'
