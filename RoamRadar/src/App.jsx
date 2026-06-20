import React, { useState } from 'react';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('itinerary'); // 'itinerary' | 'map' | 'assistant' | 'profile'
  const [selectedOption, setSelectedOption] = useState(null); // null | 'A' | 'B'
  const [toastMessage, setToastMessage] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPhrase, setAudioPhrase] = useState("Ivum pihum pan-thi-yata yan-na kee-yada");

  const [assistantCategory, setAssistantCategory] = useState('all');
  const [customTranslationText, setCustomTranslationText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [translatedSinhala, setTranslatedSinhala] = useState('');
  const [translatedPronunciation, setTranslatedPronunciation] = useState('');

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
    setActiveTab('itinerary');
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

  const handlePlayAudio = (phraseText) => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    
    const textToSpeak = phraseText || audioPhrase;
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.85;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 2000);
    }
  };

  const handleCustomTranslate = (e) => {
    e.preventDefault();
    if (!customTranslationText.trim()) return;
    
    // Quick mock translation dictionary for travel queries
    const textLower = customTranslationText.toLowerCase();
    if (textLower.includes('train') || textLower.includes('rail')) {
      setTranslatedText("When is the next train?");
      setTranslatedSinhala("ඊළඟ කෝච්චිය කීයටද?");
      setTranslatedPronunciation("Ee-laga kooch-chiya kee-yatada?");
    } else if (textLower.includes('water') || textLower.includes('drink')) {
      setTranslatedText("I need some water.");
      setTranslatedSinhala("මට වතුර ටිකක් ඕනේ.");
      setTranslatedPronunciation("Mata wathura tikak oone.");
    } else if (textLower.includes('hotel') || textLower.includes('room')) {
      setTranslatedText("Where is the hotel?");
      setTranslatedSinhala("හෝටලය කොහේද තියෙන්නේ?");
      setTranslatedPronunciation("Hootale koheda thiyenne?");
    } else if (textLower.includes('thank')) {
      setTranslatedText("Thank you very much.");
      setTranslatedSinhala("බොහොම ස්තූතියි.");
      setTranslatedPronunciation("Bohoma sthoothi.");
    } else {
      setTranslatedText(customTranslationText);
      setTranslatedSinhala("කරුණාකර මට උදව් කරන්න.");
      setTranslatedPronunciation("Karuna-kara mata udawu karanna.");
    }
  };

  // Quick translation presets
  const presets = [
    { id: 1, category: 'transit', english: "How much to Ella station?", sinhala: "ඇල්ල ස්ටේෂන් එකට කීයද?", pronunciation: "Ella station ekata keeyada?", display: "Ella Transit query" },
    { id: 2, category: 'dining', english: "Is this spicy?", sinhala: "මේක සැරද?", pronunciation: "Meeka sarada?", display: "Check spice levels" },
    { id: 3, category: 'emergency', english: "Please help me.", sinhala: "කරුණාකර මට උදව් කරන්න.", pronunciation: "Karunakarala mata udaw karanna.", display: "Request Assistance" },
  ];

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

        {/* Desktop Header Navigation */}
        <nav className="top-bar-nav">
          <button 
            className={`top-nav-item ${activeTab === 'itinerary' ? 'active' : ''}`}
            onClick={() => setActiveTab('itinerary')}
          >
            <span className="material-icons">event_note</span>
            <span>Itinerary</span>
          </button>
          <button 
            className={`top-nav-item ${activeTab === 'map' ? 'active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            <span className="material-icons">map</span>
            <span>Live Map</span>
          </button>
          <button 
            className={`top-nav-item ${activeTab === 'assistant' ? 'active' : ''}`}
            onClick={() => setActiveTab('assistant')}
          >
            <span className="material-icons">translate</span>
            <span>Assistant</span>
          </button>
          <button 
            className={`top-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <span className="material-icons">person</span>
            <span>Profile</span>
          </button>
        </nav>

        <div className="header-right-group">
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
        </div>
      </header>

      {/* App Main Content Area */}
      <main className="app-main">
        
        {/* Render Tab Contents */}
        {activeTab === 'itinerary' && (
          <>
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

              {/* Quick Language Snippet */}
              <div className="card-section language-card compact-lang-widget">
                <div className="card-title-row">
                  <span className="material-icons">g_translate</span>
                  <h2>Transit Assistant</h2>
                </div>
                <p style={{ fontSize: '12px', opacity: 0.9, margin: '0 0 10px 0' }}>Need transport to the alternative? Use this preset:</p>
                <div className="language-bubble">
                  <span className="lang-label">Sinhala Pronunciation</span>
                  <span className="lang-text pronunciation" style={{ color: '#fff', fontSize: '14px' }}>
                    "Ivum pihum pan-thi-yata yan-na kee-yada?"
                  </span>
                </div>
                <button 
                  className={`play-audio-btn ${isPlayingAudio ? 'playing' : ''}`}
                  onClick={() => handlePlayAudio("Ivum pihum pan-thi-yata yan-na kee-yada")}
                >
                  <span className="material-icons">{isPlayingAudio ? 'volume_up' : 'volume_mute'}</span>
                  Play Audio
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
          </>
        )}

        {activeTab === 'map' && (
          <div className="tab-map-content full-width-layout">
            <div className="card-section map-visualizer-card">
              <div className="card-title-row">
                <span className="material-icons" style={{ color: '#00897b' }}>navigation</span>
                <h2>Ella Live Travel Map</h2>
              </div>
              <div className="map-view-box">
                {/* SVG Mock Map of Ella, Sri Lanka with tracks and routes */}
                <svg viewBox="0 0 400 300" className="sri-lanka-map-svg">
                  <rect width="400" height="300" rx="12" fill="#e8f4f0" />
                  
                  {/* Hills/Forest accents */}
                  <path d="M 50,220 Q 80,180 120,210 T 190,190 T 260,220" fill="none" stroke="#d0e8e0" strokeWidth="6" />
                  <path d="M 220,130 Q 250,90 290,120 T 360,100" fill="none" stroke="#d0e8e0" strokeWidth="6" />
                  
                  {/* Scenic Railway Main Line (Blocked sector) */}
                  <path d="M 20,250 Q 150,200 200,120 T 320,40" fill="none" stroke="#94a3b8" strokeWidth="4" strokeDasharray="6,4" />
                  
                  {/* Blocked sector red overlay */}
                  <path d="M 120,180 Q 150,150 200,120" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="3,3" />
                  <circle cx="160" cy="150" r="10" fill="#ef4444" opacity="0.3" className="pulse-circle" />
                  <circle cx="160" cy="150" r="4" fill="#ef4444" />
                  
                  {/* Alternative paths lines */}
                  {/* Option A path: Green line to Cooking Class */}
                  <path 
                    d="M 160,150 Q 120,110 90,120" 
                    fill="none" 
                    stroke={selectedOption === 'A' ? '#00897b' : '#94a3b8'} 
                    strokeWidth={selectedOption === 'A' ? '4' : '2'} 
                    strokeDasharray={selectedOption === 'A' ? 'none' : '4,4'}
                  />
                  {/* Option B path: Green/teal line to Waterfall */}
                  <path 
                    d="M 160,150 Q 220,180 270,160" 
                    fill="none" 
                    stroke={selectedOption === 'B' ? '#00897b' : '#94a3b8'} 
                    strokeWidth={selectedOption === 'B' ? '4' : '2'} 
                    strokeDasharray={selectedOption === 'B' ? 'none' : '4,4'}
                  />
                  
                  {/* Location Points */}
                  {/* Ella Town Start Point */}
                  <circle cx="160" cy="150" r="5" fill="#0f172a" />
                  <text x="170" y="154" fontSize="10" fontWeight="bold" fill="#0f172a">Ella Town (You)</text>
                  
                  {/* Weather Disruption Marker */}
                  <text x="175" y="115" fontSize="8" fontWeight="bold" fill="#b91c1c">⚠️ Rail Blocked</text>

                  {/* Option A point: Cooking Class */}
                  <circle cx="90" cy="120" r="6" fill={selectedOption === 'A' ? '#00897b' : '#64748b'} />
                  <text x="40" y="105" fontSize="9" fontWeight="bold" fill="#334155">Option A: Cooking Class</text>

                  {/* Option B point: Waterfall */}
                  <circle cx="270" cy="160" r="6" fill={selectedOption === 'B' ? '#00897b' : '#64748b'} />
                  <text x="260" y="185" fontSize="9" fontWeight="bold" fill="#334155">Option B: Ravana Falls</text>
                </svg>
              </div>
              <div className="map-legend">
                <div className="legend-item"><span className="dot blocked"></span> Rail Disruption Area</div>
                <div className="legend-item"><span className="dot selected"></span> Active Route</div>
                <div className="legend-item"><span className="dot unselected"></span> Suggested Alternatives</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assistant' && (
          <div className="tab-assistant-content full-width-layout">
            <div className="card-section assistant-hub-card">
              <div className="card-title-row">
                <span className="material-icons" style={{ color: '#00897b' }}>translate</span>
                <h2>Language Agent Assistant</h2>
              </div>
              
              {/* Category filters */}
              <div className="category-chips">
                <button 
                  className={`chip-btn ${assistantCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setAssistantCategory('all')}
                >
                  All Phrases
                </button>
                <button 
                  className={`chip-btn ${assistantCategory === 'transit' ? 'active' : ''}`}
                  onClick={() => setAssistantCategory('transit')}
                >
                  Transit
                </button>
                <button 
                  className={`chip-btn ${assistantCategory === 'dining' ? 'active' : ''}`}
                  onClick={() => setAssistantCategory('dining')}
                >
                  Dining
                </button>
                <button 
                  className={`chip-btn ${assistantCategory === 'emergency' ? 'active' : ''}`}
                  onClick={() => setAssistantCategory('emergency')}
                >
                  Emergency
                </button>
              </div>

              {/* Translation Deck */}
              <div className="phrases-grid">
                {presets
                  .filter(p => assistantCategory === 'all' || p.category === assistantCategory)
                  .map(phrase => (
                    <div key={phrase.id} className="phrase-card">
                      <div className="phrase-header">
                        <span className="category-label">{phrase.category}</span>
                        <button 
                          className="play-speaker-btn"
                          onClick={() => handlePlayAudio(phrase.pronunciation)}
                        >
                          <span className="material-icons">volume_up</span>
                        </button>
                      </div>
                      <h4>{phrase.english}</h4>
                      <p className="sinhala-script">{phrase.sinhala}</p>
                      <p className="sinhala-pronounce">"{phrase.pronunciation}"</p>
                    </div>
                  ))}
              </div>

              {/* Custom translation box */}
              <div className="custom-translator-section">
                <h3>Custom Phrase translator</h3>
                <form onSubmit={handleCustomTranslate} className="translate-form-box">
                  <input 
                    type="text" 
                    placeholder="Type English phrase (e.g. train, water, room, thank you)..." 
                    value={customTranslationText}
                    onChange={(e) => setCustomTranslationText(e.target.value)}
                  />
                  <button type="submit" className="translate-action-btn">Translate</button>
                </form>

                {translatedText && (
                  <div className="translation-result-box">
                    <span className="lang-label">Translation result</span>
                    <h4>{translatedText}</h4>
                    <p className="sinhala-script" style={{ color: '#005f56', fontSize: '18px' }}>{translatedSinhala}</p>
                    <p className="sinhala-pronounce" style={{ fontSize: '13px' }}>"{translatedPronunciation}"</p>
                    <button 
                      className="play-audio-btn" 
                      style={{ marginTop: '8px' }}
                      onClick={() => handlePlayAudio(translatedPronunciation)}
                    >
                      <span className="material-icons">volume_mute</span> Play Translation
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="tab-profile-content full-width-layout">
            
            {/* Traveler Card */}
            <div className="card-section traveler-info-card">
              <div className="profile-hero-row">
                <div className="profile-big-avatar">RF</div>
                <div className="profile-name-meta">
                  <h3>Rohan Fernando</h3>
                  <span className="traveler-level-badge">Eco-Explorer</span>
                  <p>rohan@algo-rhythm.lk</p>
                </div>
              </div>
              <div className="profile-stats-grid">
                <div className="stat-box">
                  <span className="stat-val">Ella</span>
                  <span className="stat-lbl">Location</span>
                </div>
                <div className="stat-box">
                  <span className="stat-val">Active</span>
                  <span className="stat-lbl">Agent State</span>
                </div>
                <div className="stat-box">
                  <span className="stat-val">Sri Lanka</span>
                  <span className="stat-lbl">Country</span>
                </div>
              </div>
            </div>

            {/* Travel Preferences */}
            <div className="card-section preferences-card">
              <div className="card-title-row">
                <span className="material-icons" style={{ color: '#00897b' }}>tune</span>
                <h2>Travel Preferences</h2>
              </div>
              <div className="preferences-list">
                <div className="preference-item">
                  <span className="pref-label">Transit Mode</span>
                  <span className="pref-value">Tuk-Tuk & Train (Scenic Class)</span>
                </div>
                <div className="preference-item">
                  <span className="pref-label">Dietary</span>
                  <span className="pref-value">Traditional Ceylonese (Non-spicy alternate)</span>
                </div>
                <div className="preference-item">
                  <span className="pref-label">Temple Dress code</span>
                  <span className="pref-value">Strict Custom Dress Adherence</span>
                </div>
              </div>
            </div>

            {/* Travel Permits & Tickets */}
            <div className="card-section permits-card">
              <div className="card-title-row">
                <span className="material-icons" style={{ color: '#00897b' }}>assignment</span>
                <h2>Permits & Reservations</h2>
              </div>
              <div className="permits-list">
                <div className="permit-item">
                  <div className="permit-info">
                    <h5>Sri Lanka ETA Electronic Visa</h5>
                    <p>Expiry: 30 Dec 2026</p>
                  </div>
                  <span className="status-badge active">Approved</span>
                </div>
                <div className="permit-item">
                  <div className="permit-info">
                    <h5>Ella-Kandy Main Line Train Pass</h5>
                    <p>Reserved Carriage 2, Seat 14</p>
                  </div>
                  <span className="status-badge alert">Suspended</span>
                </div>
              </div>
            </div>

            {/* Emergency Support Contacts */}
            <div className="card-section emergency-contacts-card">
              <div className="card-title-row">
                <span className="material-icons" style={{ color: '#ef4444' }}>emergency</span>
                <h2>Emergency Support</h2>
              </div>
              <div className="contacts-grid">
                <div className="contact-item">
                  <h5>Tourist Police</h5>
                  <p>Dial 1912</p>
                </div>
                <div className="contact-item">
                  <h5>Local Ella Guide</h5>
                  <p>+94 77 123 4567</p>
                </div>
              </div>
            </div>

            {/* Logout button */}
            <button className="profile-logout-btn" onClick={handleLogout}>
              <span className="material-icons">logout</span> Sign Out
            </button>
          </div>
        )}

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
        <div 
          className={`nav-item ${activeTab === 'itinerary' ? 'active' : ''}`}
          onClick={() => setActiveTab('itinerary')}
        >
          <span className="material-icons">event_note</span>
          <span>Itinerary</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'map' ? 'active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          <span className="material-icons">map</span>
          <span>Map</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'assistant' ? 'active' : ''}`}
          onClick={() => setActiveTab('assistant')}
        >
          <span className="material-icons">translate</span>
          <span>Assistant</span>
        </div>
        <div 
          className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <span className="material-icons">person</span>
          <span>Profile</span>
        </div>
      </nav>
    </div>
  );
}

export default App;
