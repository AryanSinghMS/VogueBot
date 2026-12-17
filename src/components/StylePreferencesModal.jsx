import { useState } from 'react';
import { X, Sliders, Check, Sparkles, Key, Cpu, CheckCircle2, AlertCircle, User, Calendar, Wallet, HeartHandshake } from 'lucide-react';
import { BODY_TYPES, BUDGET_TIERS } from '../data/fashionCatalog';

const AESTHETIC_OPTIONS = [
  'Old Money / Quiet Luxury',
  'Streetwear & Casual',
  'Nordic Minimalist',
  'Dark Academia',
  'Y2K Cyber Chic',
  'Royal Festive & Ethnic',
  'Amalfi Coast Resort',
  'Modern Monochrome'
];

const SKIN_UNDERTONES = [
  { id: 'warm', label: 'Warm Undertone', icon: '☀️', hint: 'Golden, peach, yellow undertones; greenish veins', bestPalette: 'Gold, Mustard, Rust, Olive, Cream, Earthy' },
  { id: 'cool', label: 'Cool Undertone', icon: '❄️', hint: 'Pink, blue, rosy undertones; bluish/purple veins', bestPalette: 'Emerald, Sapphire, Ruby, Crisp White, Charcoal' },
  { id: 'neutral', label: 'Neutral Undertone', icon: '⚖️', hint: 'Balanced mix; both silver & gold jewelry flatter', bestPalette: 'Dusty Rose, Jade, Muted Teal, Soft Taupe, Mauve' }
];

const SIMPLE_AGE_BRACKETS = [
  { id: 'teens', label: 'Teens & Gen-Z (15–19)' },
  { id: '20s', label: '20s College & Young Adult (20–29)' },
  { id: '30s', label: '30s–40s Prime Professional (30–49)' },
  { id: '50s+', label: '50s+ Mature & Classic (50+)' }
];

const AI_MODELS = [
  { id: 'openai/gpt-4o-mini', name: 'OpenAI GPT-4o Mini (Default)' },
  { id: 'google/gemini-2.0-flash-001', name: 'Google Gemini 2.0 Flash' },
  { id: 'anthropic/claude-3.5-haiku', name: 'Anthropic Claude 3.5 Haiku' }
];

