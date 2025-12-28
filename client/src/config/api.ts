// Central API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      ME: '/api/auth/me',
      LOGOUT: '/api/auth/logout',
    },
    TUTORS: '/api/tutors',
    UNIVERSITIES: '/api/universities',
    MESSAGES: '/api/messages',
    SESSIONS: '/api/sessions',
    REVIEWS: '/api/reviews',
  },
  
  // Helper to get full URL
  getUrl(endpoint: string): string {
    return `${this.BASE_URL}${endpoint}`;
  },
};

// Helper function for API calls
export async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = API_CONFIG.getUrl(endpoint);
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.text().catch(() => response.statusText);
    throw new Error(`API Error ${response.status}: ${error}`);
  }
  
  return response.json();
}
