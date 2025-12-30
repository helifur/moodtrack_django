import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './LoginPage.css'

interface LoginErrors {
    [key: string]: string | string[]
}

const LoginPage = () => {
    const navigate = useNavigate()
    const { login } = useAuth()
    const [formData, setFormData] = useState({
        username: '',
        password: '',
    })
    const [errors, setErrors] = useState<LoginErrors>({})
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
            await login(formData.username, formData.password)
            navigate('/')
        } catch (error: any) {
            if (error.message) {
                setErrors({
                    non_field_errors: [error.message],
                })
            } else {
                setErrors({
                    non_field_errors: ['Неверное имя пользователя или пароль'],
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
        <div className="login-page">
            <div className="login-container">
                <div className="login-header">
                    <h1 className="login-title">Добро пожаловать</h1>
                    <p className="login-subtitle">
                        Войдите, чтобы продолжить отслеживать своё настроение
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {errors.non_field_errors && (
                        <div className="error-message">
                            {getErrorMessage('non_field_errors')}
                        </div>
                    )}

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
                            autoComplete="username"
                        />
                        {errors.username && (
                            <span className="field-error">
                                {getErrorMessage('username')}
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
                            autoComplete="current-password"
                        />
                        {errors.password && (
                            <span className="field-error">
                                {getErrorMessage('password')}
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="login-button"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>

                <div className="login-footer">
                    <p>
                        Нет аккаунта?{' '}
                        <Link to="/register" className="register-link">
                            Зарегистрироваться
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default LoginPage
