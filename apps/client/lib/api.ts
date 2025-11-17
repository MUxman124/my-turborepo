import authService from './authService';

// Simple API wrapper using our auth service
class ApiClient {
  async get(endpoint: string, config?: RequestInit) {
    try {
      console.log(`[API] GET ${endpoint}`);
      const response = await authService.makeRequest(endpoint, {
        method: 'GET',
        ...config,
      });
      
      console.log(`[API] GET ${endpoint} - Status: ${response.status}`);
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(`GET ${endpoint} failed:`, response.status, data.message);
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API GET Error (${endpoint}):`, error);
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }

  async post(endpoint: string, body: any, config?: RequestInit) {
    try {
      const isFormData = body instanceof FormData;
      
      const response = await authService.makeRequest(endpoint, {
        method: 'POST',
        body: isFormData ? body : JSON.stringify(body),
        ...config,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(`POST ${endpoint} failed:`, response.status, data.message);
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API POST Error (${endpoint}):`, error);
      throw error;
    }
  }

  async put(endpoint: string, body: any, config?: RequestInit) {
    try {
      const isFormData = body instanceof FormData;
      
      const response = await authService.makeRequest(endpoint, {
        method: 'PUT',
        body: isFormData ? body : JSON.stringify(body),
        ...config,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(`PUT ${endpoint} failed:`, response.status, data.message);
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API PUT Error (${endpoint}):`, error);
      throw error;
    }
  }

  async patch(endpoint: string, body: any, config?: RequestInit) {
    try {
      const response = await authService.makeRequest(endpoint, {
        method: 'PATCH',
        body: JSON.stringify(body),
        ...config,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(`PATCH ${endpoint} failed:`, response.status, data.message);
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API PATCH Error (${endpoint}):`, error);
      throw error;
    }
  }

  async delete(endpoint: string, config?: RequestInit) {
    try {
      const response = await authService.makeRequest(endpoint, {
        method: 'DELETE',
        ...config,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        console.error(`DELETE ${endpoint} failed:`, response.status, data.message);
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API DELETE Error (${endpoint}):`, error);
      throw error;
    }
  }
}

const api = new ApiClient();
export default api;