import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    getAccessToken,
    setTokens,
    removeTokens,
    login as apiLogin,
    register as apiRegister,
    refreshAccessToken,
    getCurrentUser,
    updateProfile as apiUpdateProfile,
} from '../utils/api'

interface User {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
    bio?: string
    avatar_url?: string | null
}

interface AuthContextType {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    login: (username: string, password: string) => Promise<void>
    register: (data: RegisterData) => Promise<void>
    logout: () => void
    updateUser: (data: UpdateUserData) => Promise<void>
}

interface UpdateUserData {
    first_name?: string
    last_name?: string
    email?: string
    bio?: string
    avatar?: File | null
}

interface RegisterData {
    username: string
    email: string
    password: string
    password_repeat: string
    first_name?: string
    last_name?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

interface AuthProviderProps {
    children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const navigate = useNavigate()

    // Check if user is authenticated on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = getAccessToken()
            if (token) {
                try {
                    // Try to refresh token if needed
                    const refreshed = await refreshAccessToken()
                    if (refreshed) {
                        // Get user info
                        try {
                            const userData = await getCurrentUser()
                            setUser(userData)
                        } catch (error) {
                            // If we can't get user info, token might be invalid
                            removeTokens()
                            setUser(null)
                        }
                    } else {
                        removeTokens()
                        setUser(null)
                    }
                } catch (error) {
                    removeTokens()
                    setUser(null)
                }
            }
            setIsLoading(false)
        }

        checkAuth()
    }, [])

    const login = async (username: string, password: string) => {
        try {
            const response = await apiLogin(username, password)
            setTokens(response.access, response.refresh)
            // Get user info after login
            try {
                const userData = await getCurrentUser()
                setUser(userData)
            } catch (error) {
                // If we can't get user info, still consider logged in
                // User info will be fetched on next check
            }
            // Don't navigate - let the component handle it
        } catch (error) {
            throw error
        }
    }

    const register = async (data: RegisterData) => {
        try {
            await apiRegister(data)
            // After registration, automatically log in
            await login(data.username, data.password)
        } catch (error) {
            throw error
        }
    }

    const logout = () => {
        removeTokens()
        setUser(null)
        navigate('/')
    }

    const updateUser = async (data: UpdateUserData) => {
        try {
            const updatedUser = await apiUpdateProfile(data)
            setUser(updatedUser)
        } catch (error) {
            throw error
        }
    }

    const value: AuthContextType = {
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
