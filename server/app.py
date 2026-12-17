import os
import json
import sqlite3
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

DB_PATH = os.path.join(os.path.dirname(__file__), "voguebot.db")

app = FastAPI(
    title="VogueBot Stylist API",
    description="Full-stack REST API for VogueBot AI Fashion & Styling Assistant with SQLite persistence.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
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
                FOREIGN KEY (session_id) REFERENCES sessions(id)
            )
        """)
        conn.execute("""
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
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS preferences (
                id TEXT PRIMARY KEY,
                gender TEXT DEFAULT 'Fluid / All',
                aesthetics_json TEXT,
                palette TEXT DEFAULT 'Monochrome',
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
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
        """)
        conn.commit()

init_db()

@app.get("/api/health")
def health_check():
    with get_db() as conn:
        sessions = conn.execute("SELECT COUNT(*) as c FROM sessions").fetchone()["c"]
        wardrobe = conn.execute("SELECT COUNT(*) as c FROM wardrobe").fetchone()["c"]
        outfits = conn.execute("SELECT COUNT(*) as c FROM outfits").fetchone()["c"]
    return {
        "status": "online",
        "service": "VogueBot FastAPI Backend",
        "database": "SQLite 3",
        "stats": {
            "totalSessions": sessions,
            "savedWardrobe": wardrobe,
            "catalogOutfits": outfits
        }
    }

@app.get("/api/outfits")
def list_outfits(category: Optional[str] = None, search: Optional[str] = None):
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM outfits").fetchall()
    outfits = []
    for r in rows:
        o = dict(r)
        o["pieces"] = json.loads(o.get("pieces_json") or "{}")
        o["palette"] = json.loads(o.get("palette_json") or "[]")
        o["tags"] = json.loads(o.get("tags_json") or "[]")
        if category and category != "all" and o["category"] != category:
            continue
        if search:
            q = search.lower()
            if q not in o["name"].lower() and q not in o["description"].lower():
                continue
        outfits.append(o)
    return outfits

@app.get("/api/wardrobe")
def get_wardrobe():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM wardrobe ORDER BY created_at DESC").fetchall()
    wardrobe = []
    for r in rows:
        w = dict(r)
        w["pieces"] = json.loads(w.get("pieces_json") or "{}")
        w["palette"] = json.loads(w.get("palette_json") or "[]")
        w["tags"] = json.loads(w.get("tags_json") or "[]")
        wardrobe.append(w)
    return wardrobe

@app.post("/api/wardrobe")
def save_wardrobe(outfit: Dict[str, Any]):
    with get_db() as conn:
        conn.execute("""
            INSERT OR REPLACE INTO wardrobe (id, name, category, description, image, pieces_json, palette_json, tags_json, vibe)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            outfit["id"],
            outfit["name"],
            outfit.get("category", "General"),
            outfit.get("description", ""),
            outfit.get("image", ""),
            json.dumps(outfit.get("pieces", {})),
            json.dumps(outfit.get("palette", [])),
            json.dumps(outfit.get("tags", [])),
            outfit.get("vibe", "")
        ))
        conn.commit()
    return {"success": True, "id": outfit["id"]}

@app.delete("/api/wardrobe/{outfit_id}")
def remove_wardrobe(outfit_id: str):
    with get_db() as conn:
        conn.execute("DELETE FROM wardrobe WHERE id = ?", (outfit_id,))
        conn.commit()
    return {"success": True, "id": outfit_id}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=5000, reload=True)
