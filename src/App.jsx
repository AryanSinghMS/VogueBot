import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ChatArea from './components/ChatArea';
import WardrobeModal from './components/WardrobeModal';
import StylePreferencesModal from './components/StylePreferencesModal';
import CheckoutModal from './components/CheckoutModal';
import { generateStylistResponse } from './utils/fashionBotEngine';
import { extractDemographics } from './utils/contextExtractor';
import { api } from './utils/apiClient';
import './App.css';

const DEFAULT_WELCOME_MSG = {
  id: 'welcome_msg_01',
  sender: 'bot',
  text: "Hi! I'm VogueBot, your personal style assistant. Need an outfit for a party, college, wedding, or job interview? Tell me what you're planning for, or upload a photo of your dress, and I'll help you look your best!",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  followUps: [
    'Traditional outfit for college fest',
    'Placement interview outfit',
    'Simple casual outfit for college',
    'Party or evening outfit'
  ]
};

function App() {
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('voguebot_sessions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading sessions:', e);
    }
    const initialSession = {
      id: 'session_' + Date.now(),
      title: 'Current Styling Session',
      createdAt: new Date().toISOString(),
      messages: [DEFAULT_WELCOME_MSG],
      context: {}
    };
    return [initialSession];
  });

  const [activeSessionId, setActiveSessionId] = useState(() => {
    return sessions[0]?.id || 'session_' + Date.now();
  });

  const [savedOutfits, setSavedOutfits] = useState(() => {
    try {
      const saved = localStorage.getItem('voguebot_wardrobe');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading wardrobe:', e);
    }
    return [];
  });

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('voguebot_cart');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading cart:', e);
    }
    return [];
  });

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('voguebot_preferences');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading preferences:', e);
    }
    return {
      gender: 'Fluid / All',
      ageBracket: '20s Young Adult / College (20–29)',
      aesthetics: ['Old Money / Quiet Luxury', 'Nordic Minimalist'],
      palette: 'Monochrome (Black, White, Charcoal)',
      undertone: 'Neutral'
    };
  });

  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('voguebot_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('voguebot_theme', theme);
    } catch {}
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Initialize and check backend connection on mount
  useEffect(() => {
    let isMounted = true;
    const syncBackend = async () => {
      const health = await api.checkHealth();
      if (health.online && isMounted) {
        setIsBackendConnected(true);
        console.log('⚡ Connected to VogueBot Full-Stack SQLite Server:', health.data);
        
        // Synchronize sessions if server has any
        const serverSessions = await api.getSessions();
        if (serverSessions && serverSessions.length > 0 && isMounted) {
          setSessions(serverSessions);
          setActiveSessionId(serverSessions[0].id);
        }
        
        // Synchronize wardrobe
        const serverWardrobe = await api.getWardrobe();
        if (serverWardrobe && serverWardrobe.length > 0 && isMounted) {
          setSavedOutfits(serverWardrobe);
        }

        // Synchronize preferences
        const serverPref = await api.getPreferences();
        if (serverPref && isMounted) {
          setPreferences(serverPref);
        }
      }
    };
    syncBackend();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('voguebot_sessions', JSON.stringify(sessions));
    } catch (e) {
      console.error('Error saving sessions:', e);
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem('voguebot_wardrobe', JSON.stringify(savedOutfits));
    } catch (e) {
      console.error('Error saving wardrobe:', e);
    }
  }, [savedOutfits]);

  useEffect(() => {
    try {
      localStorage.setItem('voguebot_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Error saving cart:', e);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('voguebot_preferences', JSON.stringify(preferences));
      if (isBackendConnected) {
        api.savePreferences(preferences);
      }
    } catch (e) {
      console.error('Error saving preferences:', e);
    }
  }, [preferences, isBackendConnected]);

  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = currentSession ? currentSession.messages : [];
  const currentContext = currentSession?.context || {};

  const handleSendMessage = (text, userImage = null) => {
    if ((!text.trim() && !userImage) || isTyping) return;

    const queryText = text.trim() || (userImage ? "Styling recommendation for this uploaded dress photo" : "");

    const userMsg = {
      id: 'msg_user_' + Date.now(),
      sender: 'user',
      text: queryText,
      userImage: userImage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    let updatedTitle = null;

    setSessions(prevSessions => {
      return prevSessions.map(session => {
        if (session.id === activeSessionId) {
          const isFirstUserQuery = session.messages.filter(m => m.sender === 'user').length === 0;
          let newTitle = session.title;
          if (isFirstUserQuery) {
            newTitle = userImage ? 'Dress Photo Analysis' : (queryText.length > 25 ? queryText.substring(0, 25) + '...' : queryText);
            updatedTitle = newTitle;
          }
          return {
            ...session,
            title: newTitle,
            messages: [...session.messages, userMsg]
          };
        }
        return session;
      });
    });

    // Send user message to backend SQLite
    api.addMessage(activeSessionId, userMsg, updatedTitle);

    // Extract demographics from query and current preferences
    const demo = extractDemographics(queryText, preferences);

    // If user explicitly provided gender or age in query, persist it to preferences
    let activePrefs = { ...preferences };
    if (demo.genderSource === 'query' || demo.ageSource === 'query') {
      activePrefs = {
        ...preferences,
        gender: demo.genderLabel,
        ageBracket: demo.ageBracketLabel
      };
      setPreferences(activePrefs);
    }

    setIsTyping(true);

    setTimeout(async () => {
      let response = null;

      // Try server-side inference endpoint first if backend is online
      if (isBackendConnected) {
        response = await api.queryChat(queryText, activePrefs, userImage, activeSessionId, currentContext);
      }

      // Seamless fallback to client-side ML engine
      if (!response) {
        response = generateStylistResponse(queryText, activePrefs, userImage, currentContext);
      }
      
      const botMsg = {
        id: 'msg_bot_' + Date.now(),
        sender: 'bot',
        text: response.text,
        outfit: response.outfit,
        followUps: response.followUps,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const updatedContext = response.sessionContext || currentContext;

      setSessions(prevSessions => {
        return prevSessions.map(session => {
          if (session.id === activeSessionId) {
            return {
              ...session,
              context: updatedContext,
              messages: [...session.messages, botMsg]
            };
          }
          return session;
        });
      });

      // Save bot response to backend SQLite
      api.addMessage(activeSessionId, botMsg);

      setIsTyping(false);
    }, 1000);
  };

  const handleNewSession = () => {
    const newSession = {
      id: 'session_' + Date.now(),
      title: 'Styling Session #' + (sessions.length + 1),
      createdAt: new Date().toISOString(),
      messages: [
        {
          id: 'welcome_' + Date.now(),
          sender: 'bot',
          text: "What kind of outfit are you looking for next? Tell me the event, your style preference, or upload a photo of your dress.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          followUps: [
            'Casual daily look',
            'Formal office wear',
            'Traditional festive outfit'
          ]
        }
      ],
      context: {}
    };

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setIsMobileSidebarOpen(false);

    // Save session to backend
    api.createSession(newSession);
  };

  const handleDeleteSession = (sessionId) => {
    api.deleteSession(sessionId);
    if (sessions.length <= 1) {
      handleNewSession();
      return;
    }
    const remaining = sessions.filter(s => s.id !== sessionId);
    setSessions(remaining);
    if (activeSessionId === sessionId) {
      setActiveSessionId(remaining[0].id);
    }
  };

  const handleSelectAesthetic = (aestheticName) => {
    handleSendMessage(`Curate a signature outfit inspired by the ${aestheticName} aesthetic.`);
  };

  const handleSaveWardrobe = (outfit) => {
    setSavedOutfits(prev => {
      const exists = prev.some(o => o.id === outfit.id);
      if (exists) {
        api.removeWardrobe(outfit.id);
        return prev.filter(o => o.id !== outfit.id);
      } else {
        api.saveWardrobe(outfit);
        return [outfit, ...prev];
      }
    });
  };

  const handleRemoveWardrobe = (outfitId) => {
    api.removeWardrobe(outfitId);
    setSavedOutfits(prev => prev.filter(o => o.id !== outfitId));
  };

  const handleShopPiece = (piece) => {
    const itemName = typeof piece === 'string' ? piece : (piece?.name || piece?.title || '');
    if (itemName) {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(itemName.trim())}`, '_blank', 'noopener,noreferrer');
    }
  };

  const handleAddLookToBag = (outfit) => {
    if (!outfit) return;
    const pieces = outfit.pieces || {};
    const piecePrices = outfit.piecePrices || outfit.piece_prices || {};
    const totalPrice = outfit.estimatedPriceINR || outfit.estimated_price_inr || outfit.price_inr || 3499;
    const genderLabel = outfit.genderLabel || outfit.gender_label || '';
    const outfitTitle = outfit.name || outfit.title || 'Stylist Curated Look';

    const garmentMap = [
      { key: 'topwear', slot: 'Topwear', name: pieces.topwear || outfit.topwear, priceINR: piecePrices.topwear || Math.round(totalPrice * 0.40) },
      { key: 'bottomwear', slot: 'Bottomwear', name: pieces.bottomwear || outfit.bottomwear, priceINR: piecePrices.bottomwear || Math.round(totalPrice * 0.30) },
      { key: 'footwear', slot: 'Footwear', name: pieces.footwear || outfit.footwear, priceINR: piecePrices.footwear || Math.round(totalPrice * 0.20) },
      { key: 'accessories', slot: 'Accents', name: pieces.accessories || outfit.accessories, priceINR: piecePrices.accessories || Math.round(totalPrice * 0.10) }
    ];

    const items = [];
    garmentMap.forEach((g, idx) => {
      if (g.name && g.name !== 'N/A') {
        items.push({
          id: `${outfit.id || 'look'}_${g.key}_${Date.now()}_${idx}`,
          slot: g.slot,
          name: g.name,
          category: g.slot,
          priceINR: g.priceINR || 999,
          store: genderLabel.includes('Men') ? 'Zara Atelier' : 'Myntra Studio',
          outfitTitle
        });
      }
    });

    if (items.length > 0) {
      setCartItems(prev => [...items, ...prev]);
    }
    setIsBagOpen(true);
  };

  const handleRemoveCartItem = (itemId) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleClearSessionContext = () => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return { ...s, context: {} };
      }
      return s;
    }));
  };

  return (
    <div className={`app-container ${theme === 'light' ? 'theme-light' : 'theme-dark'}`}>
      <Sidebar 
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
        onSelectAesthetic={handleSelectAesthetic}
        onOpenPreferences={() => setIsPreferencesOpen(true)}
        onOpenWardrobe={() => setIsWardrobeOpen(true)}
        savedOutfitsCount={savedOutfits.length}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <main className="main-content">
        <Navbar 
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
          onOpenWardrobe={() => setIsWardrobeOpen(true)}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          onOpenBag={() => setIsBagOpen(true)}
          savedOutfitsCount={savedOutfits.length}
          cartItemsCount={cartItems.length}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        <ChatArea 
          messages={messages} 
          onSendMessage={handleSendMessage}
          isTyping={isTyping}
          onSaveWardrobe={handleSaveWardrobe}
          savedOutfitIds={savedOutfits.map(o => o.id)}
          userPreferences={preferences}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          onShopPiece={handleShopPiece}
          onAddLookToBag={handleAddLookToBag}
          activeContext={currentContext}
          onClearContext={handleClearSessionContext}
        />
      </main>

      <WardrobeModal 
        isOpen={isWardrobeOpen}
        onClose={() => setIsWardrobeOpen(false)}
        savedOutfits={savedOutfits}
        onRemoveOutfit={handleRemoveWardrobe}
        onSelectLook={(prompt) => handleSendMessage(prompt)}
      />

      <StylePreferencesModal 
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={preferences}
        onSavePreferences={setPreferences}
      />

      <CheckoutModal 
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        cartItems={cartItems}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onSaveWardrobe={handleSaveWardrobe}
      />
    </div>
  );
}

export default App;
