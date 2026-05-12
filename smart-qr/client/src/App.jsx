import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SplashScreen from './components/UI/SplashScreen';
import SearchBar from './components/UI/SearchBar';
import { ThemeContext } from './context/ThemeContext';

import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

import StudentFlow from './pages/StudentFlow';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const { theme, toggleTheme } = useContext(ThemeContext);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  return (
    <Router>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      
      {!showSplash && (
        <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
          
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1>Smart Campus</h1>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={toggleTheme} style={{ padding: '0.5rem 1rem', background: 'var(--accent-color)', color: 'white', borderRadius: 'var(--radius-lg)' }}>
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>
          </header>

          <SearchBar />

          <main className="grid-container">
            <Routes>
              {/* Student Flow */}
              <Route path="/" element={<StudentFlow />} />
              <Route path="/department/:id" element={<StudentFlow />} />
              
              {/* Admin Flow */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
        </div>
      )}
    </Router>
  );
}

export default App;
