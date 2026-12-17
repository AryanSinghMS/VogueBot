import { useState } from 'react';
import { X, Play, CheckCircle2, XCircle, RotateCcw, Sparkles, Clock, Target, ArrowRight } from 'lucide-react';
import { runMLInference } from '../utils/voguebotMLEngine';

const UAT_TEST_SUITE = [
  { id: 'UAT-01', cat: 'Occasion Intent', prompt: 'college wear for culture event', expected: 'Subtle Royal Nehru Vest & Chino Set (Festive & Wedding Guest)' },
  { id: 'UAT-02', cat: 'Typo Tolerance', prompt: 'cuture college wear', expected: 'Maps "cuture" to Cultural/Festive Intent' },
  { id: 'UAT-03', cat: 'Men Placement', prompt: 'campus placement interview outfit for men', expected: 'Savile Row Tailored Navy Suit (Modern Office)' },
  { id: 'UAT-04', cat: 'Women Placement', prompt: 'college placement interview outfit for women', expected: 'The Smart Ambition Minimalist Set (Corporate Interview)' },
  { id: 'UAT-05', cat: 'Campus Casual', prompt: 'regular daily college classes casual denim', expected: 'Campus Relaxed Knit & Denim (College Casual)' },
  { id: 'UAT-06', cat: 'Party Glamour', prompt: 'college farewell party glam outfit', expected: 'Midnight Peak-Lapel Tuxedo (Party Glamour)' },
  { id: 'UAT-07', cat: 'Traditional Day', prompt: 'traditional day outfit in university campus', expected: 'Modern Royal Indowestern Bandhgala (Festive & Wedding)' },
  { id: 'UAT-08', cat: 'Sunday Brunch', prompt: 'outdoor sunday brunch aesthetic with friends', expected: 'Linen Riviera & Cashmere Knit (Casual Chic)' },
  { id: 'UAT-09', cat: 'Resort Vacation', prompt: 'amalfi coast summer holiday beach vacation', expected: 'Amalfi Coast Riviera Linen (Resort & Vacation)' },
  { id: 'UAT-10', cat: 'Executive Office', prompt: 'formal corporate boardroom presentation for executive', expected: 'Savile Row Tailored Navy Suit (Modern Office)' },
  { id: 'UAT-11', cat: 'Budget Student', prompt: 'budget friendly student outfit under 2000', expected: 'Budget Tier (< ₹2,500 INR)' },
  { id: 'UAT-12', cat: 'Luxury Gala', prompt: 'luxury designer black tie gala tuxedo over 6000', expected: 'Luxury Tier (₹6,000+ INR)' },
  { id: 'UAT-13', cat: 'Mid-Range Date', prompt: 'smart mid range date night outfit around 3500', expected: 'Smart Mid-Range Tier (₹2,500 – ₹5,999 INR)' },
  { id: 'UAT-14', cat: 'Budget Interview', prompt: 'affordable interview outfit for college student', expected: 'The Smart Ambition Minimalist Set' },
  { id: 'UAT-15', cat: 'Budget Wedding', prompt: 'pocket friendly wedding guest kurta under 2500', expected: 'Subtle Royal Nehru Vest (₹2,299 Budget Pick)' },
  { id: 'UAT-16', cat: 'Hourglass Body', prompt: 'evening cocktail party look for hourglass body type', expected: 'Flattering for Hourglass Curves' },
  { id: 'UAT-17', cat: 'Pear Silhouette', prompt: 'flattering outfit for pear shape triangle hips', expected: 'Flattering for Pear Frame' },
  { id: 'UAT-18', cat: 'Petite Frame', prompt: 'interview formal outfit for petite small frame 5 feet', expected: 'Petite Monochromatic Elongation' },
  { id: 'UAT-19', cat: 'Inverted Triangle', prompt: 'streetwear look for inverted triangle broad athletic shoulders', expected: 'Inverted Triangle Shoulder Softening' },
  { id: 'UAT-20', cat: 'Rectangle Frame', prompt: 'vintage academia outfit for rectangle slender silhouette', expected: 'Rectangle Textured Layering' },
  { id: 'UAT-21', cat: 'Plus-Size Curvy', prompt: 'festive ethnic celebration outfit for plus size curvy frame', expected: 'Plus-Size Fluid Drape' },
  { id: 'UAT-22', cat: 'Warm Undertone', prompt: 'festive outfit for warm skin undertone with golden palette', expected: 'Warm Undertone & Golden Palette' },
  { id: 'UAT-23', cat: 'Cool Undertone', prompt: 'evening cocktail party for cool skin undertone jewel tones', expected: 'Cool Undertone & Jewel Tones' },
  { id: 'UAT-24', cat: 'Neutral Undertone', prompt: 'minimalist brunch look for neutral skin undertone complexion', expected: 'Neutral Undertone & Balanced Pastels' },
  { id: 'UAT-25', cat: 'Multi-Turn Turn 2', prompt: 'Cultural Fest → Hourglass body type follow-up', expected: 'Retains Cultural Fest + Adds Hourglass Body Flattery', isMultiTurn: true, turns: ['I need an outfit for college cultural festival', 'Can you recommend something for an hourglass body type?'] },
  { id: 'UAT-26', cat: 'Multi-Turn Turn 2', prompt: 'Placement Interview → Budget under 2500 follow-up', expected: 'Retains Interview + Adds Budget Constraint', isMultiTurn: true, turns: ['Formal campus placement job interview', 'Keep it budget friendly under 2500'] }
];

