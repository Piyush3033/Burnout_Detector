const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

console.log('[v0] API initialized with URL:', API_URL);

class BurnoutAPI {
  static async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_URL}${endpoint}`;
    
    console.log('[v0] API Request:', { method: options.method || 'GET', endpoint, url });
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies for JWT
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      
      console.log('[v0] API Response received:', { status: response.status, statusText: response.statusText });

      // Try to parse JSON response
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('[v0] Failed to parse response as JSON:', parseError);
        // If response is not JSON, try to get text
        const text = await response.clone().text();
        throw new Error(`Invalid response format: ${response.statusText}. Response: ${text.substring(0, 200)}`);
      }

      if (!response.ok) {
        const errorMessage = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
        console.error('[v0] API Error Response:', { status: response.status, error: errorMessage, code: data.code });
        throw new Error(errorMessage);
      }

      return data;
    } catch (error: any) {
      // Distinguish between network errors and other errors
      if (error instanceof TypeError) {
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          const networkError = 'Cannot connect to server. Is the backend running on localhost:3001?';
          console.error('[v0] Network Error:', networkError);
          throw new Error(networkError);
        }
      }
      
      console.error('[v0] API Error:', error.message);
      throw error;
    }
  }

  // Test server connectivity
  static async testConnection() {
    try {
      console.log('[v0] Testing server connection...');
      const response = await fetch(`${API_URL}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const isHealthy = response.ok;
      console.log('[v0] Server connection:', isHealthy ? 'OK' : 'FAILED');
      return isHealthy;
    } catch (error) {
      console.error('[v0] Server connection test failed:', error);
      return false;
    }
  }

  // Authentication endpoints
  static async signup(email: string, password: string, fullName: string, department?: string) {
    console.log('[v0] Signup attempt:', { email, fullName });
    return this.request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName, department }),
    });
  }

  static async login(email: string, password: string) {
    console.log('[v0] Login attempt:', { email });
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  static async logout() {
    console.log('[v0] Logout');
    return this.request('/api/auth/logout', {
      method: 'POST',
    });
  }

  static async getCurrentUser() {
    return this.request('/api/auth/me', {
      method: 'GET',
    });
  }

  static async refreshToken() {
    return this.request('/api/auth/refresh', {
      method: 'POST',
    });
  }

  // Burnout score endpoints
  static async getBurnoutScore(userId: string) {
    return this.request(`/api/scores/${userId}`, {
      method: 'GET',
    });
  }

  static async getLatestScore(userId: string) {
    return this.request(`/api/scores/${userId}/latest`, {
      method: 'GET',
    });
  }

  static async getTrendAnalysis(userId: string, days: number = 30) {
    return this.request(`/api/analytics/${userId}/trends?days=${days}`, {
      method: 'GET',
    });
  }

  static async getAlerts(userId: string) {
    return this.request(`/api/alerts/${userId}`, {
      method: 'GET',
    });
  }
}

export default BurnoutAPI;
