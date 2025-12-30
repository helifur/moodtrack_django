import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface ThemeContextType {
    isDarkMode: boolean
    toggleDarkMode: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider')
    }
    return context
}

interface ThemeProviderProps {
    children: ReactNode
}

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
    const [isDarkMode, setIsDarkMode] = useState(() => {
        // Load from localStorage or default to false
        const saved = localStorage.getItem('darkMode')
        const darkMode = saved ? JSON.parse(saved) : false
        
        // Apply immediately on load to avoid flash
        if (darkMode) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
        
        return darkMode
    })

    useEffect(() => {
        // Save to localStorage whenever it changes
        localStorage.setItem('darkMode', JSON.stringify(isDarkMode))
        
        // Apply dark mode class to document
        if (isDarkMode) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [isDarkMode])

    const toggleDarkMode = () => {
        setIsDarkMode(prev => !prev)
    }

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
            {children}
        </ThemeContext.Provider>
    )
}
