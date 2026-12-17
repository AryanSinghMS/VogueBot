import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Camera, X, ArrowUpRight, Copy, Check } from 'lucide-react';
import OutfitCard from './OutfitCard';
import { QUICK_PROMPTS } from '../data/fashionCatalog';

const ChatArea = ({ 
  messages = [], 
  onSendMessage, 
  isTyping = false, 
  onSaveWardrobe, 
  savedOutfitIds = [],
  userPreferences = {},
  onOpenPreferences,
  onShopPiece,
  onAddLookToBag,
  activeContext = {},
  onClearContext
}) => {
  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleImageSelect = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Please select an image smaller than 10MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setAttachedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((inputText.trim() || attachedImage) && !isTyping) {
      onSendMessage(inputText.trim(), attachedImage);
      setInputText('');
      setAttachedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCopyText = (msgId, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickPromptClick = (query) => {
    onSendMessage(query);
  };

  const showWelcomeHero = messages.length <= 1;

  return (
    <div className="chat-area">
      <div className="messages-container">
        {showWelcomeHero && (
          <div className="welcome-hero fade-in glass">
            <div className="welcome-hero-logo-wrap">
              <img src="/voguebot-logo.png" alt="VogueBot Logo" className="welcome-hero-logo" />
            </div>
            <div className="hero-badge">
              <Sparkles size={14} className="text-accent-gold" />
              <span>Personal AI Stylist</span>
            </div>
            <h2 className="hero-title">Dress With Confidence</h2>
            <p className="hero-subtitle">
              Tell me about your event, your style, or <strong>upload a photo of your outfit</strong> to get simple, personalized fashion advice.
            </p>

            <div className="quick-prompts-label">Popular Outfit Ideas</div>
            <div className="quick-prompts-grid">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  className="quick-prompt-card"
                  onClick={() => handleQuickPromptClick(qp.query)}
                >
                  <span className="qp-icon">{qp.icon}</span>
                  <div className="qp-text">
                    <span className="qp-label">{qp.label}</span>
                    <span className="qp-query">{qp.query}</span>
                  </div>
                  <ArrowUpRight size={16} className="qp-arrow" />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          const isSaved = msg.outfit && savedOutfitIds.includes(msg.outfit.id);

          return (
            <div key={msg.id} className={`message-wrapper fade-in ${msg.sender}`}>
              <div className="avatar-bubble">
                {isBot ? (
                  <div className="bot-avatar-inner">
                    <img src="/voguebot-logo.png" alt="VogueBot" className="bot-avatar-img" />
                  </div>
                ) : (
                  <div className="user-avatar-inner">
                    <span>{userPreferences.name ? userPreferences.name[0].toUpperCase() : 'U'}</span>
                  </div>
                )}
              </div>

              <div className="message-content">
                <div className="message-meta-row">
                  <span className="sender-name">{isBot ? 'VogueBot' : 'You'}</span>
                  <span className="message-time">{msg.timestamp}</span>
                </div>

                {/* 1. Human-Touch Stylist Conversational Message */}
                {msg.text && (
                  <div className="message-bubble glass stylist-chat-bubble">
                    {/* User Uploaded Dress Image */}
                    {msg.userImage && (
                      <div className="user-uploaded-image-card">
                        <img src={msg.userImage} alt="Uploaded dress" className="uploaded-dress-img" />
                        <span className="uploaded-badge">📷 Uploaded Dress Photo</span>
                      </div>
                    )}

                    <div className="bubble-text">{msg.text}</div>
                    
                    <div className="bubble-actions">
                      <button 
                        className="bubble-action-btn"
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        title="Copy message"
                      >
                        {copiedId === msg.id ? <Check size={13} className="text-accent-gold" /> : <Copy size={13} />}
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. Curated Interactive Outfit Card */}
                {msg.outfit && (
                  <div className="outfit-card-wrapper">
                    <OutfitCard 
                      outfit={msg.outfit} 
                      onSaveWardrobe={onSaveWardrobe}
                      isSaved={isSaved}
                      onShopPiece={onShopPiece}
                      onAddLookToBag={onAddLookToBag}
                    />
                  </div>
                )}

                {msg.followUps && msg.followUps.length > 0 && (
                  <div className="follow-ups-container">
                    <span className="follow-ups-title">✨ Chat with your stylist / explore options:</span>
                    <div className="follow-ups-list">
                      {msg.followUps.map((tip, idx) => (
                        <button 
                          key={idx} 
                          className="follow-up-chip"
                          onClick={() => onSendMessage(tip)}
                        >
                          <span>{tip}</span>
                          <ArrowUpRight size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="message-wrapper fade-in bot">
            <div className="avatar-bubble">
              <div className="bot-avatar-inner pulse-dot">
                <span>✦</span>
              </div>
            </div>
            <div className="message-content">
              <div className="message-bubble typing-bubble glass">
                <div className="typing-dots">
                  <span className="dot" />
                  <span className="dot" />
                  <span className="dot" />
                </div>
                <span className="typing-label">VogueBot is putting together your look...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        {/* Attached Image Preview Badge */}
        {attachedImage && (
          <div className="attached-image-preview glass fade-in">
            <img src={attachedImage} alt="Garment preview" className="preview-thumb" />
            <div className="preview-details">
              <span className="preview-title">Dress / Outfit Photo Attached</span>
              <span className="preview-sub">VogueBot will analyze dress silhouette & color</span>
            </div>
            <button 
              type="button" 
              className="remove-image-btn"
              onClick={handleRemoveImage}
              title="Remove photo"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="input-box glass">
          <input 
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />

          <button 
            type="button" 
            className={`action-btn attach-btn ${attachedImage ? 'has-attachment' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            title="Upload or capture photo from camera/gallery"
          >
            <Camera size={18} className={attachedImage ? "text-accent-gold" : ""} />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={attachedImage ? "Add notes about this dress (event, shoes, style)..." : "Ask for an outfit, event, style, or upload a photo..."}
            disabled={isTyping}
          />

          <button 
            type="submit" 
            className="action-btn send-btn"
            disabled={(!inputText.trim() && !attachedImage) || isTyping}
            title="Send styling query"
          >
            <Send size={16} />
          </button>
        </form>
        <div className="input-footer-note">
          <span>VogueBot AI Stylist • Ask for outfit advice or upload clothes photos</span>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
