import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'voguebot.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Failed to connect to SQLite database:', err.message);
  } else {
    console.log(`📦 Connected to SQLite database at: ${DB_PATH}`);
  }
});

// Helper for promise-based queries
export const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

export const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const getAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Initialize schema and seed data
export async function initializeDatabase() {
  // 1. Sessions table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. Messages table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      text TEXT NOT NULL,
      user_image TEXT,
      outfit_id TEXT,
      outfit_json TEXT,
      follow_ups_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);

  // 3. Saved Wardrobe table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS wardrobe (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      image TEXT,
      pieces_json TEXT,
      palette_json TEXT,
      tags_json TEXT,
      vibe TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 4. User Preferences table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS preferences (
      id TEXT PRIMARY KEY,
      gender TEXT DEFAULT 'Fluid / All',
      aesthetics_json TEXT,
      palette TEXT DEFAULT 'Monochrome',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 5. Outfits Catalog table
  await runQuery(`
    CREATE TABLE IF NOT EXISTS outfits (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      image TEXT,
      pieces_json TEXT,
      palette_json TEXT,
      tags_json TEXT,
      vibe TEXT,
      styling_notes TEXT
    )
  `);

  // Add column migrations safely
  try {
    await runQuery(`ALTER TABLE preferences ADD COLUMN age_bracket TEXT DEFAULT '20s Young Adult / College (20–29)'`);
  } catch (e) {
    // Column might already exist
  }

  try {
    await runQuery(`ALTER TABLE outfits ADD COLUMN gender TEXT DEFAULT 'unisex'`);
  } catch (e) {}

  try {
    await runQuery(`ALTER TABLE sessions ADD COLUMN context_json TEXT DEFAULT '{}'`);
  } catch (e) {}

  try {
    await runQuery(`ALTER TABLE outfits ADD COLUMN age_brackets_json TEXT DEFAULT '["20s", "30s"]'`);
  } catch (e) {}

  // Seed default preferences if not present
  const existingPref = await getOne(`SELECT id FROM preferences WHERE id = 'default'`);
  if (!existingPref) {
    await runQuery(
      `INSERT INTO preferences (id, gender, age_bracket, aesthetics_json, palette) VALUES (?, ?, ?, ?, ?)`,
      [
        'default',
        'Fluid / All',
        '20s Young Adult / College (20–29)',
        JSON.stringify(['Old Money / Quiet Luxury', 'Nordic Minimalist']),
        'Monochrome (Black, White, Charcoal)'
      ]
    );
  }

  // Synchronize/upsert catalog outfits from outfits_dataset.json
  try {
    const rawCatalogPath = path.join(__dirname, '..', 'src', 'data', 'raw_feed', 'outfits_dataset.json');
    if (fs.existsSync(rawCatalogPath)) {
      const rawCatalog = JSON.parse(fs.readFileSync(rawCatalogPath, 'utf8'));
      for (const item of rawCatalog) {
        await runQuery(
          `INSERT OR REPLACE INTO outfits (id, name, category, gender, age_brackets_json, description, image, pieces_json, palette_json, tags_json, vibe, styling_notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            item.name,
            item.category,
            item.gender || 'unisex',
            JSON.stringify(item.ageBrackets || ['teens', '20s', '30s', '40s-50s', '60s+']),
            item.description,
            item.image,
            JSON.stringify(item.pieces || {}),
            JSON.stringify(item.palette || []),
            JSON.stringify(item.tags || []),
            item.vibe || '',
            item.styling_notes || ''
          ]
        );
      }
      console.log(`✅ Synchronized ${rawCatalog.length} outfits into SQLite database with gender & age metadata.`);
    }
  } catch (e) {
    console.warn('Could not auto-seed outfits from JSON:', e.message);
  }

  console.log('✅ SQLite Schema initialized successfully.');
}

export default db;
