import { Plus, Clock, Sparkles, Sliders, Heart, Trash2, X, Compass } from 'lucide-react';
import { FASHION_AESTHETICS } from '../data/fashionCatalog';

const Sidebar = ({
  sessions = [],
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onSelectAesthetic,
  onOpenPreferences,
  onOpenWardrobe,
  savedOutfitsCount = 0,
  isOpenMobile = false,
  onCloseMobile
}) => {
  return (
    <>
      {isOpenMobile && (
        <div className="mobile-overlay" onClick={onCloseMobile} />
      )}
      <aside className={`sidebar ${isOpenMobile ? 'mobile-open' : ''}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand sidebar-brand-stacked">
            <div className="sidebar-logo-row">
              <img src="/voguebot-logo.png" alt="VogueBot" className="sidebar-logo-full" />
              {isOpenMobile && (
                <button className="mobile-close-btn" onClick={onCloseMobile}>
                  <X size={20} />
                </button>
              )}
            </div>
            <span className="sidebar-brand-sub">AI Stylist Atelier</span>
          </div>
          <button className="new-chat-btn" onClick={onNewSession}>
            <Plus size={18} />
            <span>New Styling Session</span>
          </button>
        </div>
        
        <div className="sidebar-scrollable">
          {/* Quick Access Badges */}
          <div className="sidebar-quick-bar">
            <button className="quick-nav-btn" onClick={onOpenWardrobe}>
              <Heart size={15} className="text-accent-neon" fill="#ff2a6d" />
              <span>Wardrobe ({savedOutfitsCount})</span>
            </button>
            <button className="quick-nav-btn" onClick={onOpenPreferences}>
              <Sliders size={15} className="text-accent-gold" />
              <span>Profile</span>
            </button>
          </div>

          {/* Recent Sessions */}
          <div className="sidebar-section">
            <div className="section-title-wrap">
              <Clock size={13} />
              <h3>Recent Sessions</h3>
            </div>
            <div className="history-list">
              {sessions.length === 0 ? (
                <div className="empty-history-hint">No sessions yet. Start chatting below!</div>
              ) : (
                sessions.map(s => {
                  const isActive = s.id === activeSessionId;
                  return (
                    <div 
                      key={s.id} 
                      className={`history-item-wrap ${isActive ? 'active' : ''}`}
                    >
                      <button 
                        className="history-item-btn"
                        onClick={() => {
                          onSelectSession(s.id);
                          if (onCloseMobile) onCloseMobile();
                        }}
                      >
                        <Sparkles size={14} className={isActive ? "text-accent-gold" : ""} />
                        <span className="history-title">{s.title || "Occasion Styling"}</span>
                      </button>
                      {sessions.length > 1 && (
                        <button 
                          className="delete-session-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSession(s.id);
                          }}
                          title="Delete session"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          {/* Explore Aesthetics */}
          <div className="sidebar-section">
            <div className="section-title-wrap">
              <Compass size={13} />
              <h3>Explore Aesthetics</h3>
            </div>
            <div className="aesthetics-list">
              {FASHION_AESTHETICS.map(aes => (
                <button 
                  key={aes.id} 
                  className="aesthetic-item-btn"
                  onClick={() => {
                    onSelectAesthetic(aes.name);
                    if (onCloseMobile) onCloseMobile();
                  }}
                >
                  <span className="aes-icon">{aes.icon}</span>
                  <span className="aes-name">{aes.name}</span>
                  <span className="aes-tag">{aes.tag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="engine-badge">
            <span className="engine-dot" />
            <div className="engine-text">
              <span className="engine-title">VogueBot AI Stylist</span>
              <span className="engine-status">Neural Recommendation Engine v1.2</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
