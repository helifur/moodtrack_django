const API_BASE_URL = 'http://localhost:8000/api/v1'

export interface LoginResponse {
    access: string
    refresh: string
}

export interface RegisterResponse {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
}

// Token management
export const getAccessToken = (): string | null => {
    return localStorage.getItem('access_token')
}

export const getRefreshToken = (): string | null => {
    return localStorage.getItem('refresh_token')
}

export const setTokens = (access: string, refresh: string): void => {
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
}

export const removeTokens = (): void => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
}

// API request helper
export const apiRequest = async (
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> => {
    const token = getAccessToken()
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    })

    // If token expired, try to refresh
    if (response.status === 401 && token) {
        const refreshed = await refreshAccessToken()
        if (refreshed) {
            // Retry the original request with new token
            const newToken = getAccessToken()
            if (newToken) {
                headers['Authorization'] = `Bearer ${newToken}`
                return fetch(`${API_BASE_URL}${endpoint}`, {
                    ...options,
                    headers,
                })
            }
        }
    }

    return response
}

// Refresh access token
export const refreshAccessToken = async (): Promise<boolean> => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
        return false
    }

    try {
        const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh: refreshToken }),
        })

        if (response.ok) {
            const data = await response.json()
            setTokens(data.access, refreshToken)
            return true
        } else {
            removeTokens()
            return false
        }
    } catch (error) {
        removeTokens()
        return false
    }
}

// Get current user
export const getCurrentUser = async (): Promise<any> => {
    const response = await apiRequest('/users/profile/me/')
    if (!response.ok) {
        throw new Error('Failed to get user info')
    }
    return response.json()
}

// Update user profile
export const updateProfile = async (data: {
    first_name?: string
    last_name?: string
    email?: string
    bio?: string
    avatar?: string | null
}): Promise<any> => {
    const response = await apiRequest('/users/profile/me/', {
        method: 'PATCH',
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }

    return response.json()
}

// Auth API calls
export const login = async (
    username: string,
    password: string
): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/users/login/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Login failed')
    }

    return response.json()
}

export const register = async (data: {
    username: string
    email: string
    password: string
    password_repeat: string
    first_name?: string
    last_name?: string
}): Promise<RegisterResponse> => {
    const response = await fetch(`${API_BASE_URL}/users/register/`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }

    return response.json()
}
