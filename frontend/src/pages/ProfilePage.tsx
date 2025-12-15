import { useState } from 'react'
import './ProfilePage.css'

const ProfilePage = () => {
    const [darkMode, setDarkMode] = useState(false)
    const [notifications, setNotifications] = useState(true)

    // TODO: Replace with actual user data from backend/context
    const userData = {
        username: 'User',
        bio: 'Tracking my emotional journey one day at a time.',
        avatar: null, // Placeholder for avatar URL
    }

    const handleEditProfile = () => {
        // TODO: Implement edit profile modal/form
        // TODO: Add toast notification library (e.g., sonner, react-hot-toast)
        alert('Profile editing feature coming soon!')
    }

    const handleLogout = () => {
        // TODO: Implement logout logic with backend
        // TODO: Add toast notification library (e.g., sonner, react-hot-toast)
        alert('You have been successfully logged out.')
    }

    return (
        <div className="profile-page">
            <div className="profile-header">
                <h1 className="profile-title">Profile</h1>
                <p className="profile-subtitle">Manage your account and preferences</p>
            </div>

            <div className="profile-content">
                {/* User Info Card */}
                <section className="card">
                    <div className="profile-user-info">
                        <div className="profile-avatar">
                            {userData.avatar ? (
                                <img src={userData.avatar} alt={userData.username} />
                            ) : (
                                <span className="profile-avatar-fallback">
                                    {userData.username[0].toUpperCase()}
                                </span>
                            )}
                        </div>
                        <div className="profile-user-details">
                            <h2 className="profile-username">{userData.username}</h2>
                            <p className="profile-bio">{userData.bio}</p>
                        </div>
                        <button
                            onClick={handleEditProfile}
                            className="profile-edit-button"
                            type="button"
                        >
                            Edit Profile
                        </button>
                    </div>
                </section>

                {/* App Preferences */}
                <section className="card">
                    <h2 className="card-title">App Preferences</h2>
                    <div className="preferences-list">
                        {/* Dark Mode Toggle */}
                        <div className="preference-item">
                            <div className="preference-info">
                                <h3 className="preference-label">Dark Mode</h3>
                                <p className="preference-description">Switch to dark theme</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={darkMode}
                                    onChange={(e) => setDarkMode(e.target.checked)}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>

                        <div className="preference-divider"></div>

                        {/* Notifications Toggle */}
                        <div className="preference-item">
                            <div className="preference-info">
                                <h3 className="preference-label">Notifications</h3>
                                <p className="preference-description">
                                    Receive reminders to log your mood
                                </p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={notifications}
                                    onChange={(e) => setNotifications(e.target.checked)}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                    </div>
                </section>

                {/* Logout Button */}
                <section className="card">
                    <button
                        onClick={handleLogout}
                        className="logout-button"
                        type="button"
                    >
                        Logout
                    </button>
                </section>
            </div>
        </div>
    )
}

export default ProfilePage
