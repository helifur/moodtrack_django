import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getMoodEntries, deleteMoodEntry } from '../utils/api'
import type { MoodEntry } from '../utils/api'
import Toast from '../components/Toast'
import './EntriesPage.css'

const MOOD_EMOJIS: Record<string, string> = {
    happy: '😊',
    calm: '😐',
    sad: '😔',
    angry: '😡',
    tired: '😴',
}

const MOOD_LABELS: Record<string, string> = {
    happy: 'Счастливый',
    calm: 'Спокойный',
    sad: 'Грустный',
    angry: 'Злой',
    tired: 'Усталый',
}

const EntriesPage = () => {
    const { isAuthenticated } = useAuth()
    const [entries, setEntries] = useState<MoodEntry[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)

    useEffect(() => {
        if (isAuthenticated) {
            loadEntries()
        }
    }, [isAuthenticated])

    const loadEntries = async () => {
        setIsLoading(true)
        try {
            const data = await getMoodEntries()
            // Ensure data is an array
            if (Array.isArray(data)) {
                setEntries(data)
            } else {
                setEntries([])
                setToast({ message: 'Получен неверный формат данных', type: 'error' })
            }
        } catch (error: any) {
            const errorMessage = error?.message || 'Не удалось загрузить записи о настроении'
            setToast({ message: errorMessage, type: 'error' })
            setEntries([])
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту запись?')) {
            return
        }

        try {
            await deleteMoodEntry(id)
            setEntries(entries.filter(entry => entry.id !== id))
            setToast({ message: 'Запись успешно удалена', type: 'success' })
        } catch (error: any) {
            const errorMessage = error?.message || 'Не удалось удалить запись'
            setToast({ message: errorMessage, type: 'error' })
        }
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        if (date.toDateString() === today.toDateString()) {
            return 'Сегодня'
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Вчера'
        } else {
            return date.toLocaleDateString('ru-RU', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        }
    }

    if (!isAuthenticated) {
        return (
            <div className="entries-page">
                <div className="entries-header">
                    <h1 className="entries-title">Мои записи настроения</h1>
                </div>
                <div className="auth-message">
                    <p>Пожалуйста, войдите, чтобы просмотреть записи о настроении.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="entries-page">
            <div className="entries-header">
                <h1 className="entries-title">Мои записи настроения</h1>
                <p className="entries-subtitle">
                    Просматривайте и управляйте историей вашего настроения
                </p>
            </div>

            {isLoading ? (
                <div className="entries-loading">
                    <p>Загрузка записей...</p>
                </div>
            ) : entries.length === 0 ? (
                <div className="entries-empty">
                    <div className="entries-empty-icon">📝</div>
                    <h2>Записей пока нет</h2>
                    <p>Начните отслеживать своё настроение, чтобы увидеть записи здесь.</p>
                </div>
            ) : (
                <div className="entries-list">
                    {entries.map((entry) => (
                        <div key={entry.id} className="entry-card">
                            <div className="entry-header">
                                <div className="entry-mood">
                                    <span className="entry-emoji">{MOOD_EMOJIS[entry.mood]}</span>
                                    <div className="entry-mood-info">
                                        <h3 className="entry-mood-label">{MOOD_LABELS[entry.mood]}</h3>
                                        <span className="entry-date">{formatDate(entry.date)}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(entry.id)}
                                    className="entry-delete-button"
                                    type="button"
                                    aria-label="Delete entry"
                                >
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M13.5 4.5L4.5 13.5M4.5 4.5L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>
                            </div>
                            <div className="entry-content">
                                <div className="entry-intensity">
                                    <span className="entry-intensity-label">Интенсивность:</span>
                                    <div className="entry-intensity-bar">
                                        <div
                                            className="entry-intensity-fill"
                                            style={{ width: `${(entry.intensity / 10) * 100}%` }}
                                        ></div>
                                    </div>
                                    <span className="entry-intensity-value">{entry.intensity}/10</span>
                                </div>
                                {entry.notes && (
                                    <div className="entry-notes">
                                        <p>{entry.notes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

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

export default EntriesPage
