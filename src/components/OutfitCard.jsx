import { useState } from 'react';
import { Heart, Sparkles, Check, Layers, Palette, Copy, ShoppingBag, ExternalLink, ArrowRight } from 'lucide-react';

const OutfitCard = ({ outfit, onSaveWardrobe, isSaved = false, onShopPiece, onAddLookToBag }) => {
  const [copied, setCopied] = useState(false);
  const [copiedHex, setCopiedHex] = useState(null);
  const [isHeartBursting, setIsHeartBursting] = useState(false);
  const [addedToBag, setAddedToBag] = useState(false);

  if (!outfit) return null;

  const handleCopyLook = () => {
    const text = `${outfit.name} (${outfit.category})\n` +
      `Budget: ${outfit.budgetBadge || outfit.budget_badge || 'N/A'} (Est. ₹${outfit.estimatedPriceINR || outfit.estimated_price_inr || 3499})\n` +
      `Flattering For: ${(outfit.body_types || outfit.bodyTypes || []).join(', ')}\n` +
      `Topwear: ${outfit.pieces?.topwear || 'N/A'}\n` +
      `Bottomwear: ${outfit.pieces?.bottomwear || 'N/A'}\n` +
      `Footwear: ${outfit.pieces?.footwear || 'N/A'}\n` +
      `Accents: ${outfit.pieces?.accessories || 'N/A'}\n` +
      `Stylist Tip: ${outfit.body_flattery_advice || outfit.bodyFlatteryAdvice || outfit.styling_notes || 'N/A'}`;
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleCopyColorHex = (e, color) => {
    e.stopPropagation();
    navigator.clipboard.writeText(color.hex);
    setCopiedHex(color.hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  const handleWishlistClick = () => {
    setIsHeartBursting(true);
    setTimeout(() => setIsHeartBursting(false), 600);
    if (onSaveWardrobe) {
      onSaveWardrobe(outfit);
    }
  };

  const handleAddLook = () => {
    if (onAddLookToBag) {
      onAddLookToBag(outfit);
      setAddedToBag(true);
      setTimeout(() => setAddedToBag(false), 2000);
    }
  };

  const priceINR = outfit.estimatedPriceINR || outfit.estimated_price_inr;
  const bodyTypes = outfit.body_types || outfit.bodyTypes || [];
  const flatteryAdvice = outfit.body_flattery_advice || outfit.bodyFlatteryAdvice;
  const pieces = outfit.pieces || {};
  const piecePrices = outfit.piece_prices || outfit.piecePrices || {};

  return (
    <div className="outfit-card text-card-minimalist glass">
      {/* 1. Minimalist Top Bar: Category Pill & Actions */}
      <div className="outfit-card-topbar">
        <div className="category-pill-wrap">
          <span className="outfit-category-pill">{outfit.category}</span>
          {(outfit.occasionLabel || outfit.occasion_label) && (
            <span className="occasion-pill-highlight">
              🎯 {outfit.occasionLabel || outfit.occasion_label}
            </span>
          )}
          {(outfit.skinUndertoneLabel || outfit.colorHarmonyAdvice) && (
            <span className="undertone-pill-highlight">
              ☀️ {outfit.skinUndertoneLabel ? outfit.skinUndertoneLabel.split('(')[0].trim() : 'Harmonized'}
            </span>
          )}
          {(outfit.budgetBadge || outfit.budget_badge) && (
            <span className="budget-pill-highlight">
              {outfit.budgetBadge || outfit.budget_badge}
              {priceINR ? ` • ₹${priceINR.toLocaleString('en-IN')}` : ''}
            </span>
          )}
        </div>

        <div className="outfit-card-actions">
          <button 
            type="button"
            className={`card-action-btn ${isSaved ? 'is-saved' : ''} ${isHeartBursting ? 'heart-burst' : ''}`}
            onClick={handleWishlistClick}
            title={isSaved ? "Saved in Wardrobe Wishlist" : "Save to Wardrobe Wishlist"}
            aria-label="Wishlist toggle"
          >
            <Heart 
              size={16} 
              fill={isSaved ? "#f43f5e" : "none"} 
              color={isSaved ? "#f43f5e" : "#94a3b8"} 
            />
          </button>

          <button 
            type="button"
            className={`card-action-btn copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopyLook}
            title={copied ? "Look Copied!" : "Copy styling specs"}
            aria-label="Copy look specification"
          >
            {copied ? <Check size={15} className="text-emerald" /> : <Copy size={15} />}
          </button>
        </div>
      </div>

      {/* 2. Title & Demographic Persona Badges */}
      <div className="outfit-title-section">
        <h3 className="outfit-text-title">{outfit.name}</h3>

        <div className="outfit-demographic-row">
          {(outfit.genderLabel || outfit.gender) && (
            <span className="demographic-subtle-badge">
              {outfit.genderLabel || (outfit.gender === 'men' ? "Men's Tailoring" : outfit.gender === 'women' ? "Women's Fashion" : "Fluid Silhouette")}
            </span>
          )}
          {outfit.ageBracketLabel && (
            <span className="demographic-subtle-badge">
              {outfit.ageBracketLabel.split(' ')[0]}
            </span>
          )}
        </div>
      </div>

      {/* 3. Description & Vibe */}
      <p className="outfit-text-description">{outfit.description}</p>

      {outfit.vibe && (
        <div className="outfit-vibe-callout">
          <Sparkles size={13} className="vibe-sparkle" />
          <span className="vibe-quote">"{outfit.vibe}"</span>
        </div>
      )}

      {/* 4. Body Silhouette Flattery Box (Problem Statement Priority) */}
      {(flatteryAdvice || bodyTypes.length > 0) && (
        <div className="body-flattery-card">
          <div className="body-flattery-top">
            <span className="body-flattery-heading">
              📐 Flattering Silhouette:
            </span>
            <span className="body-flattery-tags">
              {bodyTypes.length > 0 ? bodyTypes.join(', ') : 'Balanced Frames'}
            </span>
          </div>
          {flatteryAdvice && (
            <p className="body-flattery-paragraph">{flatteryAdvice}</p>
          )}

          {outfit.colorHarmonyAdvice && (
            <div className="color-harmony-advice-row">
              <Sparkles size={13} className="text-accent-gold" />
              <span><strong>Color Harmonization:</strong> {outfit.colorHarmonyAdvice}</span>
            </div>
          )}
        </div>
      )}

      {/* 5. Itemized Garment Breakdown (Clean, Readable Grid with Shop Links) */}
      {outfit.pieces && (
        <div className="garment-breakdown-section">
          <div className="garment-section-header">
            <div className="garment-header-left">
              <Layers size={14} className="text-accent-gold" />
              <span className="section-title-text">Garment & Accessory Breakdown</span>
            </div>
            {priceINR && (
              <span className="total-budget-indicator">
                Est. Look Total: <strong className="text-emerald">₹{priceINR.toLocaleString('en-IN')}</strong>
              </span>
            )}
          </div>

          <div className="garment-items-list">
            {/* Topwear */}
            {pieces.topwear && (
              <div className="garment-item-row">
                <span className="garment-slot-tag">Topwear</span>
                <span className="garment-name-text">{pieces.topwear}</span>
                <div className="garment-action-cell">
                  {piecePrices.topwear && (
                    <span className="garment-price-pill">~₹{piecePrices.topwear}</span>
                  )}
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(pieces.topwear)}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="shop-piece-pill-btn"
                    title={`Search "${pieces.topwear}" on Google`}
                  >
                    Shop <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}

            {/* Bottomwear */}
            {pieces.bottomwear && (
              <div className="garment-item-row">
                <span className="garment-slot-tag">Bottomwear</span>
                <span className="garment-name-text">{pieces.bottomwear}</span>
                <div className="garment-action-cell">
                  {piecePrices.bottomwear && (
                    <span className="garment-price-pill">~₹{piecePrices.bottomwear}</span>
                  )}
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(pieces.bottomwear)}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="shop-piece-pill-btn"
                    title={`Search "${pieces.bottomwear}" on Google`}
                  >
                    Shop <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}

            {/* Footwear */}
            {pieces.footwear && (
              <div className="garment-item-row">
                <span className="garment-slot-tag">Footwear</span>
                <span className="garment-name-text">{pieces.footwear}</span>
                <div className="garment-action-cell">
                  {piecePrices.footwear && (
                    <span className="garment-price-pill">~₹{piecePrices.footwear}</span>
                  )}
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(pieces.footwear)}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="shop-piece-pill-btn"
                    title={`Search "${pieces.footwear}" on Google`}
                  >
                    Shop <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}

            {/* Accessories */}
            {pieces.accessories && (
              <div className="garment-item-row">
                <span className="garment-slot-tag">Accents</span>
                <span className="garment-name-text">{pieces.accessories}</span>
                <div className="garment-action-cell">
                  {piecePrices.accessories && (
                    <span className="garment-price-pill">~₹{piecePrices.accessories}</span>
                  )}
                  <a 
                    href={`https://www.google.com/search?q=${encodeURIComponent(pieces.accessories)}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="shop-piece-pill-btn"
                    title={`Search "${pieces.accessories}" on Google`}
                  >
                    Shop <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Master "Add Full Look to Bag" Action */}
          {onAddLookToBag && (
            <div className="add-look-banner-wrap">
              <button 
                type="button" 
                className={`add-look-to-bag-btn ${addedToBag ? 'added' : ''}`}
                onClick={handleAddLook}
              >
                {addedToBag ? (
                  <>
                    <Check size={14} className="text-emerald" />
                    <span>Added to Styling Bag!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={14} />
                    <span>Add Complete Look to Bag ({priceINR ? `₹${priceINR.toLocaleString('en-IN')}` : '₹3,499'})</span>
                    <ArrowRight size={13} />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* 6. Color Harmony Palette (Minimalist Color Swatches) */}
      {outfit.palette && outfit.palette.length > 0 && (
        <div className="minimal-palette-bar">
          <div className="palette-inline-label">
            <Palette size={13} />
            <span>Color Harmony:</span>
          </div>
          <div className="palette-inline-chips">
            {outfit.palette.map((color, idx) => (
              <button 
                key={idx} 
                type="button"
                className={`mini-color-chip ${copiedHex === color.hex ? 'copied' : ''}`}
                style={{ backgroundColor: color.hex }}
                onClick={(e) => handleCopyColorHex(e, color)}
                title={`Click to copy: ${color.name} (${color.hex})`}
              >
                <span className="chip-hover-label">{copiedHex === color.hex ? 'Copied' : color.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 7. Occasion & Style Tags */}
      {outfit.tags && outfit.tags.length > 0 && (
        <div className="outfit-tags-row">
          {outfit.tags.map(tag => (
            <span key={tag} className="minimal-tag-pill">
              #{tag.replace(/^#/, '')}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default OutfitCard;
