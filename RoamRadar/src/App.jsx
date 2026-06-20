import React, { useState } from 'react';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [selectedOption, setSelectedOption] = useState(null); // null | 'A' | 'B'
  const [toastMessage, setToastMessage] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    
    if (!email || !email.includes('@')) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    // Simulate API authorization response latency
    setTimeout(() => {
      setIsLoading(false);
      setIsLoggedIn(true);
    }, 1200);
  };

  const handleDemoAccess = () => {
    setEmail('rohan@algo-rhythm.lk');
    setPassword('ceylon2026');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsLoggedIn(true);
    }, 800);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setEmail('');
    setPassword('');
    setSelectedOption(null);
  };

  const handleSelectOption = (option) => {
    setSelectedOption(option);
    const text = option === 'A' 
      ? 'Itinerary updated: Indoor Cooking Class is now active!' 
      : 'Itinerary updated: Private Waterfall Tour is now active!';
    
    setToastMessage(text);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  };

  const handlePlayAudio = () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance("Ivum pihum pan-thi-yata yan-na kee-yada");
      utterance.rate = 0.85;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 2500);
    }
  };

  // Render Login Screen if not authenticated
  if (!isLoggedIn) {
    return (
      <div className="login-viewport">
        <div className="liquid-bg">
          <div className="liquid-blob blob-1"></div>
          <div className="liquid-blob blob-2"></div>
          <div className="liquid-blob blob-3"></div>
        </div>
        <div className="login-card">
          <div className="login-logo-row">
            <span className="material-icons login-icon">explore</span>
          </div>
          <h2>RoamRadar</h2>
          <p className="login-subtitle">Your Serene AI Travel Companion</p>
          
          <form className="login-form" onSubmit={handleLoginSubmit}>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input 
                id="email"
                type="email" 
                placeholder="e.g. rohan@algo-rhythm.lk" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input 
                id="password"
                type="password" 
                placeholder="Enter password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>

            {loginError && <div className="error-message">{loginError}</div>}

            <button type="submit" className="login-btn" disabled={isLoading}>
              {isLoading ? 'Connecting to Agent Network...' : 'Sign In'}
            </button>
          </form>

          <div className="divider-row">
            <span>OR</span>
          </div>

          <button 
            type="button" 
            className="demo-btn" 
            onClick={handleDemoAccess}
            disabled={isLoading}
          >
            Access with Demo Profile
          </button>

          <footer className="login-footer">
            Team Algo-Rhythm • PathFinder Ceylon
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header (TopAppBar) */}
      <header className="top-app-bar">
        <div className="top-bar-title">
          <span className="material-icons">explore</span>
          <span>RoamRadar</span>
        </div>
        <div className="agent-active-pill">
          <span className="material-icons" style={{ fontSize: '8px', color: '#00897b' }}>fiber_manual_record</span>
          AGENT ACTIVE
        </div>
        <div 
          className="user-avatar" 
          title="Click to Sign Out" 
          onClick={handleLogout}
          style={{ cursor: 'pointer' }}
        >
          RF
        </div>
      </header>

      {/* App Main Content Area */}
      <main className="app-main">
        
        {/* Left / Upper Column Group */}
        <div className="alert-group-left">
          
          {/* Alert Section (Monitoring Agent) */}
          <div className="card-section alert-card">
            <div className="alert-header">
              <span className="alert-label">⚠️ ALERT DETECTED</span>
              <div className="weather-icon-badge">
                <span className="material-icons">thunderstorm</span>
              </div>
            </div>
            <h3>Heavy Downpour in Ella</h3>
            <p>Severe weather causing 45+ min delays on the Main Line rail and treacherous trail conditions.</p>
          </div>

          {/* Impact Section */}
          <div className="card-section impact-card">
            <div className="card-title-row">
              <span className="material-icons" style={{ color: '#ef4444' }}>block</span>
              <h2>Impact</h2>
            </div>
            <div className="activity-horizontal-card">
              <div className="activity-icon-box">
                <span className="material-icons">landscape</span>
              </div>
              <div className="activity-meta">
                <h4>Little Adam's Peak Hike</h4>
                <span>Day 3 • Ella, Sri Lanka</span>
              </div>
            </div>
            <div className="status-warning-row">
              <span className="material-icons" style={{ fontSize: '16px' }}>cancel</span>
              <span>Compromised: Trail Safety Warning</span>
            </div>
          </div>

          {/* Local Communicator (Language Agent Card) */}
          <div className="card-section language-card">
            <div className="card-title-row">
              <span className="material-icons">g_translate</span>
              <h2>Local Communicator - Driver Assistant</h2>
            </div>
            <div className="language-bubble">
              <div className="lang-row">
                <span className="lang-label">English</span>
                <span className="lang-text">"How much to go to the cooking class?"</span>
              </div>
              <div className="lang-row">
                <span className="lang-label">Sinhala Script</span>
                <span className="lang-text sinhala">ඉවුම් පිහුම් පන්තියට යන්න කීයද?</span>
              </div>
              <div className="lang-row">
                <span className="lang-label">Pronunciation</span>
                <span className="lang-text pronunciation">"Ivum pihum pan-thi-yata yan-na kee-yada?"</span>
              </div>
            </div>
            <button 
              className={`play-audio-btn ${isPlayingAudio ? 'playing' : ''}`}
              onClick={handlePlayAudio}
            >
              <span className="material-icons">
                {isPlayingAudio ? 'volume_up' : 'volume_mute'}
              </span>
              {isPlayingAudio ? 'Playing Pronunciation...' : 'Play Audio'}
            </button>
          </div>

        </div>

        {/* Right / Lower Column Group */}
        <div className="alternatives-group-right">
          
          {/* Alternative Paths Section (Replanning Agent) */}
          <div className="card-section">
            <div className="card-title-row">
              <span className="material-icons" style={{ color: '#005f56' }}>alt_route</span>
              <h2>Alternative Paths</h2>
            </div>
            
            <div className="options-grid">
              
              {/* Option A Card */}
              <div 
                className={`option-card ${selectedOption === 'A' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('A')}
              >
                <div className="option-image-container">
                  <img src="/cooking_class.png" alt="Indoor Cooking Class" className="option-image" />
                  <span className="option-badge">The Fast Track</span>
                  <span className="option-meta-badge">ETA 10:30 AM</span>
                </div>
                <div className="option-body">
                  <h3>Indoor Cooking Class</h3>
                  <p>5-min Tuk-Tuk transit. Stay warm inside a local kitchen learning to cook authentic rice and curry dishes.</p>
                  {selectedOption === 'A' && (
                    <div className="selection-tick">
                      <span className="material-icons">check_circle</span> Selected Alternative
                    </div>
                  )}
                </div>
              </div>

              {/* Option B Card */}
              <div 
                className={`option-card ${selectedOption === 'B' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('B')}
              >
                <div className="option-image-container">
                  <img src="/waterfall.png" alt="Private Waterfall Tour" className="option-image" />
                  <span className="option-badge">The Scenic Detour</span>
                  <span className="option-meta-badge">2.5 Hours</span>
                </div>
                <div className="option-body">
                  <h3>Private Waterfall Tour</h3>
                  <p>View Ravana Falls safely from the protection of a covered tourist vehicle. Includes local snacks and tea.</p>
                  {selectedOption === 'B' && (
                    <div className="selection-tick">
                      <span className="material-icons">check_circle</span> Selected Alternative
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>

      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <span className="material-icons">done</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Navigation (BottomNavBar) */}
      <nav className="bottom-nav-bar">
        <div className="nav-item active">
          <span className="material-icons">event_note</span>
          <span>Itinerary</span>
        </div>
        <div className="nav-item">
          <span className="material-icons">map</span>
          <span>Map</span>
        </div>
        <div className="nav-item">
          <span className="material-icons">translate</span>
          <span>Assistant</span>
        </div>
        <div className="nav-item">
          <span className="material-icons">person</span>
          <span>Profile</span>
        </div>
      </nav>
    </div>
  );
}

export default App;
