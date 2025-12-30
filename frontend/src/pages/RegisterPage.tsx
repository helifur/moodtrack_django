import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './RegisterPage.css'

interface RegisterFormData {
    username: string
    email: string
    password: string
    password_repeat: string
    first_name: string
    last_name: string
}

interface RegisterErrors {
    [key: string]: string | string[]
}

const RegisterPage = () => {
    const navigate = useNavigate()
    const { register } = useAuth()
    const [formData, setFormData] = useState<RegisterFormData>({
        username: '',
        email: '',
        password: '',
        password_repeat: '',
        first_name: '',
        last_name: '',
    })
    const [errors, setErrors] = useState<RegisterErrors>({})
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
            await register(formData)
            navigate('/profile')
        } catch (error: any) {
            if (error && typeof error === 'object') {
                setErrors(error)
            } else {
                setErrors({
                    non_field_errors: ['Произошла ошибка. Пожалуйста, попробуйте снова.'],
                })
            }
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

    return (
        <div className="register-page">
            <div className="register-container">
                <div className="register-header">
                    <h1 className="register-title">Создать аккаунт</h1>
                    <p className="register-subtitle">
                        Зарегистрируйтесь, чтобы начать отслеживать своё настроение
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="register-form">
                    {errors.non_field_errors && (
                        <div className="error-message">
                            {getErrorMessage('non_field_errors')}
                        </div>
                    )}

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
                        <label htmlFor="username">Имя пользователя *</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            className={errors.username ? 'error' : ''}
                        />
                        {errors.username && (
                            <span className="field-error">
                                {getErrorMessage('username')}
                            </span>
                        )}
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
                        <label htmlFor="password">Пароль *</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className={errors.password ? 'error' : ''}
                        />
                        {errors.password && (
                            <span className="field-error">
                                {getErrorMessage('password')}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password_repeat">Подтвердите пароль *</label>
                        <input
                            type="password"
                            id="password_repeat"
                            name="password_repeat"
                            value={formData.password_repeat}
                            onChange={handleChange}
                            required
                            className={errors.password_repeat ? 'error' : ''}
                        />
                        {errors.password_repeat && (
                            <span className="field-error">
                                {getErrorMessage('password_repeat')}
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="register-button"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Создание аккаунта...' : 'Создать аккаунт'}
                    </button>
                </form>

                <div className="register-footer">
                    <p>
                        Уже есть аккаунт?{' '}
                        <Link to="/login" className="login-link">
                            Войти
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default RegisterPage
