import { useState } from 'react'
import './StatisticsPage.css'

type DateRange = 'week' | 'month' | 'year'

const StatisticsPage = () => {
    const [dateRange, setDateRange] = useState<DateRange>('month')

    return (
        <div className="statistics-page">
            <div className="statistics-header">
                <h1 className="statistics-title">Insights & Analytics</h1>
                <p className="statistics-subtitle">
                    Track your emotional patterns and gain insights into your wellbeing
                </p>
            </div>

            <div className="statistics-content">
                {/* Date Range Selector */}
                <section className="card">
                    <div className="date-range-selector">
                        <label htmlFor="date-range" className="date-range-label">
                            Date Range
                        </label>
                        <select
                            id="date-range"
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value as DateRange)}
                            className="date-range-select"
                        >
                            <option value="week">Last Week</option>
                            <option value="month">Last Month</option>
                            <option value="year">Last Year</option>
                        </select>
                    </div>
                </section>

                {/* Mood Over Time Chart */}
                <section className="card">
                    <h2 className="card-title">Mood Over Time</h2>
                    <div className="chart-placeholder">
                        <div className="chart-placeholder-content">
                            <span className="chart-placeholder-icon">📈</span>
                            <p className="chart-placeholder-text">Chart Placeholder</p>
                            <p className="chart-placeholder-hint">
                                TODO: Integrate line/bar chart library (e.g., Recharts, Chart.js)
                            </p>
                            <p className="chart-placeholder-description">
                                This will display mood trends over the selected date range
                            </p>
                        </div>
                    </div>
                </section>

                {/* Emotion Distribution Chart */}
                <section className="card">
                    <h2 className="card-title">Emotion Distribution</h2>
                    <div className="chart-placeholder">
                        <div className="chart-placeholder-content">
                            <span className="chart-placeholder-icon">🥧</span>
                            <p className="chart-placeholder-text">Chart Placeholder</p>
                            <p className="chart-placeholder-hint">
                                TODO: Integrate pie/donut chart library
                            </p>
                            <p className="chart-placeholder-description">
                                This will show the percentage breakdown of different moods
                            </p>
                        </div>
                    </div>
                </section>

                {/* Psychotype / Emotional Pattern */}
                <section className="card">
                    <h2 className="card-title">Psychotype / Emotional Pattern</h2>
                    <div className="insight-box">
                        <h3 className="insight-title">Your Emotional Profile</h3>
                        <p className="insight-text">
                            Based on your mood entries, you tend to experience a balanced
                            emotional state with occasional fluctuations. Your most common mood
                            is neutral, suggesting a stable baseline. You show healthy emotional
                            awareness by regularly tracking your feelings.
                        </p>
                        <p className="insight-hint">
                            TODO: Implement backend analysis to generate personalized insights
                            based on user's mood history
                        </p>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default StatisticsPage
