import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navigation.css'

const Navigation = () => {
    const location = useLocation()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    const navItems = [
        { path: '/', label: 'Home' },
        { path: '/statistics', label: 'Statistics' },
        { path: '/profile', label: 'Profile' },
    ]

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen)
    }

    return (
        <nav className="navigation">
            <div className="navigation-container">
                <Link to="/" className="navigation-logo">
                    Mood Diary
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
            </div>
        </nav>
    )
}

export default Navigation