const UATBenchmarkModal = ({ isOpen, onClose, onTestPromptInChat }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);

  if (!isOpen) return null;

  const handleRunBenchmarks = () => {
    setIsRunning(true);
    setResults([]);
    setSummary(null);

    const testResults = [];
    const startTime = Date.now();

    UAT_TEST_SUITE.forEach((test, idx) => {
      let finalRes = null;
      const tStart = performance.now();

      if (test.isMultiTurn) {
        let cumulativeContext = {};
        test.turns.forEach(t => {
          finalRes = runMLInference(t, {}, null, cumulativeContext);
          cumulativeContext = finalRes.sessionContext || {};
        });
      } else {
        finalRes = runMLInference(test.prompt, {});
      }

      const tLatency = (performance.now() - tStart).toFixed(1);

      // Validation logic
      let passed = true;
      if (test.id === 'UAT-01') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'ethnic_festive' &&
                 !finalRes.outfit.category.toLowerCase().includes('campus casual');
      } else if (test.id === 'UAT-02') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'ethnic_festive';
      } else if (test.id === 'UAT-03') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'interview_corporate' && finalRes.outfit.gender === 'men';
      } else if (test.id === 'UAT-04') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'interview_corporate' && finalRes.outfit.gender === 'women';
      } else if (test.id === 'UAT-05') {
        passed = finalRes.outfit.category.toLowerCase().includes('college') || finalRes.outfit.category.toLowerCase().includes('casual');
      } else if (test.id === 'UAT-06') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'party_cocktail';
      } else if (test.id === 'UAT-07') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'ethnic_festive';
      } else if (test.id === 'UAT-08') {
        passed = finalRes.outfit.category.toLowerCase().includes('brunch') || finalRes.outfit.category.toLowerCase().includes('casual chic');
      } else if (test.id === 'UAT-09') {
        passed = finalRes.outfit.category.toLowerCase().includes('resort') || finalRes.outfit.category.toLowerCase().includes('vacation');
      } else if (test.id === 'UAT-10') {
        passed = finalRes.outfit.category.toLowerCase().includes('corporate') || finalRes.outfit.category.toLowerCase().includes('office');
      } else if (test.id === 'UAT-11') {
        passed = finalRes.demographics.budget === 'budget_friendly';
      } else if (test.id === 'UAT-12') {
        passed = finalRes.demographics.budget === 'luxury';
      } else if (test.id === 'UAT-13') {
        passed = finalRes.demographics.budget === 'mid_range';
      } else if (test.id === 'UAT-14') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'interview_corporate';
      } else if (test.id === 'UAT-15') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'ethnic_festive' && finalRes.outfit.estimated_price_inr <= 2500;
      } else if (test.id === 'UAT-16') {
        passed = finalRes.demographics.bodyType === 'Hourglass';
      } else if (test.id === 'UAT-17') {
        passed = finalRes.demographics.bodyType === 'Pear';
      } else if (test.id === 'UAT-18') {
        passed = finalRes.demographics.bodyType === 'Petite';
      } else if (test.id === 'UAT-19') {
        passed = finalRes.demographics.bodyType === 'Inverted Triangle';
      } else if (test.id === 'UAT-20') {
        passed = finalRes.demographics.bodyType === 'Rectangle';
      } else if (test.id === 'UAT-21') {
        passed = finalRes.demographics.bodyType === 'Plus-Size';
      } else if (test.id === 'UAT-22') {
        passed = finalRes.demographics.skinUndertone === 'warm';
      } else if (test.id === 'UAT-23') {
        passed = finalRes.demographics.skinUndertone === 'cool';
      } else if (test.id === 'UAT-24') {
        passed = finalRes.demographics.skinUndertone === 'neutral';
      } else if (test.id === 'UAT-25') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'ethnic_festive' && finalRes.demographics.bodyType === 'Hourglass';
      } else if (test.id === 'UAT-26') {
        passed = finalRes.demographics.occasion?.detectedOccasion === 'interview_corporate' && finalRes.demographics.budget === 'budget_friendly';
      }

      testResults.push({
        ...test,
        passed,
        outfitName: finalRes.outfit.name,
        category: finalRes.outfit.category,
        latency: tLatency
      });
    });

    const totalDuration = Date.now() - startTime;
    const passedCount = testResults.filter(t => t.passed).length;

    setTimeout(() => {
      setResults(testResults);
      setSummary({
        total: testResults.length,
        passed: passedCount,
        failed: testResults.length - passedCount,
        passRate: ((passedCount / testResults.length) * 100).toFixed(1),
        durationMs: totalDuration,
        avgLatencyMs: (totalDuration / testResults.length).toFixed(1)
      });
      setIsRunning(false);
    }, 400);
  };

  return (
    <div className="modal-backdrop fade-in" onClick={onClose}>
      <div className="modal-content uat-modal glass" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Target size={18} className="text-accent-gold" />
            <div>
              <h3>User Acceptance Testing (UAT) Benchmark Suite</h3>
              <p className="modal-subheading">26 automated multi-criteria test benchmarks covering Occasion Intent, Demographics, Budgets, Body Types, Skin Undertones, and Multi-turn Session Memory.</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Action Controls & Summary Banner */}
        <div className="uat-controls-bar">
          <button 
            type="button" 
            className="run-uat-btn" 
            onClick={handleRunBenchmarks}
            disabled={isRunning}
          >
            {isRunning ? (
              <>
                <RotateCcw size={14} className="spin-animation" />
                <span>Executing 26 Benchmarks...</span>
              </>
            ) : (
              <>
                <Play size={14} fill="currentColor" />
                <span>Run All 26 UAT Benchmarks</span>
              </>
            )}
          </button>

          {summary && (
            <div className="uat-summary-pills">
              <span className="summary-pill pill-pass">
                ✅ {summary.passed} / {summary.total} Passed ({summary.passRate}%)
              </span>
              <span className="summary-pill pill-time">
                <Clock size={12} /> {summary.durationMs}ms ({summary.avgLatencyMs}ms / test)
              </span>
            </div>
          )}
        </div>

        {/* Test Cases Table */}
        <div className="modal-body uat-modal-body">
          {results.length === 0 && !isRunning && (
            <div className="empty-uat-prompt">
              <Sparkles size={36} className="text-accent-gold" />
              <p className="empty-uat-title">Ready to Benchmark Stylist Accuracy</p>
              <p className="empty-uat-desc">Click "Run All 26 UAT Benchmarks" to evaluate the recommendation engine across all 26 edge cases and multi-turn session queries.</p>
            </div>
          )}

          {results.length > 0 && (
            <div className="uat-results-table-wrap">
              <table className="uat-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>ID</th>
                    <th>Category</th>
                    <th>Input Styling Prompt</th>
                    <th>Engine Outcome</th>
                    <th>Latency</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className={r.passed ? 'row-pass' : 'row-fail'}>
                      <td className="status-cell">
                        {r.passed ? (
                          <span className="badge-pass"><CheckCircle2 size={13} /> PASS</span>
                        ) : (
                          <span className="badge-fail"><XCircle size={13} /> FAIL</span>
                        )}
                      </td>
                      <td className="code-cell">{r.id}</td>
                      <td className="category-cell">{r.cat}</td>
                      <td className="prompt-cell">"{r.prompt}"</td>
                      <td className="outcome-cell">
                        <strong>{r.outfitName}</strong>
                        <span className="sub-cat">({r.category})</span>
                      </td>
                      <td className="latency-cell">{r.latency}ms</td>
                      <td className="action-cell">
                        {onTestPromptInChat && (
                          <button
                            type="button"
                            className="test-chat-btn"
                            onClick={() => {
                              onTestPromptInChat(r.isMultiTurn ? r.turns[0] : r.prompt);
                              onClose();
                            }}
                            title="Send this prompt in chat"
                          >
                            Test <ArrowRight size={11} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UATBenchmarkModal;

