import { useState, useMemo } from 'react';
import { 
  X, Trash2, Heart, Search, Filter, Sparkles, 
  RotateCcw, MessageSquare, Copy, Check, ChevronDown, Tag, Palette,
  Printer, FileText, Download
} from 'lucide-react';

const WardrobeModal = ({ 
  isOpen, 
  onClose, 
  savedOutfits = [], 
  onRemoveOutfit,
  onSelectLook 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');
  const [selectedColor, setSelectedColor] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [copiedId, setCopiedId] = useState(null);
  const [expandedBreakdownId, setExpandedBreakdownId] = useState(null);

  // Extract unique categories/genres available in saved outfits
  const availableGenres = useMemo(() => {
    const genres = new Set();
    savedOutfits.forEach(outfit => {
      if (outfit.category) genres.add(outfit.category);
    });
    return Array.from(genres);
  }, [savedOutfits]);

  // Extract unique tags available in saved outfits
  const availableTags = useMemo(() => {
    const tags = new Set();
    savedOutfits.forEach(outfit => {
      if (outfit.tags && Array.isArray(outfit.tags)) {
        outfit.tags.forEach(t => tags.add(t));
      }
    });
    return Array.from(tags);
  }, [savedOutfits]);

  // Extract unique color palettes/swatches from saved outfits
  const availableColors = useMemo(() => {
    const colorMap = new Map();
    savedOutfits.forEach(outfit => {
      if (outfit.palette && Array.isArray(outfit.palette)) {
        outfit.palette.forEach(c => {
          if (c.hex && !colorMap.has(c.hex.toLowerCase())) {
            colorMap.set(c.hex.toLowerCase(), c);
          }
        });
      }
    });
    return Array.from(colorMap.values());
  }, [savedOutfits]);

  // Filter & Sort Logic
  const filteredOutfits = useMemo(() => {
    let result = [...savedOutfits];

    // 1. Text Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(outfit => {
        const nameMatch = outfit.name?.toLowerCase().includes(q);
        const catMatch = outfit.category?.toLowerCase().includes(q);
        const descMatch = outfit.description?.toLowerCase().includes(q);
        const vibeMatch = outfit.vibe?.toLowerCase().includes(q);
        const tagsMatch = outfit.tags?.some(t => t.toLowerCase().includes(q));
        const piecesMatch = outfit.pieces && Object.values(outfit.pieces).some(p => 
          typeof p === 'string' && p.toLowerCase().includes(q)
        );
        const paletteMatch = outfit.palette?.some(c => 
          c.name?.toLowerCase().includes(q) || c.hex?.toLowerCase().includes(q)
        );
        return nameMatch || catMatch || descMatch || vibeMatch || tagsMatch || piecesMatch || paletteMatch;
      });
    }

    // 2. Aesthetic Genre Filter
    if (selectedGenre !== 'all') {
      result = result.filter(outfit => outfit.category === selectedGenre);
    }

    // 3. Occasion Tag Filter
    if (selectedTag !== 'all') {
      result = result.filter(outfit => outfit.tags?.includes(selectedTag));
    }

    // 4. Color Swatch Filter
    if (selectedColor !== 'all') {
      result = result.filter(outfit => 
        outfit.palette?.some(c => c.hex?.toLowerCase() === selectedColor.toLowerCase())
      );
    }

    // 5. Sorting
    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'category') {
      result.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
    }

    return result;
  }, [savedOutfits, searchQuery, selectedGenre, selectedTag, selectedColor, sortBy]);

  const hasActiveFilters = searchQuery.trim() !== '' || 
    selectedGenre !== 'all' || 
    selectedTag !== 'all' || 
    selectedColor !== 'all' || 
    sortBy !== 'recent';

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedTag('all');
    setSelectedColor('all');
    setSortBy('recent');
  };

  const handleCopyLook = (outfit) => {
    const text = `${outfit.name} (${outfit.category})\n` +
      `Top: ${outfit.pieces?.topwear || 'N/A'}\n` +
      `Bottom: ${outfit.pieces?.bottomwear || 'N/A'}\n` +
      `Footwear: ${outfit.pieces?.footwear || 'N/A'}\n` +
      `Accessories: ${outfit.pieces?.accessories || 'N/A'}`;
    navigator.clipboard.writeText(text);
    setCopiedId(outfit.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAskInChat = (outfit) => {
    if (onSelectLook) {
      onSelectLook(`How should I style or accessorize the "${outfit.name}" outfit?`);
      onClose();
    }
  };

  const handleExportLookbook = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to export your Lookbook.');
      return;
    }

    const items = filteredOutfits.length > 0 ? filteredOutfits : savedOutfits;
    const itemsHtml = items.map((o, idx) => `
      <div style="page-break-inside: avoid; border: 1px solid #e2e8f0; border-radius: 12px; padding: 22px; margin-bottom: 24px; background: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.04); font-family: 'Plus Jakarta Sans', sans-serif;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 16px;">
          <div>
            <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #b45309; font-weight: 700;">LOOK #${idx + 1} • ${o.category || 'Editorial Collection'}</span>
            <h2 style="font-family: 'Cinzel', serif; margin: 4px 0; font-size: 22px; color: #0f172a;">${o.name}</h2>
          </div>
          ${o.genderLabel ? `<span style="background: #f1f5f9; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; color: #475569;">${o.genderLabel}</span>` : ''}
        </div>

        <div style="display: flex; gap: 20px; margin-bottom: 16px;">
          ${o.image ? `<img src="${o.image}" style="width: 140px; height: 180px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1;" />` : ''}
          <div style="flex: 1;">
            <p style="font-size: 13px; color: #334155; line-height: 1.5; margin-top: 0;">${o.description || ''}</p>
            ${o.vibe ? `<p style="font-style: italic; font-size: 12px; color: #64748b; margin-bottom: 12px;">"${o.vibe}"</p>` : ''}
            
            <h4 style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #0f172a; margin-bottom: 8px;">Garment Ensemble Pieces:</h4>
            <ul style="font-size: 12px; color: #1e293b; padding-left: 18px; margin: 0 0 12px 0; line-height: 1.6;">
              ${o.pieces?.topwear ? `<li><strong>Topwear:</strong> ${o.pieces.topwear}</li>` : ''}
              ${o.pieces?.bottomwear ? `<li><strong>Bottomwear:</strong> ${o.pieces.bottomwear}</li>` : ''}
              ${o.pieces?.footwear ? `<li><strong>Footwear:</strong> ${o.pieces.footwear}</li>` : ''}
              ${o.pieces?.accessories ? `<li><strong>Accessories:</strong> ${o.pieces.accessories}</li>` : ''}
            </ul>
          </div>
        </div>

        ${o.palette && o.palette.length > 0 ? `
          <div style="border-top: 1px solid #f1f5f9; padding-top: 10px; display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #64748b;">Color Harmony:</span>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              ${o.palette.map(c => `
                <div style="display: flex; align-items: center; gap: 5px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 3px 8px; border-radius: 6px;">
                  <span style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; background: ${c.hex}; border: 1px solid #cbd5e1;"></span>
                  <span style="font-size: 11px; color: #334155;">${c.name} (${c.hex})</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>VogueBot Haute Couture Lookbook</title>
          <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
          <style>
            body { font-family: 'Plus Jakarta Sans', sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 40px; }
            .header-banner { text-align: center; border-bottom: 2px solid #cbd5e1; padding-bottom: 24px; margin-bottom: 30px; }
            .brand-title { font-family: 'Cinzel', serif; font-size: 32px; letter-spacing: 0.15em; font-weight: 800; margin: 0; color: #0f172a; }
            .brand-sub { font-size: 13px; text-transform: uppercase; letter-spacing: 0.2em; color: #b45309; margin-top: 6px; font-weight: 700; }
            .date-stamp { font-size: 11px; color: #64748b; margin-top: 8px; }
            @media print {
              body { padding: 15mm; background: #ffffff; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom: 20px; text-align: right;">
            <button onclick="window.print()" style="background: #b45309; color: #ffffff; border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 14px;">Print / Save as PDF</button>
          </div>
          <div class="header-banner">
            <h1 class="brand-title">VOGUEBOT</h1>
            <div class="brand-sub">Haute Couture Personal Styling Lookbook</div>
            <div class="date-stamp">Curated on ${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} • Full-Stack AI Fashion Intelligence</div>
          </div>
          <div class="lookbook-items">
            ${itemsHtml}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop fade-in" onClick={onClose}>
      <div 
        className="modal-content wardrobe-modal-content glass" 
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-title"
      >
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="heart-icon-glow">
              <Heart size={20} className="text-accent-neon" fill="#ff2a6d" />
            </div>
            <div>
              <h3 id="wardrobe-title">Curated Wardrobe Wishlist</h3>
              <p className="modal-subheading">Personal fashion archive & aesthetic collection</p>
            </div>
            <span className="count-pill">
              {filteredOutfits.length === savedOutfits.length ? (
                `${savedOutfits.length} Saved Looks`
              ) : (
                `${filteredOutfits.length} of ${savedOutfits.length} Matches`
              )}
            </span>
          </div>
          <div className="modal-header-actions">
            {savedOutfits.length > 0 && (
              <button 
                className="export-lookbook-btn glass"
                onClick={handleExportLookbook}
                title="Export Lookbook to PDF / Print for Viva Presentation"
              >
                <Printer size={15} className="text-accent-gold" />
                <span className="export-btn-text">Export Lookbook</span>
              </button>
            )}
            <button 
              className="close-btn" 
              onClick={onClose} 
              title="Close Wardrobe"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Filter Controls Bar (Visible whenever there are saved outfits) */}
        {savedOutfits.length > 0 && (
          <div className="wardrobe-filter-panel glass">
            {/* Top row: Search input + Genre selector + Sort dropdown */}
            <div className="filter-primary-row">
              <div className="wardrobe-search-wrap">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by outfit name, garment, tag, color..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="wardrobe-search-input"
                  aria-label="Search saved outfits"
                />
                {searchQuery && (
                  <button 
                    className="clear-search-btn" 
                    onClick={() => setSearchQuery('')}
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="filter-select-group">
                {/* Aesthetic Genre Selector */}
                <div className="custom-select-wrap">
                  <Filter size={13} className="select-icon" />
                  <select 
                    value={selectedGenre} 
                    onChange={e => setSelectedGenre(e.target.value)}
                    className="genre-select"
                    aria-label="Filter by aesthetic genre"
                  >
                    <option value="all">All Aesthetics ({savedOutfits.length})</option>
                    {availableGenres.map(genre => (
                      <option key={genre} value={genre}>{genre}</option>
                    ))}
                  </select>
                </div>

                {/* Sort selector */}
                <div className="custom-select-wrap">
                  <ChevronDown size={13} className="select-icon" />
                  <select 
                    value={sortBy} 
                    onChange={e => setSortBy(e.target.value)}
                    className="genre-select"
                    aria-label="Sort outfits"
                  >
                    <option value="recent">Recently Added</option>
                    <option value="name">Alphabetical (A - Z)</option>
                    <option value="category">Category</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Tag & Color Palette filter chips */}
            <div className="filter-secondary-row">
              {/* Occasion Tags Row */}
              {availableTags.length > 0 && (
                <div className="filter-chips-group">
                  <div className="filter-group-label">
                    <Tag size={12} />
                    <span>Occasion Tags:</span>
                  </div>
                  <div className="filter-chips-scroll">
                    <button
                      type="button"
                      className={`tag-chip-btn ${selectedTag === 'all' ? 'active' : ''}`}
                      onClick={() => setSelectedTag('all')}
                    >
                      All Tags
                    </button>
                    {availableTags.map(tag => (
                      <button
                        key={tag}
                        type="button"
                        className={`tag-chip-btn ${selectedTag === tag ? 'active' : ''}`}
                        onClick={() => setSelectedTag(selectedTag === tag ? 'all' : tag)}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Swatch Row */}
              {availableColors.length > 0 && (
                <div className="filter-chips-group color-chips-group">
                  <div className="filter-group-label">
                    <Palette size={12} />
                    <span>Color Harmonies:</span>
                  </div>
                  <div className="color-swatches-scroll">
                    <button
                      type="button"
                      className={`all-colors-pill ${selectedColor === 'all' ? 'active' : ''}`}
                      onClick={() => setSelectedColor('all')}
                    >
                      All Swatches
                    </button>
                    {availableColors.map((color, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`wardrobe-swatch-chip ${selectedColor.toLowerCase() === color.hex.toLowerCase() ? 'active' : ''}`}
                        style={{ backgroundColor: color.hex }}
                        onClick={() => setSelectedColor(
                          selectedColor.toLowerCase() === color.hex.toLowerCase() ? 'all' : color.hex
                        )}
                        title={`${color.name} (${color.hex})`}
                        aria-label={`Filter by ${color.name}`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Active filters pill list & Reset button */}
            {hasActiveFilters && (
              <div className="active-filters-bar fade-in">
                <span className="active-filter-label">Active Filters:</span>
                <div className="active-filter-pills">
                  {searchQuery && (
                    <span className="active-pill">
                      Search: "{searchQuery}"
                      <X size={12} onClick={() => setSearchQuery('')} className="pill-x" />
                    </span>
                  )}
                  {selectedGenre !== 'all' && (
                    <span className="active-pill">
                      Genre: {selectedGenre}
                      <X size={12} onClick={() => setSelectedGenre('all')} className="pill-x" />
                    </span>
                  )}
                  {selectedTag !== 'all' && (
                    <span className="active-pill">
                      #{selectedTag}
                      <X size={12} onClick={() => setSelectedTag('all')} className="pill-x" />
                    </span>
                  )}
                  {selectedColor !== 'all' && (
                    <span className="active-pill color-pill">
                      <span className="pill-swatch" style={{ backgroundColor: selectedColor }} />
                      Color: {selectedColor}
                      <X size={12} onClick={() => setSelectedColor('all')} className="pill-x" />
                    </span>
                  )}
                  <button 
                    type="button" 
                    className="reset-filters-btn" 
                    onClick={resetAllFilters}
                  >
                    <RotateCcw size={11} />
                    <span>Reset All</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Modal Body */}
        <div className="modal-body wardrobe-modal-body">
          {savedOutfits.length === 0 ? (
            <div className="empty-wardrobe fade-in">
              <span className="empty-icon">✨</span>
              <h4>Your wardrobe is waiting</h4>
              <p>Whenever VogueBot suggests a look you love, click the heart icon on any outfit card to archive it to your personal lookbook.</p>
            </div>
          ) : filteredOutfits.length === 0 ? (
            <div className="empty-wardrobe filter-empty fade-in">
              <span className="empty-icon">🔍</span>
              <h4>No looks match your filters</h4>
              <p>We couldn't find any saved outfits matching your search criteria or tag selections.</p>
              <button 
                type="button" 
                className="btn-primary reset-cta-btn"
                onClick={resetAllFilters}
              >
                <RotateCcw size={14} />
                <span>Clear Active Filters</span>
              </button>
            </div>
          ) : (
            <div className="wardrobe-grid">
              {filteredOutfits.map(outfit => {
                const isBreakdownOpen = expandedBreakdownId === outfit.id;

                return (
                  <div key={outfit.id} className="wardrobe-card glass wardrobe-card-text-only">
                    <div className="wardrobe-card-top">
                      <div className="wardrobe-badges-wrap">
                        <span className="wardrobe-card-category-tag">{outfit.category}</span>
                        {(outfit.budget_badge || outfit.budgetBadge) && (
                          <span className="budget-mini-badge">
                            {outfit.budget_badge || outfit.budgetBadge}
                            {(outfit.estimated_price_inr || outfit.estimatedPriceINR) && (
                              ` • ₹${(outfit.estimated_price_inr || outfit.estimatedPriceINR).toLocaleString('en-IN')}`
                            )}
                          </span>
                        )}
                      </div>
                      <button 
                        className="remove-btn" 
                        onClick={() => onRemoveOutfit(outfit.id)}
                        title="Remove from wardrobe wishlist"
                        aria-label="Remove outfit"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="wardrobe-card-info">
                      <div className="wardrobe-card-title-row">
                        <h5>{outfit.name}</h5>
                      </div>
                      <p className="wardrobe-card-desc">{outfit.description}</p>

                      {/* Mini Color Palette Swatches */}
                      {outfit.palette && outfit.palette.length > 0 && (
                        <div className="wardrobe-mini-palette-wrap">
                          <span className="mini-palette-label">Harmony:</span>
                          <div className="mini-palette">
                            {outfit.palette.map((c, i) => (
                              <span 
                                key={i} 
                                className="mini-swatch" 
                                style={{ backgroundColor: c.hex }} 
                                title={`${c.name} (${c.hex})`} 
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      {outfit.tags && (
                        <div className="wardrobe-card-tags">
                          {outfit.tags.slice(0, 3).map(tag => (
                            <span 
                              key={tag} 
                              className="wardrobe-mini-tag"
                              onClick={() => setSelectedTag(tag)}
                              title={`Filter by #${tag}`}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Expandable breakdown drawer */}
                      {outfit.pieces && (
                        <div className="wardrobe-breakdown-wrapper">
                          <button 
                            type="button" 
                            className="wardrobe-toggle-breakdown"
                            onClick={() => setExpandedBreakdownId(isBreakdownOpen ? null : outfit.id)}
                          >
                            <span>{isBreakdownOpen ? 'Hide Garments' : 'View Garments'}</span>
                            <span className="breakdown-chevron">{isBreakdownOpen ? '▲' : '▼'}</span>
                          </button>

                          {isBreakdownOpen && (
                            <div className="wardrobe-breakdown-details fade-in">
                              <div className="wb-row">
                                <strong>Top:</strong> {outfit.pieces.topwear || 'N/A'}
                              </div>
                              <div className="wb-row">
                                <strong>Bottom:</strong> {outfit.pieces.bottomwear || 'N/A'}
                              </div>
                              <div className="wb-row">
                                <strong>Shoes:</strong> {outfit.pieces.footwear || 'N/A'}
                              </div>
                              <div className="wb-row">
                                <strong>Accents:</strong> {outfit.pieces.accessories || 'N/A'}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="wardrobe-card-actions">
                        <button 
                          type="button"
                          className="wardrobe-action-btn copy-btn"
                          onClick={() => handleCopyLook(outfit)}
                          title="Copy outfit specs to clipboard"
                        >
                          {copiedId === outfit.id ? (
                            <>
                              <Check size={13} className="text-accent-gold" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>Specs</span>
                            </>
                          )}
                        </button>

                        {onSelectLook && (
                          <button 
                            type="button"
                            className="wardrobe-action-btn chat-btn"
                            onClick={() => handleAskInChat(outfit)}
                            title="Ask VogueBot how to style this look"
                          >
                            <MessageSquare size={13} />
                            <span>Style in Chat</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WardrobeModal;