const StylePreferencesModal = ({ isOpen, onClose, preferences, onSavePreferences }) => {
  const [selectedGender, setSelectedGender] = useState(preferences.gender || 'Fluid / All');
  const [selectedAgeBracket, setSelectedAgeBracket] = useState(preferences.ageBracket || '20s College & Young Adult (20–29)');
  const [selectedBudget, setSelectedBudget] = useState(preferences.budget || preferences.budget_tier || 'all');
  const [selectedBodyType, setSelectedBodyType] = useState(preferences.bodyType || preferences.body_type || 'Hourglass');
  const [selectedUndertone, setSelectedUndertone] = useState(preferences.skinUndertone || 'warm');
  const [selectedAesthetics, setSelectedAesthetics] = useState(preferences.aesthetics || ['Old Money / Quiet Luxury', 'Nordic Minimalist']);
  const [apiKey, setApiKey] = useState(preferences.apiKey || '');
  const [selectedModel, setSelectedModel] = useState(preferences.model || 'openai/gpt-4o-mini');
  const [testStatus, setTestStatus] = useState(null);

  if (!isOpen) return null;

  const toggleAesthetic = (item) => {
    if (selectedAesthetics.includes(item)) {
      setSelectedAesthetics(selectedAesthetics.filter(a => a !== item));
    } else {
      setSelectedAesthetics([...selectedAesthetics, item]);
    }
  };

  const handleTestKey = async () => {
    setTestStatus('testing');
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [{ role: 'user', content: 'Ping' }],
          max_tokens: 5
        })
      });
      if (res.ok) setTestStatus('success');
      else setTestStatus('error');
    } catch {
      setTestStatus('error');
    }
    setTimeout(() => setTestStatus(null), 3500);
  };

  const handleSave = () => {
    onSavePreferences({
      gender: selectedGender,
      ageBracket: selectedAgeBracket,
      budget: selectedBudget,
      bodyType: selectedBodyType,
      skinUndertone: selectedUndertone,
      aesthetics: selectedAesthetics,
      apiKey: apiKey.trim(),
      model: selectedModel
    });
    onClose();
  };

  return (
    <div className="modal-backdrop fade-in" onClick={onClose}>
      <div className="modal-content preferences-modal glass" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Sliders size={18} className="text-accent-gold" />
            <div>
              <h3>Style Profile & Budget Persona</h3>
              <p className="modal-subheading">Personalize recommendations for your body silhouette, budget, and demographic stage.</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body simplified-modal-body">
          {/* 1. Gender Silhouette */}
          <div className="pref-section">
            <div className="pref-label-with-icon">
              <User size={14} className="text-accent-gold" />
              <label className="pref-label">Gender Silhouette Focus</label>
            </div>
            <div className="gender-selector compact-selector">
              {["Men's Tailoring", "Women's Fashion", 'Fluid / All'].map(g => (
                <button
                  key={g}
                  type="button"
                  className={`gender-btn ${selectedGender === g ? 'active' : ''}`}
                  onClick={() => setSelectedGender(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Simplified Age Bracket */}
          <div className="pref-section">
            <div className="pref-label-with-icon">
              <Calendar size={14} className="text-accent-gold" />
              <label className="pref-label">Age Bracket</label>
            </div>
            <div className="simple-pills-grid">
              {SIMPLE_AGE_BRACKETS.map(opt => {
                const isSelected = selectedAgeBracket.includes(opt.id) || selectedAgeBracket === opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`simple-pill-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedAgeBracket(opt.label)}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={14} className="text-accent-gold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Body Silhouette Fit (Direct Problem Statement Focus) */}
          <div className="pref-section">
            <div className="pref-label-with-icon">
              <HeartHandshake size={14} className="text-accent-gold" />
              <label className="pref-label">Body Silhouette (Flattering Cuts)</label>
            </div>
            <div className="body-types-grid">
              {BODY_TYPES.map(bt => {
                const isSelected = selectedBodyType.toLowerCase().includes(bt.id) || selectedBodyType === bt.label;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    className={`body-type-card ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedBodyType(bt.label)}
                  >
                    <span className="body-type-icon">{bt.icon}</span>
                    <div className="body-type-info">
                      <span className="body-type-title">{bt.label}</span>
                      <span className="body-type-desc">{bt.hint}</span>
                    </div>
                    {isSelected && <Check size={14} className="text-accent-gold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Budget Target Bracket (Direct Problem Statement Focus) */}
          <div className="pref-section">
            <div className="pref-label-with-icon">
              <Wallet size={14} className="text-accent-gold" />
              <label className="pref-label">Shopping Budget Target</label>
            </div>
            <div className="budget-tiers-grid">
              {BUDGET_TIERS.map(b => {
                const isSelected = selectedBudget === b.id || selectedBudget === b.label;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`budget-tier-card ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedBudget(b.id)}
                  >
                    <div className="budget-tier-info">
                      <span className="budget-tier-title">{b.label}</span>
                      <span className="budget-tier-desc">{b.hint}</span>
                    </div>
                    {isSelected && <Check size={14} className="text-emerald" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Skin Undertone & Color Harmonization */}
          <div className="pref-section">
            <div className="pref-label-with-icon">
              <Sparkles size={14} className="text-accent-gold" />
              <label className="pref-label">Skin Undertone & Color Harmonization</label>
            </div>
            <div className="undertone-grid">
              {SKIN_UNDERTONES.map(u => {
                const isSelected = selectedUndertone === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`undertone-card ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedUndertone(u.id)}
                  >
                    <span className="undertone-icon">{u.icon}</span>
                    <div className="undertone-info">
                      <span className="undertone-title">{u.label}</span>
                      <span className="undertone-desc">{u.hint}</span>
                      <span className="undertone-palette-sample">Best: {u.bestPalette}</span>
                    </div>
                    {isSelected && <Check size={14} className="text-accent-gold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Favored Aesthetics */}
          <div className="pref-section">
            <label className="pref-label">Favored Aesthetics</label>
            <div className="aesthetics-grid compact-aesthetics">
              {AESTHETIC_OPTIONS.map(aes => {
                const active = selectedAesthetics.includes(aes);
                return (
                  <button
                    key={aes}
                    type="button"
                    className={`aesthetic-chip ${active ? 'active' : ''}`}
                    onClick={() => toggleAesthetic(aes)}
                  >
                    <span>{aes}</span>
                    {active && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. AI Model Engine Settings (Compact) */}
          <div className="pref-section ai-config-card glass">
            <div className="ai-config-header">
              <div className="ai-config-title">
                <Sparkles size={14} className="text-accent-gold" />
                <span className="pref-label">AI Engine</span>
              </div>
              <span className="live-ai-badge">Active</span>
            </div>

            <div className="ai-field-group">
              <div className="api-key-input-wrap">
                <input
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="Gemini, Groq, OpenRouter, or OpenAI Key (Optional)"
                  className="ai-api-input"
                />
                <button
                  type="button"
                  className={`test-key-btn ${testStatus || ''}`}
                  onClick={handleTestKey}
                  disabled={testStatus === 'testing'}
                >
                  {testStatus === 'testing' && 'Testing...'}
                  {testStatus === 'success' && <><CheckCircle2 size={12} /> OK</>}
                  {testStatus === 'error' && <><AlertCircle size={12} /> Fail</>}
                  {!testStatus && 'Test'}
                </button>
              </div>
            </div>

            <div className="ai-field-group" style={{ marginTop: '8px' }}>
              <select
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value)}
                className="ai-model-select"
              >
                {AI_MODELS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button className="save-pref-btn" onClick={handleSave}>
              Save Styling Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StylePreferencesModal;
