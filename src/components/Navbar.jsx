import { Sparkles, Heart, Sliders, Menu, ShoppingBag, Sun, Moon } from 'lucide-react';

const Navbar = ({ 
  onToggleMobileSidebar, 
  onOpenWardrobe, 
  onOpenPreferences,
  onOpenBag,
  savedOutfitsCount = 0,
  cartItemsCount = 0,
  theme = 'dark',
  onToggleTheme
}) => {
  return (
    <header className="top-header glass">
      <div className="header-left">
        <button 
          className="mobile-menu-trigger" 
          onClick={onToggleMobileSidebar}
          aria-label="Toggle navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="brand-badge brand-badge-stacked">
          <img src="/voguebot-logo.png" alt="VogueBot" className="brand-logo-full" />
          <span className="brand-sub">Personal AI Fashion Stylist</span>
        </div>
      </div>

      <div className="header-right">
        {/* Dark / Light Theme Toggle */}
        <button 
          className="nav-action-btn theme-toggle-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun size={15} className="text-accent-gold" />
              <span className="nav-btn-text">Light</span>
            </>
          ) : (
            <>
              <Moon size={15} className="text-accent-indigo" />
              <span className="nav-btn-text">Dark</span>
            </>
          )}
        </button>

        {/* Shopping Bag Trigger */}
        <button 
          className="nav-action-btn bag-trigger"
          onClick={onOpenBag}
          title="View Curated Wardrobe Bag & Express Checkout"
        >
          <ShoppingBag size={16} className="text-emerald" />
          <span className="nav-btn-text">Bag</span>
          {cartItemsCount > 0 && (
            <span className="nav-counter bg-emerald">{cartItemsCount}</span>
          )}
        </button>

        {/* Wardrobe Trigger */}
        <button 
          className="nav-action-btn wardrobe-trigger"
          onClick={onOpenWardrobe}
          title="View Saved Wardrobe"
        >
          <Heart size={15} className="text-accent-neon" fill={savedOutfitsCount > 0 ? "#ff2a6d" : "none"} />
          <span className="nav-btn-text">Saved</span>
          {savedOutfitsCount > 0 && (
            <span className="nav-counter">{savedOutfitsCount}</span>
          )}
        </button>

        <div className="user-avatar" onClick={onOpenPreferences} title="Edit Style Profile">
          <span>A</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
