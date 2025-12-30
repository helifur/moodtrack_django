import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Navigation.css'

const Navigation = () => {
    const location = useLocation()
    const { isAuthenticated, user } = useAuth()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    const navItems = [
        { path: '/', label: 'Главная' },
        { path: '/entries', label: 'Записи' },
        { path: '/statistics', label: 'Статистика' },
    ]

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen)
    }

    return (
        <nav className="navigation">
            <div className="navigation-container">
                    <Link to="/" className="navigation-logo">
                    Дневник настроения
                </Link>

                {/* Desktop Navigation */}
                <div className="navigation-desktop">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`navigation-link ${isActive ? 'active' : ''}`}
                            >
                                {item.label}
                            </Link>
                        )
                    })}
                    <Link
                        to="/profile"
                        className={`navigation-link ${location.pathname === '/profile' ? 'active' : ''}`}
                    >
                        {isAuthenticated && user ? user.username : 'Профиль'}
                    </Link>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="navigation-menu-button"
                    onClick={toggleMobileMenu}
                    aria-label="Toggle menu"
                >
                    <span className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </button>
            </div>

            {/* Mobile Navigation */}
            <div className={`navigation-mobile ${isMobileMenuOpen ? 'open' : ''}`}>
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`navigation-link-mobile ${isActive ? 'active' : ''}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {item.label}
                        </Link>
                    )
                })}
                <Link
                    to="/profile"
                    className={`navigation-link-mobile ${location.pathname === '/profile' ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                    {isAuthenticated && user ? user.username : 'Profile'}
                </Link>
            </div>
        </nav>
    )
}

export default Navigation
