import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import Layout from './components/Layout'
import MainPage from './pages/MainPage'
import RegisterPage from './pages/RegisterPage'
import StatisticsPage from './pages/StatisticsPage'
import ProfilePage from './pages/ProfilePage'
import EntriesPage from './pages/EntriesPage'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Layout>
          <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/statistics"
              element={
                <ProtectedRoute>
                  <StatisticsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/entries"
              element={
                <ProtectedRoute>
                  <EntriesPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Layout>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  )
}

export default App
