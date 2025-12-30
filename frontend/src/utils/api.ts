// const API_BASE_URL = 'https://kjl0rx0t-8000.euw.devtunnels.ms/api/v1'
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
    const isFormData = options.body instanceof FormData

    const headers: Record<string, string> = {
        ...(options.headers as Record<string, string>),
    }

    // Only set Content-Type for non-FormData requests
    // FormData needs to set Content-Type automatically with boundary
    if (!isFormData && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json'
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
                const retryHeaders: Record<string, string> = {
                    ...headers,
                    'Authorization': `Bearer ${newToken}`
                }
                return fetch(`${API_BASE_URL}${endpoint}`, {
                    ...options,
                    headers: retryHeaders,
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
        const response = await apiRequest('/users/token/refresh/', {
            method: 'POST',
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
    avatar?: File | null
}): Promise<any> => {
    const formData = new FormData()

    // Add text fields
    if (data.first_name !== undefined) {
        formData.append('first_name', data.first_name)
    }
    if (data.last_name !== undefined) {
        formData.append('last_name', data.last_name)
    }
    if (data.email !== undefined) {
        formData.append('email', data.email)
    }
    if (data.bio !== undefined) {
        formData.append('bio', data.bio)
    }

    // Add file if provided
    if (data.avatar instanceof File) {
        formData.append('avatar', data.avatar)
    } else if (data.avatar === null) {
        // To delete avatar, send empty string
        formData.append('avatar', '')
    }

    const response = await apiRequest('/users/profile/me/', {
        method: 'PATCH',
        body: formData,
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
    const response = await apiRequest('/users/login/', {
        method: 'POST',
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
    const response = await apiRequest('/users/register/', {
        method: 'POST',
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }

    return response.json()
}

// Mood Entry API
export interface MoodEntry {
    id: number
    mood: 'happy' | 'calm' | 'sad' | 'angry' | 'tired'
    date: string
    intensity: number
    notes: string
}

export interface CreateMoodEntryData {
    mood: 'happy' | 'calm' | 'sad' | 'angry' | 'tired'
    intensity: number
    notes?: string
}

// Get all mood entries
export const getMoodEntries = async (): Promise<MoodEntry[]> => {
    const response = await apiRequest('/diary/entries/')
    if (!response.ok) {
        throw new Error('Failed to fetch mood entries')
    }
    const data = await response.json()
    // Handle paginated response from DRF
    if (data.results && Array.isArray(data.results)) {
        return data.results
    }
    // If not paginated, return data directly (should be an array)
    return Array.isArray(data) ? data : []
}

// Create mood entry
export const createMoodEntry = async (data: CreateMoodEntryData): Promise<MoodEntry> => {
    const response = await apiRequest('/diary/entries/', {
        method: 'POST',
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }

    return response.json()
}

// Update mood entry
export const updateMoodEntry = async (id: number, data: Partial<CreateMoodEntryData>): Promise<MoodEntry> => {
    const response = await apiRequest(`/diary/entries/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }

    return response.json()
}

// Delete mood entry
export const deleteMoodEntry = async (id: number): Promise<void> => {
    const response = await apiRequest(`/diary/entries/${id}/`, {
        method: 'DELETE',
    })

    if (!response.ok) {
        const error = await response.json()
        throw error
    }
}
