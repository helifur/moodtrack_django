import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getMoodEntries } from '../utils/api'
import type { MoodEntry } from '../utils/api'
import './StatisticsPage.css'

type DateRange = 'week' | 'month' | 'year'

const MOOD_COLORS: Record<string, string> = {
    happy: '#10b981',
    calm: '#6366f1',
    sad: '#3b82f6',
    angry: '#ef4444',
    tired: '#f59e0b',
}

const MOOD_LABELS: Record<string, string> = {
    happy: 'Счастливый',
    calm: 'Спокойный',
    sad: 'Грустный',
    angry: 'Злой',
    tired: 'Усталый',
}

const StatisticsPage = () => {
    const { isAuthenticated } = useAuth()
    const [dateRange, setDateRange] = useState<DateRange>('month')
    const [entries, setEntries] = useState<MoodEntry[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [activePointIndex, setActivePointIndex] = useState<number | null>(null)

    useEffect(() => {
        if (isAuthenticated) {
            loadEntries()
        }
    }, [isAuthenticated])

    // Close tooltip when clicking outside or when date range changes
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement
            if (activePointIndex !== null && !target.closest('.chart-point-group')) {
                setActivePointIndex(null)
            }
        }

        if (activePointIndex !== null) {
            // Small delay to avoid immediate closing
            const timeout = setTimeout(() => {
                document.addEventListener('click', handleClickOutside)
            }, 100)
            return () => {
                clearTimeout(timeout)
                document.removeEventListener('click', handleClickOutside)
            }
        }
    }, [activePointIndex])

    // Close tooltip when date range changes
    useEffect(() => {
        setActivePointIndex(null)
    }, [dateRange])

    const loadEntries = async () => {
        setIsLoading(true)
        try {
            const data = await getMoodEntries()
            if (Array.isArray(data)) {
                setEntries(data)
            } else {
                setEntries([])
            }
        } catch (error) {
            console.error('Failed to load entries:', error)
            setEntries([])
        } finally {
            setIsLoading(false)
        }
    }

    // Filter entries by date range
    const filteredEntries = useMemo(() => {
        if (!entries.length) return []

        const now = new Date()
        const cutoffDate = new Date()

        switch (dateRange) {
            case 'week':
                cutoffDate.setDate(now.getDate() - 7)
                break
            case 'month':
                cutoffDate.setMonth(now.getMonth() - 1)
                break
            case 'year':
                cutoffDate.setFullYear(now.getFullYear() - 1)
                break
        }

        return entries.filter(entry => {
            const entryDate = new Date(entry.date)
            return entryDate >= cutoffDate
        })
    }, [entries, dateRange])

    // Calculate emotion distribution
    const emotionDistribution = useMemo(() => {
        const distribution: Record<string, number> = {}
        filteredEntries.forEach(entry => {
            distribution[entry.mood] = (distribution[entry.mood] || 0) + 1
        })

        const total = filteredEntries.length
        return Object.entries(distribution).map(([mood, count]) => ({
            mood,
            count,
            percentage: total > 0 ? (count / total) * 100 : 0,
        })).sort((a, b) => b.count - a.count)
    }, [filteredEntries])

    // Prepare data for line chart (group by date)
    const chartData = useMemo(() => {
        const grouped: Record<string, { date: string; avgIntensity: number; count: number }> = {}

        filteredEntries.forEach(entry => {
            const date = entry.date
            if (!grouped[date]) {
                grouped[date] = { date, avgIntensity: 0, count: 0 }
            }
            grouped[date].avgIntensity += entry.intensity
            grouped[date].count += 1
        })

        return Object.values(grouped)
            .map(item => ({
                ...item,
                avgIntensity: item.avgIntensity / item.count,
            }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    }, [filteredEntries])

    // Calculate insights
    const insights = useMemo(() => {
        if (filteredEntries.length === 0) {
            return {
                mostCommon: null,
                avgIntensity: 0,
                totalEntries: 0,
            }
        }

        const moodCounts: Record<string, number> = {}
        let totalIntensity = 0

        filteredEntries.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1
            totalIntensity += entry.intensity
        })

        const mostCommon = Object.entries(moodCounts)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || null

        return {
            mostCommon,
            avgIntensity: totalIntensity / filteredEntries.length,
            totalEntries: filteredEntries.length,
        }
    }, [filteredEntries])

    return (
        <div className="statistics-page">
            <div className="statistics-header">
                <h1 className="statistics-title">Аналитика и статистика</h1>
                <p className="statistics-subtitle">
                    Отслеживайте свои эмоциональные паттерны и получайте информацию о вашем самочувствии
                </p>
            </div>

            <div className="statistics-content">
                {/* Date Range Selector */}
                <section className="card">
                    <div className="date-range-selector">
                        <label htmlFor="date-range" className="date-range-label">
                            Период
                        </label>
                        <select
                            id="date-range"
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value as DateRange)}
                            className="date-range-select"
                        >
                            <option value="week">Последняя неделя</option>
                            <option value="month">Последний месяц</option>
                            <option value="year">Последний год</option>
                        </select>
                    </div>
                </section>

                {/* Mood Over Time Chart */}
                <section className="card">
                    <h2 className="card-title">Настроение за все время</h2>
                    {isLoading ? (
                        <div className="chart-loading">Загрузка данных графика...</div>
                    ) : chartData.length === 0 ? (
                        <div className="chart-empty">
                            <span className="chart-empty-icon">📊</span>
                            <p>Нет данных за выбранный период</p>
                        </div>
                    ) : (
                        <div className="chart-container">
                            <div className="line-chart-wrapper">
                                <div className="chart-header-info">
                                    <div className="chart-stats">
                                        <div className="chart-stat-item">
                                            <span className="chart-stat-label">Среднее</span>
                                            <span className="chart-stat-value">
                                                {(chartData.reduce((sum, p) => sum + p.avgIntensity, 0) / chartData.length).toFixed(1)}
                                            </span>
                                        </div>
                                        <div className="chart-stat-item">
                                            <span className="chart-stat-label">Записей</span>
                                            <span className="chart-stat-value">{chartData.length}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="line-chart">
                                    <svg viewBox={`0 0 ${Math.max(500, chartData.length * 60 + 100)} 300`} className="chart-svg" style={{ height: '400px' }}>
                                        <defs>
                                            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                                                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.2" />
                                                <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                                            </linearGradient>
                                            <filter id="glow">
                                                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                                <feMerge>
                                                    <feMergeNode in="coloredBlur" />
                                                    <feMergeNode in="SourceGraphic" />
                                                </feMerge>
                                            </filter>
                                        </defs>
                                        {/* Background */}
                                        <rect x="60" y="20" width={Math.max(440, chartData.length * 60)} height="240" fill="var(--color-bg)" rx="8" />

                                        {/* Grid lines */}
                                        {[0, 25, 50, 75, 100].map((y, idx) => (
                                            <g key={y}>
                                                <line
                                                    x1="60"
                                                    y1={20 + y * 2.4}
                                                    x2={60 + Math.max(440, chartData.length * 60)}
                                                    y2={20 + y * 2.4}
                                                    stroke={idx === 2 ? "var(--color-primary)" : "var(--color-border)"}
                                                    strokeWidth={idx === 2 ? "1.5" : "0.5"}
                                                    strokeDasharray={idx === 2 ? "0" : "4,4"}
                                                    opacity={idx === 2 ? "0.5" : "0.3"}
                                                />
                                                <text
                                                    x="50"
                                                    y={25 + y * 2.4}
                                                    fill="var(--color-text-secondary)"
                                                    fontSize="12"
                                                    textAnchor="end"
                                                    fontWeight={idx === 2 ? "600" : "400"}
                                                >
                                                    {10 - y / 10}
                                                </text>
                                            </g>
                                        ))}

                                        {/* Y-axis label */}
                                        <text x="30" y="150" fill="var(--color-text-secondary)" fontSize="13" textAnchor="middle" transform="rotate(-90 30 150)" fontWeight="600">
                                            Intensity
                                        </text>

                                        {/* Area under line */}
                                        <path
                                            d={`M 60 ${260 - (chartData[0]?.avgIntensity || 0) * 24} ${chartData.map((point, i) => `L ${60 + i * 60} ${260 - point.avgIntensity * 24}`).join(' ')} L ${60 + (chartData.length - 1) * 60} 260 L 60 260 Z`}
                                            fill="url(#lineGradient)"
                                        />

                                        {/* Line */}
                                        <polyline
                                            points={chartData.map((point, i) => `${60 + i * 60},${260 - point.avgIntensity * 24}`).join(' ')}
                                            fill="none"
                                            stroke="url(#lineGradient)"
                                            strokeWidth="3.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            filter="url(#glow)"
                                        />

                                        {/* Points with tooltip data */}
                                        {chartData.map((point, i) => {
                                            const isActive = activePointIndex === i
                                            const pointX = 60 + i * 60
                                            const pointY = 260 - point.avgIntensity * 24
                                            const handlePointClick = (e: React.MouseEvent) => {
                                                e.stopPropagation()
                                                setActivePointIndex(isActive ? null : i)
                                            }
                                            return (
                                                <g key={i} className="chart-point-group" onClick={handlePointClick}>
                                                    {/* Invisible larger circle for easier hovering/tapping */}
                                                    <circle
                                                        cx={pointX}
                                                        cy={pointY}
                                                        r="12"
                                                        fill="transparent"
                                                        stroke="none"
                                                        style={{ pointerEvents: 'all', cursor: 'pointer' }}
                                                    />
                                                    {/* Visible outer circle */}
                                                    <circle
                                                        cx={pointX}
                                                        cy={pointY}
                                                        r={isActive ? 9 : 7}
                                                        fill={isActive ? "#8b5cf6" : "white"}
                                                        stroke="#6366f1"
                                                        strokeWidth={isActive ? 4.5 : 3.5}
                                                        className="chart-point"
                                                    />
                                                    {/* Inner circle */}
                                                    <circle
                                                        cx={pointX}
                                                        cy={pointY}
                                                        r={isActive ? 4.5 : 3.5}
                                                        fill={isActive ? "white" : "#6366f1"}
                                                        className="chart-point-inner"
                                                    />
                                                    {/* Tooltip for mobile/tap */}
                                                    {isActive && (
                                                        <g className="chart-tooltip-mobile" onClick={(e) => e.stopPropagation()}>
                                                            {/* Tooltip background */}
                                                            <rect
                                                                x={pointX - 70}
                                                                y={pointY - 55}
                                                                width="140"
                                                                height="50"
                                                                rx="10"
                                                                fill="rgba(0, 0, 0, 0.9)"
                                                                className="tooltip-bg"
                                                                filter="url(#glow)"
                                                            />
                                                            {/* Tooltip arrow */}
                                                            <polygon
                                                                points={`${pointX},${pointY - 5} ${pointX - 10},${pointY - 25} ${pointX + 10},${pointY - 25}`}
                                                                fill="rgba(0, 0, 0, 0.9)"
                                                            />
                                                            {/* Tooltip text */}
                                                            <text
                                                                x={pointX}
                                                                y={pointY - 38}
                                                                fill="white"
                                                                fontSize="12"
                                                                fontWeight="700"
                                                                textAnchor="middle"
                                                            >
                                                                {new Date(point.date).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })}
                                                            </text>
                                                            <text
                                                                x={pointX}
                                                                y={pointY - 22}
                                                                fill="rgba(255, 255, 255, 0.9)"
                                                                fontSize="11"
                                                                textAnchor="middle"
                                                            >
                                                                Интенсивность: {point.avgIntensity.toFixed(1)}/10 • {point.count} {point.count === 1 ? 'запись' : point.count < 5 ? 'записи' : 'записей'}
                                                            </text>
                                                        </g>
                                                    )}
                                                    <title>{`Дата: ${new Date(point.date).toLocaleDateString('ru-RU')}\nИнтенсивность: ${point.avgIntensity.toFixed(1)}/10\nЗаписей: ${point.count}`}</title>
                                                </g>
                                            )
                                        })}

                                        {/* X-axis */}
                                        <line
                                            x1="60"
                                            y1="260"
                                            x2={60 + Math.max(440, chartData.length * 60)}
                                            y2="260"
                                            stroke="var(--color-border)"
                                            strokeWidth="2.5"
                                        />

                                        {/* X-axis labels (dates) - directly in SVG for perfect alignment */}
                                        {chartData.map((point, i) => {
                                            if (i % Math.max(1, Math.ceil(chartData.length / 6)) === 0 || i === chartData.length - 1) {
                                                const date = new Date(point.date)
                                                const labelX = 60 + i * 60
                                                const labelY = 275
                                                return (
                                                    <text
                                                        key={`date-label-${i}`}
                                                        x={labelX}
                                                        y={labelY}
                                                        transform="translate(8, 10)"
                                                        fill="var(--color-text-secondary)"
                                                        fontSize="12"
                                                        fontWeight="500"
                                                        textAnchor="middle"
                                                        className="chart-date-label"
                                                    >
                                                        {date.toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })}
                                                    </text>
                                                )
                                            }
                                            return null
                                        })}
                                    </svg>
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* Emotion Distribution Chart */}
                <section className="card">
                    <h2 className="card-title">Распределение эмоций</h2>
                    {isLoading ? (
                        <div className="chart-loading">Загрузка данных графика...</div>
                    ) : emotionDistribution.length === 0 ? (
                        <div className="chart-empty">
                            <span className="chart-empty-icon">🥧</span>
                            <p>Нет данных за выбранный период</p>
                        </div>
                    ) : (
                        <div className="distribution-chart">
                            <div className="pie-chart-wrapper">
                                <div className="pie-chart-container">
                                    <svg viewBox="0 0 240 240" className="pie-chart">
                                        <defs>
                                            <filter id="pieGlow">
                                                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                                                <feMerge>
                                                    <feMergeNode in="coloredBlur" />
                                                    <feMergeNode in="SourceGraphic" />
                                                </feMerge>
                                            </filter>
                                        </defs>
                                        {(() => {
                                            let currentAngle = -90
                                            return emotionDistribution.map((item) => {
                                                const angle = (item.percentage / 100) * 360
                                                const startAngle = currentAngle
                                                const endAngle = currentAngle + angle

                                                const x1 = 120 + 90 * Math.cos((startAngle * Math.PI) / 180)
                                                const y1 = 120 + 90 * Math.sin((startAngle * Math.PI) / 180)
                                                const x2 = 120 + 90 * Math.cos((endAngle * Math.PI) / 180)
                                                const y2 = 120 + 90 * Math.sin((endAngle * Math.PI) / 180)

                                                const largeArc = angle > 180 ? 1 : 0

                                                const pathData = [
                                                    `M 120 120`,
                                                    `L ${x1} ${y1}`,
                                                    `A 90 90 0 ${largeArc} 1 ${x2} ${y2}`,
                                                    `Z`
                                                ].join(' ')

                                                // Calculate label position - place it in the middle of the segment
                                                const midAngle = (startAngle + endAngle) / 2
                                                // Use radius that's about 2/3 of the pie radius (90) to place text nicely inside
                                                const labelRadius = 67
                                                const labelX = 120 + labelRadius * Math.cos((midAngle * Math.PI) / 180)
                                                const labelY = 120 + labelRadius * Math.sin((midAngle * Math.PI) / 180)

                                                currentAngle += angle

                                                return (
                                                    <g key={item.mood}>
                                                        <path
                                                            d={pathData}
                                                            fill={MOOD_COLORS[item.mood] || '#ccc'}
                                                            className="pie-segment"
                                                            filter="url(#pieGlow)"
                                                            stroke="white"
                                                            strokeWidth="2"
                                                        />
                                                        {item.percentage > 5 && (
                                                            <text
                                                                x={labelX}
                                                                y={labelY}
                                                                fill="white"
                                                                fontSize="14"
                                                                fontWeight="700"
                                                                textAnchor="middle"
                                                                dominantBaseline="middle"
                                                            >
                                                                {item.percentage.toFixed(0)}%
                                                            </text>
                                                        )}
                                                    </g>
                                                )
                                            })
                                        })()}
                                        {/* Center circle for donut effect */}
                                        <circle cx="120" cy="120" r="50" fill="white" />
                                        <text x="120" y="115" fill="var(--color-text-primary)" fontSize="18" fontWeight="700" textAnchor="middle">
                                            Всего
                                        </text>
                                        <text x="120" y="135" fill="var(--color-text-secondary)" fontSize="24" fontWeight="800" textAnchor="middle">
                                            {filteredEntries.length}
                                        </text>
                                    </svg>
                                </div>
                            </div>
                            <div className="distribution-legend">
                                <h3 className="legend-title">Детализация</h3>
                                {emotionDistribution.map((item) => (
                                    <div key={item.mood} className="legend-item">
                                        <div className="legend-left">
                                            <div
                                                className="legend-color"
                                                style={{
                                                    backgroundColor: MOOD_COLORS[item.mood] || '#ccc',
                                                    boxShadow: `0 2px 8px ${MOOD_COLORS[item.mood]}40`
                                                }}
                                            ></div>
                                            <span className="legend-label">{MOOD_LABELS[item.mood] || item.mood}</span>
                                        </div>
                                        <div className="legend-right">
                                            <div className="legend-bar-container">
                                                <div
                                                    className="legend-bar"
                                                    style={{
                                                        width: `${item.percentage}%`,
                                                        backgroundColor: MOOD_COLORS[item.mood] || '#ccc'
                                                    }}
                                                ></div>
                                            </div>
                                            <span className="legend-value">
                                                {item.count} <span className="legend-percentage">({item.percentage.toFixed(1)}%)</span>
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* Psychotype / Emotional Pattern */}
                <section className="card">
                    <h2 className="card-title">Эмоциальное состояние</h2>
                    <div className="insight-box">
                        <h3 className="insight-title">Ваш эмоциональный профиль</h3>
                        {isLoading ? (
                            <p className="insight-text">Загрузка инсайтов...</p>
                        ) : insights.totalEntries === 0 ? (
                            <p className="insight-text">
                                Начните отслеживать своё настроение, чтобы увидеть персонализированные инсайты здесь.
                            </p>
                        ) : (
                            <>
                                <p className="insight-text">
                                    На основе ваших {insights.totalEntries} {insights.totalEntries === 1 ? 'записи' : insights.totalEntries < 5 ? 'записей' : 'записей'} о настроении
                                    {insights.mostCommon && (
                                        <>, ваше наиболее частое настроение — <strong>{MOOD_LABELS[insights.mostCommon]}</strong></>
                                    )}
                                    {insights.avgIntensity > 0 && (
                                        <> со средней интенсивностью <strong>{insights.avgIntensity.toFixed(1)}/10</strong></>
                                    )}.
                                </p>
                                {insights.mostCommon && (
                                    <p className="insight-text">
                                        {insights.mostCommon === 'happy' && 'Вы склонны испытывать положительные эмоции, что отлично для вашего самочувствия!'}
                                        {insights.mostCommon === 'calm' && 'Вы поддерживаете стабильный эмоциональный фон, демонстрируя хорошую эмоциональную регуляцию.'}
                                        {insights.mostCommon === 'sad' && 'Вы испытываете сложные эмоции. Рассмотрите возможность поговорить с кем-то или практиковать самопомощь.'}
                                        {insights.mostCommon === 'angry' && 'Вы испытываете фрустрацию. Попробуйте техники релаксации или физическую активность, чтобы помочь справиться со стрессом.'}
                                        {insights.mostCommon === 'tired' && 'Вы чувствуете усталость. Убедитесь, что вы достаточно отдыхаете и поддерживаете здоровый режим сна.'}
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </div>
        </div>
    )
}

export default StatisticsPage
