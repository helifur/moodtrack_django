import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import Toast from '../components/Toast'
import './ProfilePage.css'
import './LoginPage.css'

interface ProfileFormData {
    first_name: string
    last_name: string
    email: string
    bio: string
    avatar?: File | null
}

interface ProfileErrors {
    [key: string]: string | string[]
}

const ProfilePage = () => {
    const { user, logout, updateUser } = useAuth()
    const { isDarkMode, toggleDarkMode } = useTheme()
    const [isEditing, setIsEditing] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [errors, setErrors] = useState<ProfileErrors>({})
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarRemoved, setAvatarRemoved] = useState(false)
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
    const [formData, setFormData] = useState<ProfileFormData>({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        email: user?.email || '',
        bio: user?.bio || '',
    })

    const userData = user

    // Sync form data with user data when user changes
    useEffect(() => {
        if (user && !isEditing) {
            setFormData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                bio: user.bio || '',
            })
            setAvatarPreview(null)
            setAvatarFile(null)
            setAvatarRemoved(false)
        }
    }, [user, isEditing])

    const handleEditProfile = () => {
        setIsEditing(true)
        setFormData({
            first_name: user?.first_name || '',
            last_name: user?.last_name || '',
            email: user?.email || '',
            bio: user?.bio || '',
        })
        setAvatarPreview(null)
        setAvatarFile(null)
        setAvatarRemoved(false)
        setErrors({})
    }

    const handleCancel = () => {
        setIsEditing(false)
        setErrors({})
        setFormData({
            first_name: user?.first_name || '',
            last_name: user?.last_name || '',
            email: user?.email || '',
            bio: user?.bio || '',
        })
        setAvatarPreview(null)
        setAvatarFile(null)
        setAvatarRemoved(false)
    }

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setAvatarFile(file)
            setAvatarRemoved(false) // Reset removed flag when new file is selected
            // Create preview
            const reader = new FileReader()
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string)
            }
            reader.readAsDataURL(file)
            // Clear any previous errors
            setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors.avatar
                return newErrors
            })
        }
    }

    const handleRemoveAvatar = () => {
        setAvatarFile(null)
        setAvatarPreview(null)
        setAvatarRemoved(true) // Mark avatar as removed
        setFormData((prev) => ({
            ...prev,
            avatar: null
        }))
        // Clear file input
        const fileInput = document.getElementById('avatar') as HTMLInputElement
        if (fileInput) {
            fileInput.value = ''
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors[name]
                return newErrors
            })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setErrors({})

        try {
            await updateUser({
                ...formData,
                avatar: avatarRemoved ? null : avatarFile,
            })
            setIsEditing(false)
            setAvatarPreview(null)
            setAvatarFile(null)
            setAvatarRemoved(false)
            setToast({ message: 'Профиль успешно обновлён!', type: 'success' })
        } catch (error: any) {
            if (error && typeof error === 'object') {
                setErrors(error)
                setToast({ message: 'Не удалось обновить профиль. Проверьте ошибки.', type: 'error' })
            } else {
                setErrors({
                    non_field_errors: ['Произошла ошибка. Пожалуйста, попробуйте снова.'],
                })
                setToast({ message: 'Произошла ошибка. Пожалуйста, попробуйте снова.', type: 'error' })
            }
        } finally {
            setIsLoading(false)
        }
    }

    const getErrorMessage = (field: string): string => {
        const error = errors[field]
        if (Array.isArray(error)) {
            return error[0]
        }
        return error || ''
    }

    const handleLogout = () => {
        logout()
    }

    return (
        <div className="profile-page">
            <div className="profile-header">
                <h1 className="profile-title">Профиль</h1>
                <p className="profile-subtitle">Управление аккаунтом и настройками</p>
            </div>

            <div className="profile-content">
                {/* User Info Card */}
                <section className="card">
                    {!isEditing ? (
                        <div className="profile-user-info">
                            <div className="profile-avatar">
                                {userData?.avatar_url ? (
                                    <img
                                        src={userData.avatar_url}
                                        alt={userData.first_name + userData.last_name || 'User'}
                                    />
                                ) : (
                                    <span className="profile-avatar-fallback">
                                        {userData?.first_name?.[0]?.toUpperCase() || 'U'}
                                        {userData?.last_name?.[0]?.toUpperCase() || 'U'}
                                    </span>
                                )}
                            </div>
                            <div className="profile-user-details">
                                <h2 className="profile-name-surname">
                                    {userData?.first_name || 'User'} {userData?.last_name || 'User'}
                                </h2>
                                <p className="profile-bio">
                                    {userData?.bio || "Биография не указана"}
                                </p>
                                {userData?.email && (
                                    <p className="profile-email">{userData.email}</p>
                                )}
                            </div>
                            <button
                                onClick={handleEditProfile}
                                className="profile-edit-button"
                                type="button"
                            >
                                Редактировать профиль
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="profile-edit-form">
                            {errors.non_field_errors && (
                                <div className="error-message">
                                    {getErrorMessage('non_field_errors')}
                                </div>
                            )}

                            {/* Avatar Upload */}
                            <div className="form-group avatar-upload-group">
                                <label htmlFor="avatar" className="avatar-upload-label">Фото профиля</label>
                                <div className="avatar-upload-container">
                                    <div className="avatar-preview-section">
                                        <div className="avatar-preview-wrapper">
                                            {avatarPreview ? (
                                                <img src={avatarPreview} alt="Avatar preview" className="avatar-preview" />
                                            ) : avatarRemoved ? (
                                                <div className="avatar-preview-placeholder">
                                                    {userData?.first_name?.[0]?.toUpperCase() || 'U'}
                                                    {userData?.last_name?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                            ) : userData?.avatar_url ? (
                                                <img
                                                    src={userData.avatar_url}
                                                    alt="Current avatar"
                                                    className="avatar-preview"
                                                />
                                            ) : (
                                                <div className="avatar-preview-placeholder">
                                                    {userData?.first_name?.[0]?.toUpperCase() || 'U'}
                                                    {userData?.last_name?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="avatar-upload-controls">
                                        <div className="avatar-upload-buttons">
                                            <label htmlFor="avatar" className="avatar-upload-button">
                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M8 11L8 5M5 8L8 5L11 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    <path d="M3 13L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                                </svg>
                                                Выбрать файл
                                            </label>
                                            <input
                                                type="file"
                                                id="avatar"
                                                name="avatar"
                                                accept="image/*"
                                                onChange={handleAvatarChange}
                                                className="avatar-input"
                                            />
                                            {(avatarPreview || (userData?.avatar_url && !avatarRemoved)) && (
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveAvatar}
                                                    className="avatar-remove-button"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                    Удалить
                                                </button>
                                            )}
                                        </div>
                                        <p className="avatar-upload-hint">
                                            JPG, PNG или GIF. Максимальный размер 5МБ
                                        </p>
                                    </div>
                                </div>
                                {errors.avatar && (
                                    <span className="field-error">
                                        {getErrorMessage('avatar')}
                                    </span>
                                )}
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="first_name">Имя</label>
                                    <input
                                        type="text"
                                        id="first_name"
                                        name="first_name"
                                        value={formData.first_name}
                                        onChange={handleChange}
                                        className={errors.first_name ? 'error' : ''}
                                    />
                                    {errors.first_name && (
                                        <span className="field-error">
                                            {getErrorMessage('first_name')}
                                        </span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="last_name">Фамилия</label>
                                    <input
                                        type="text"
                                        id="last_name"
                                        name="last_name"
                                        value={formData.last_name}
                                        onChange={handleChange}
                                        className={errors.last_name ? 'error' : ''}
                                    />
                                    {errors.last_name && (
                                        <span className="field-error">
                                            {getErrorMessage('last_name')}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Электронная почта *</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className={errors.email ? 'error' : ''}
                                />
                                {errors.email && (
                                    <span className="field-error">
                                        {getErrorMessage('email')}
                                    </span>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="bio">Биография</label>
                                <textarea
                                    id="bio"
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    rows={4}
                                    className={`notes-textarea ${errors.bio ? 'error' : ''}`}
                                    placeholder="Расскажите о себе..."
                                />
                                {errors.bio && (
                                    <span className="field-error">
                                        {getErrorMessage('bio')}
                                    </span>
                                )}
                            </div>

                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="profile-cancel-button"
                                    disabled={isLoading}
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="profile-save-button"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
                                </button>
                            </div>
                        </form>
                    )}
                </section>

                {/* App Preferences */}
                <section className="card">
                    <h2 className="card-title">Настройки приложения</h2>
                    <div className="preferences-list">
                        {/* Dark Mode Toggle */}
                        <div className="preference-item">
                            <div className="preference-info">
                                <h3 className="preference-label">Тёмный режим</h3>
                                <p className="preference-description">Переключить на тёмную тему</p>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={isDarkMode}
                                    onChange={toggleDarkMode}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>

                        <div className="preference-divider"></div>

                    </div>
                </section>

                {/* Logout Button */}
                <section className="card">
                    <button
                        onClick={handleLogout}
                        className="logout-button"
                        type="button"
                    >
                        Выйти
                    </button>
                </section>
            </div>

            {/* Toast Notification */}
            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    )
}

export default ProfilePage
