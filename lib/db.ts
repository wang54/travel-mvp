import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// 确保 database 目录存在
const dbDir = path.join(process.cwd(), 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'travels.db');

// 创建数据库连接（单例模式）
let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL'); // 性能优化
    initializeDatabase(db);
  }
  return db;
}

// 初始化数据库表结构
function initializeDatabase(database: Database.Database) {
  // 创建 travels 表
  database.exec(`
    CREATE TABLE IF NOT EXISTS travels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      location TEXT NOT NULL,
      country TEXT NOT NULL,
      budget_level INTEGER NOT NULL CHECK(budget_level BETWEEN 1 AND 5),
      difficulty TEXT NOT NULL CHECK(difficulty IN ('easy', 'moderate', 'hard', 'extreme')),
      best_season TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      rarity_score INTEGER NOT NULL CHECK(rarity_score BETWEEN 1 AND 100),
      emotion_primary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published', 'pending', 'draft')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 创建 tags 表
  database.exec(`
    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL CHECK(type IN ('emotion', 'style', 'scene', 'vibe')),
      color TEXT NOT NULL,
      emoji TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 创建 travel_tags 关联表
  database.exec(`
    CREATE TABLE IF NOT EXISTS travel_tags (
      travel_id INTEGER NOT NULL,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (travel_id, tag_id),
      FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);

  // 创建 collections 表
  database.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      travel_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE,
      UNIQUE(session_id, travel_id)
    );
  `);

  // 创建索引优化查询
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_travels_status ON travels(status);
    CREATE INDEX IF NOT EXISTS idx_travels_rarity ON travels(rarity_score);
    CREATE INDEX IF NOT EXISTS idx_collections_session ON collections(session_id);
  `);
}

// 关闭数据库连接
export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}
