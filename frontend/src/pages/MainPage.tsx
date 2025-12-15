import { useState } from 'react'
import './MainPage.css'

// Mood options with emojis
const MOODS = [
    { id: 'happy', emoji: '😊', label: 'Happy' },
    { id: 'neutral', emoji: '😐', label: 'Neutral' },
    { id: 'sad', emoji: '😔', label: 'Sad' },
    { id: 'angry', emoji: '😡', label: 'Angry' },
    { id: 'tired', emoji: '😴', label: 'Tired' },
] as const

type MoodId = (typeof MOODS)[number]['id']

const MainPage = () => {
    const [selectedMood, setSelectedMood] = useState<MoodId | null>(null)
    const [intensity, setIntensity] = useState(5)
    const [notes, setNotes] = useState('')

    const handleSaveMood = () => {
        if (!selectedMood) return

        // TODO: Integrate with backend API to save mood entry
        // TODO: Add toast notification library (e.g., sonner, react-hot-toast)
        alert('Mood saved! Your mood has been recorded successfully.')

        // Reset form after save
        setSelectedMood(null)
        setIntensity(5)
        setNotes('')
    }

    return (
        <div className="main-page">
            <div className="main-page-header">
                <h1 className="main-page-title">How are you feeling today?</h1>
                <p className="main-page-subtitle">
                    Take a moment to reflect on your emotional state
                </p>
            </div>

            <div className="main-page-content">
                {/* Mood Selection */}
                <section className="card">
                    <h2 className="card-title">Select your mood</h2>
                    <div className="mood-grid">
                        {MOODS.map((mood) => {
                            const isSelected = selectedMood === mood.id
                            return (
                                <button
                                    key={mood.id}
                                    onClick={() => setSelectedMood(mood.id)}
                                    className={`mood-button ${isSelected ? 'selected' : ''}`}
                                    type="button"
                                >
                                    <span className="mood-emoji">{mood.emoji}</span>
                                    <span className="mood-label">{mood.label}</span>
                                </button>
                            )
                        })}
                    </div>
                </section>

                {/* Intensity Slider */}
                {selectedMood && (
                    <section className="card">
                        <div className="intensity-header">
                            <h2 className="card-title">Mood Intensity</h2>
                            <span className="intensity-value">{intensity}</span>
                        </div>
                        <div className="slider-container">
                            <input
                                type="range"
                                min="1"
                                max="10"
                                value={intensity}
                                onChange={(e) => setIntensity(Number(e.target.value))}
                                className="slider"
                            />
                            <div className="slider-labels">
                                <span>Low</span>
                                <span>High</span>
                            </div>
                        </div>
                    </section>
                )}

                {/* Notes Input */}
                {selectedMood && (
                    <section className="card">
                        <h2 className="card-title">Notes about today (optional)</h2>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="What's on your mind? What made you feel this way?"
                            rows={4}
                            className="notes-textarea"
                        />
                    </section>
                )}

                {/* Save Button */}
                {selectedMood && (
                    <button
                        onClick={handleSaveMood}
                        className="save-button"
                        type="button"
                    >
                        Save Mood
                    </button>
                )}
            </div>
        </div>
    )
}

export default MainPage
