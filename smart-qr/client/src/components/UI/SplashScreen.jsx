import React, { useEffect, useState } from 'react';
import './SplashScreen.css'; // We will create this next for the animations

const SplashScreen = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [fadeout, setFadeout] = useState(false);

  useEffect(() => {
    // Show splash for 2 seconds, then trigger fade out
    const timer = setTimeout(() => {
      setFadeout(true);
      // Wait for fadeout animation (0.5s) to complete before unmounting
      setTimeout(() => {
        setIsVisible(false);
        if (onComplete) onComplete();
      }, 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div className={`splash-container ${fadeout ? 'fade-out' : ''}`}>
      <div className="logo-wrapper">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="splash-logo">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
          <path d="m12 6 3 3-3 3"/>
        </svg>
        <h1 className="splash-title">Smart Campus</h1>
        <p className="splash-subtitle">Learning System</p>
      </div>
    </div>
  );
};

export default SplashScreen;
