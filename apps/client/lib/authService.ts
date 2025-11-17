// Simple Auth Service for Frontend

export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'admin' | 'project_manager' | 'developer' | 'tester';
    jobTitle: string;
    department?: string;
    phone: string;
    address: string;
    bio?: string;
    profilePicture?: string;
    isActive: boolean;
}

class AuthService {
    private baseURL: string;
    private accessToken: string | null = null;
    private refreshToken: string | null = null;

    constructor() {
        this.baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

        // Load tokens from localStorage on init
        if (typeof window !== 'undefined') {
            this.accessToken = localStorage.getItem('accessToken');
            this.refreshToken = localStorage.getItem('refreshToken');
        }
    }

    /**
     * Make API request with automatic token refresh
     */
    async makeRequest(endpoint: string, options: RequestInit = {}) {
        const url = `${this.baseURL}${endpoint}`;

        // Reload tokens from localStorage in case they were updated
        if (typeof window !== 'undefined') {
            this.accessToken = localStorage.getItem('accessToken');
            this.refreshToken = localStorage.getItem('refreshToken');
            console.log('[AuthService] Token status:', {
                hasAccessToken: !!this.accessToken,
                hasRefreshToken: !!this.refreshToken,
                endpoint
            });
        }

        // Check if body is FormData - if so, don't set Content-Type (browser will set it with boundary)
        const isFormData = options.body instanceof FormData;

        const config: RequestInit = {
            ...options,
            headers: {
                // Only set Content-Type for non-FormData requests
                ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
                ...options.headers,
            },
        };

        // Remove Content-Type if it was set to multipart/form-data (browser must set it)
        if (isFormData && config.headers) {
            const headers = config.headers as Record<string, string>;
            if (headers['Content-Type']?.includes('multipart/form-data')) {
                delete headers['Content-Type'];
            }
        }

        // Add access token if available
        if (this.accessToken) {
            config.headers = {
                ...config.headers,
                Authorization: `Bearer ${this.accessToken}`,
            };
        } else {
            console.warn('[AuthService] No access token available for request:', endpoint);
        }

        let response = await fetch(url, config);

        // If token expired, try to refresh
        if (response.status === 401 && this.refreshToken) {
            console.log('[AuthService] Token expired (401), attempting refresh...');
            const refreshed = await this.tryRefreshToken();

            if (refreshed) {
                console.log('[AuthService] Token refreshed successfully, retrying request...');
                // Retry with new token
                config.headers = {
                    ...config.headers,
                    Authorization: `Bearer ${this.accessToken}`,
                };
                response = await fetch(url, config);
            } else {
                // Refresh failed, logout
                console.error('[AuthService] Token refresh failed, logging out...');
                this.logout();
                throw new Error('Session expired. Please log in again.');
            }
        }

        return response;
    }

    /**
     * Try to refresh access token
     */
    private async tryRefreshToken(): Promise<boolean> {
        try {
            console.log('[AuthService] Attempting token refresh...');
            const response = await fetch(`${this.baseURL}/users/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: this.refreshToken }),
            });

            console.log('[AuthService] Refresh response status:', response.status);

            if (response.ok) {
                const data = await response.json();
                console.log('[AuthService] Token refresh successful');
                this.setTokens(data.accessToken, data.refreshToken);
                return true;
            } else {
                const errorData = await response.json().catch(() => ({}));
                console.error('[AuthService] Token refresh failed:', response.status, errorData);
            }
        } catch (error) {
            console.error('[AuthService] Token refresh error:', error);
        }

        return false;
    }

    /**
     * Set tokens in memory and localStorage
     */
    private setTokens(accessToken: string, refreshToken: string) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
    }

    /**
     * Clear tokens
     */
    private clearTokens() {
        this.accessToken = null;
        this.refreshToken = null;

        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
    }

    /**
     * Login user
     */
    async login(email: string, password: string) {
        const response = await fetch(`${this.baseURL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        // Store tokens and user
        this.setTokens(data.accessToken, data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));

        console.log('Login successful:', { 
            email: data.user.email, 
            role: data.user.role,
            hasToken: !!data.accessToken 
        });

        return data;
    }

    /**
     * Register user
     */
    async register(userData: any) {
        const response = await fetch(`${this.baseURL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        // Store tokens and user if registration returns them
        if (data.accessToken && data.refreshToken) {
            this.setTokens(data.accessToken, data.refreshToken);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            if (this.refreshToken) {
                await fetch(`${this.baseURL}/auth/logout`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refreshToken: this.refreshToken }),
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        }

        this.clearTokens();

        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    }

    /**
     * Get current user from localStorage
     */
    getCurrentUser(): User | null {
        if (typeof window === 'undefined') return null;

        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        return !!this.accessToken && !!this.getCurrentUser();
    }

    /**
     * Get access token
     */
    getAccessToken(): string | null {
        return this.accessToken;
    }

    /**
     * Check token validity and user role
     */
    checkAuth(): { isAuthenticated: boolean; user: User | null; hasToken: boolean } {
        const hasToken = !!this.accessToken;
        const user = this.getCurrentUser();
        const isAuthenticated = hasToken && !!user;

        if (typeof window !== 'undefined') {
            console.log('Auth Status:', {
                hasToken,
                hasUser: !!user,
                userRole: user?.role,
                isAuthenticated
            });
        }

        return { isAuthenticated, user, hasToken };
    }

    /**
     * Force reload tokens from localStorage
     */
    reloadTokens(): void {
        if (typeof window !== 'undefined') {
            this.accessToken = localStorage.getItem('accessToken');
            this.refreshToken = localStorage.getItem('refreshToken');
        }
    }
}

export const authService = new AuthService();
export default authService;