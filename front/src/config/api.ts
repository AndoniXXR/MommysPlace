// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      REFRESH: '/api/auth/refresh',
      LOGOUT: '/api/auth/logout'
    },
    COLLECTIONS: {
      BASE: '/api/collections',
      USER: (userId: string) => `/api/collections/user/${userId}`,
      ITEMS: (collectionId: string) => `/api/collections/${collectionId}/items`
    },
    BOOKMARKS: {
      BASE: '/api/bookmarks',
      USER: (userId: string) => `/api/bookmarks/${userId}`,
      ADD: '/api/bookmarks',
      REMOVE: (userId: string, postId: string, sourceApi: string) => `/api/bookmarks/${userId}/${postId}/${sourceApi}`,
      CHECK: (userId: string, postId: string, sourceApi: string) => `/api/bookmarks/${userId}/check/${postId}/${sourceApi}`
    },
    POSTS: '/api/posts',
    SOURCES: '/api/sources'
  }
}

// Helper function to get full API URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`
}

export default API_CONFIG