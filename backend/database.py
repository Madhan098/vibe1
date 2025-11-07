import sqlite3
import os
from datetime import datetime
import json

DATABASE_PATH = 'codemind.db'

def get_db():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            google_id TEXT UNIQUE,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            profile_picture TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT UNIQUE NOT NULL,
            experience_level TEXT,
            pathway TEXT,
            style_preferences TEXT,
            coding_stats TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS code_snippets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            title TEXT NOT NULL,
            code TEXT NOT NULL,
            language TEXT DEFAULT 'python',
            category TEXT,
            tags TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS ai_interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            prompt TEXT NOT NULL,
            response TEXT NOT NULL,
            context TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')
    
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_code_snippets_user_id ON code_snippets(user_id)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_ai_interactions_user_id ON ai_interactions(user_id)')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully")

def create_user(google_id, email, name, profile_picture):
    conn = get_db()
    cursor = conn.cursor()
    
    import uuid
    user_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    try:
        cursor.execute(
            'INSERT INTO users (id, google_id, email, name, profile_picture, last_login) VALUES (?, ?, ?, ?, ?, ?)',
            (user_id, google_id, email, name, profile_picture, now)
        )
        conn.commit()
        return get_user_by_id(user_id)
    except sqlite3.IntegrityError:
        conn.rollback()
        return get_user_by_google_id(google_id)
    finally:
        conn.close()

def get_user_by_id(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    conn.close()
    return dict(user) if user else None

def get_user_by_google_id(google_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE google_id = ?', (google_id,))
    user = cursor.fetchone()
    conn.close()
    return dict(user) if user else None

def get_user_by_email(email):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
    user = cursor.fetchone()
    conn.close()
    return dict(user) if user else None

def update_last_login(user_id):
    conn = get_db()
    cursor = conn.cursor()
    now = datetime.utcnow().isoformat()
    cursor.execute('UPDATE users SET last_login = ? WHERE id = ?', (now, user_id))
    conn.commit()
    conn.close()

def get_user_profile(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM user_profiles WHERE user_id = ?', (user_id,))
    profile = cursor.fetchone()
    conn.close()
    
    if profile:
        profile_dict = dict(profile)
        profile_dict['style_preferences'] = json.loads(profile_dict.get('style_preferences') or '{}')
        profile_dict['coding_stats'] = json.loads(profile_dict.get('coding_stats') or '{}')
        return profile_dict
    return None

def create_or_update_profile(user_id, experience_level=None, pathway=None, style_preferences=None, coding_stats=None):
    conn = get_db()
    cursor = conn.cursor()
    
    existing = get_user_profile(user_id)
    now = datetime.utcnow().isoformat()
    
    if existing:
        updates = []
        params = []
        
        if experience_level is not None:
            updates.append('experience_level = ?')
            params.append(experience_level)
        if pathway is not None:
            updates.append('pathway = ?')
            params.append(pathway)
        if style_preferences is not None:
            updates.append('style_preferences = ?')
            params.append(json.dumps(style_preferences))
        if coding_stats is not None:
            updates.append('coding_stats = ?')
            params.append(json.dumps(coding_stats))
        
        if updates:
            updates.append('updated_at = ?')
            params.append(now)
            params.append(user_id)
            
            cursor.execute(
                f"UPDATE user_profiles SET {', '.join(updates)} WHERE user_id = ?",
                params
            )
    else:
        cursor.execute(
            'INSERT INTO user_profiles (user_id, experience_level, pathway, style_preferences, coding_stats) VALUES (?, ?, ?, ?, ?)',
            (user_id, experience_level, pathway, 
             json.dumps(style_preferences or {}),
             json.dumps(coding_stats or {}))
        )
    
    conn.commit()
    conn.close()
    return get_user_profile(user_id)

def save_code_snippet(user_id, title, code, language='python', category=None, tags=None):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute(
        'INSERT INTO code_snippets (user_id, title, code, language, category, tags) VALUES (?, ?, ?, ?, ?, ?)',
        (user_id, title, code, language, category, tags)
    )
    
    snippet_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return snippet_id

def get_user_snippets(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        'SELECT * FROM code_snippets WHERE user_id = ? ORDER BY created_at DESC',
        (user_id,)
    )
    snippets = cursor.fetchall()
    conn.close()
    return [dict(snippet) for snippet in snippets]

def save_ai_interaction(user_id, prompt, response, context=None):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute(
        'INSERT INTO ai_interactions (user_id, prompt, response, context) VALUES (?, ?, ?, ?)',
        (user_id, prompt, response, context)
    )
    
    conn.commit()
    conn.close()
