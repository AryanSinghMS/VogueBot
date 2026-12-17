import fs from 'fs';

const cssPath = 'src/App.css';
let css = fs.readFileSync(cssPath, 'utf8');

// 1. Top Header Refinement
css = css.replace(
  /\.top-header\s*\{[\s\S]*?padding:\s*0\s*28px;[\s\S]*?border-bottom:[^;]+;[\s\S]*?\}/,
  `.top-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  z-index: 15;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(11, 15, 23, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}`
);

// 2. Brand Text & Logo
css = css.replace(
  /\.brand-text h1\s*\{[\s\S]*?font-family:\s*var\(--font-editorial\);[\s\S]*?\}/,
  `.brand-text h1 {
  font-family: var(--font-ui);
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #ffffff;
  line-height: 1.1;
}`
);

css = css.replace(
  /\.brand-sub\s*\{[\s\S]*?font-size:\s*10px;[\s\S]*?\}/,
  `.brand-sub {
  font-size: 10px;
  letter-spacing: 0.08em;
  font-weight: 500;
  color: #94a3b8;
  text-transform: uppercase;
}`
);

// 3. Status Indicator
css = css.replace(
  /\.status-indicator\s*\{[\s\S]*?padding:\s*6px\s*14px;[\s\S]*?\}/,
  `.status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: var(--radius-full);
  transition: all 0.2s ease;
}`
);

css = css.replace(
  /\.status-indicator\.connected-backend\s*\{[\s\S]*?box-shadow:[^;]+;[\s\S]*?\}/,
  `.status-indicator.connected-backend {
  background: rgba(16, 185, 129, 0.08);
  border-color: rgba(16, 185, 129, 0.25);
  box-shadow: none;
}`
);

// 4. Sidebar Width & New Chat Button
css = css.replace(
  /\.sidebar\s*\{[\s\S]*?width:\s*310px;[\s\S]*?\}/,
  `.sidebar {
  width: 270px;
  background-color: #0c101a;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  height: 100vh;
  z-index: 30;
  transition: transform var(--transition-smooth);
}`
);

css = css.replace(
  /\.new-chat-btn\s*\{[\s\S]*?padding:\s*12px\s*16px;[\s\S]*?\}/,
  `.new-chat-btn {
  width: 100%;
  background: #ffffff;
  color: #090d14;
  border: none;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  transition: all 0.15s ease;
}`
);

// 5. Welcome Hero Typography
css = css.replace(
  /\.hero-title\s*\{[\s\S]*?font-family:\s*var\(--font-editorial\);[\s\S]*?\}/,
  `.hero-title {
  font-family: var(--font-ui);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
  margin-bottom: 10px;
  color: #ffffff;
}`
);

// 6. User Message Bubble (no heavy gold gradient, clean slate)
css = css.replace(
  /\.message-wrapper\.user \.message-bubble\s*\{[\s\S]*?background:\s*linear-gradient[^\n]+[\s\S]*?\}/,
  `.message-wrapper.user .message-bubble {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-top-right-radius: 4px;
}`
);

// 7. Input Container & Box
css = css.replace(
  /\.input-container\s*\{[\s\S]*?padding:\s*16px\s*36px\s*20px;[\s\S]*?\}/,
  `.input-container {
  padding: 12px 24px 18px;
  max-width: 820px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}`
);

css = css.replace(
  /\.input-box\s*\{[\s\S]*?padding:\s*8px\s*14px\s*8px\s*18px;[\s\S]*?\}/,
  `.input-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 6px 18px;
  border-radius: var(--radius-full);
  background: #111723;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  transition: all 0.2s ease;
}`
);

css = css.replace(
  /\.send-btn\s*\{[\s\S]*?background:\s*linear-gradient[^\n]+[\s\S]*?color:\s*#0d0d11;[\s\S]*?\}/,
  `.send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #ffffff;
  color: #090d14;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}`
);

// 8. Text Card Minimalist & Breakdown Table
css = css.replace(
  /\.text-card-minimalist\s*\{[\s\S]*?max-width:\s*680px;[\s\S]*?\}/,
  `.text-card-minimalist {
  background: #111723;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 22px 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  margin-top: 10px;
  max-width: 720px;
  width: 100%;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s ease, transform 0.2s ease;
}`
);

css = css.replace(
  /\.garment-item-row\s*\{[\s\S]*?align-items:\s*baseline;[\s\S]*?\}/,
  `.garment-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  padding: 7px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  gap: 12px;
}`
);

fs.writeFileSync(cssPath, css, 'utf8');
console.log('✅ Applied minimalist presentation theme to src/App.css successfully!');

