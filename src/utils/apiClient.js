/**
 * VogueBot Full-Stack API Client
 * Connects frontend to Express/FastAPI SQLite backend with automatic
 * health checking and graceful offline fallback to browser localStorage.
 */

const API_BASE = 'http://localhost:5000/api';

class ApiClient {
  constructor() {
    this.isBackendOnline = false;
    this.lastChecked = null;
  }

  async checkHealth() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        this.isBackendOnline = true;
        this.lastChecked = Date.now();
        return { online: true, data };
      }
    } catch {
      // Backend is offline or not started
    }
    this.isBackendOnline = false;
    this.lastChecked = Date.now();
    return { online: false };
  }

  // 1. Sessions
  async getSessions() {
    if (!this.isBackendOnline) return null;
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API getSessions failed, falling back to local:', e);
    }
    return null;
  }

  async createSession(session) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: session.id,
          title: session.title,
          initialMessage: session.messages?.[0]
        })
      });
    } catch (e) {
      console.warn('API createSession error:', e);
    }
  }

  async addMessage(sessionId, message, newTitle = null) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/sessions/${sessionId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...message,
          newTitle
        })
      });
    } catch (e) {
      console.warn('API addMessage error:', e);
    }
  }

  async deleteSession(sessionId) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/sessions/${sessionId}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API deleteSession error:', e);
    }
  }

  // 2. Wardrobe Wishlist
  async getWardrobe() {
    if (!this.isBackendOnline) return null;
    try {
      const res = await fetch(`${API_BASE}/wardrobe`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API getWardrobe error:', e);
    }
    return null;
  }

  async saveWardrobe(outfit) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/wardrobe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(outfit)
      });
    } catch (e) {
      console.warn('API saveWardrobe error:', e);
    }
  }

  async removeWardrobe(outfitId) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/wardrobe/${outfitId}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('API removeWardrobe error:', e);
    }
  }

  // 3. User Style Preferences
  async getPreferences() {
    if (!this.isBackendOnline) return null;
    try {
      const res = await fetch(`${API_BASE}/preferences`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API getPreferences error:', e);
    }
    return null;
  }

  async savePreferences(preferences) {
    if (!this.isBackendOnline) return;
    try {
      await fetch(`${API_BASE}/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preferences)
      });
    } catch (e) {
      console.warn('API savePreferences error:', e);
    }
  }

  // 4. Stylist Chat Inference (Server Endpoint)
  async queryChat(message, preferences = {}, userImage = null, sessionId = null, sessionContext = {}) {
    if (!this.isBackendOnline) return null;
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, preferences, userImage, sessionId, sessionContext })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('API queryChat error:', e);
    }
    return null;
  }
}

export const api = new ApiClient();
