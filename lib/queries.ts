import { getDatabase } from './db';
import type { Travel, Tag, TravelWithTags } from '@/types';

const db = getDatabase();

// ==================== 标签相关 ====================

export function createTag(tag: Omit<Tag, 'id' | 'created_at'>): number {
  const stmt = db.prepare(`
    INSERT INTO tags (name, type, color, emoji, description)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(tag.name, tag.type, tag.color, tag.emoji, tag.description);
  return result.lastInsertRowid as number;
}

export function getAllTags(): Tag[] {
  const stmt = db.prepare('SELECT * FROM tags ORDER BY name');
  return stmt.all() as Tag[];
}

export function getTagById(id: number): Tag | undefined {
  const stmt = db.prepare('SELECT * FROM tags WHERE id = ?');
  return stmt.get(id) as Tag | undefined;
}

// ==================== 旅行项目相关 ====================

export function createTravel(travel: Omit<Travel, 'id' | 'created_at' | 'updated_at'>): number {
  const stmt = db.prepare(`
    INSERT INTO travels (
      title, subtitle, description, cover_image, location, country,
      budget_level, difficulty, best_season, duration_days,
      rarity_score, emotion_primary, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    travel.title,
    travel.subtitle,
    travel.description,
    travel.cover_image,
    travel.location,
    travel.country,
    travel.budget_level,
    travel.difficulty,
    travel.best_season,
    travel.duration_days,
    travel.rarity_score,
    travel.emotion_primary,
    travel.status
  );
  return result.lastInsertRowid as number;
}

export function getAllTravels(status: 'published' | 'all' = 'published'): Travel[] {
  const query = status === 'all'
    ? 'SELECT * FROM travels ORDER BY created_at DESC'
    : 'SELECT * FROM travels WHERE status = ? ORDER BY created_at DESC';

  const stmt = db.prepare(query);
  return status === 'all' ? stmt.all() as Travel[] : stmt.all('published') as Travel[];
}

/**
 * 获取旅行列表，同时附带每条旅行的 tags。
 * 使用单次 JOIN 查询避免 N+1 问题，再在内存中聚合。
 */
export function getAllTravelsWithTags(status: 'published' | 'all' = 'published'): TravelWithTags[] {
  const whereClause = status === 'all' ? '' : `WHERE t.status = 'published'`;

  const rows = db.prepare(`
    SELECT
      t.*,
      tg.id         AS tag_id,
      tg.name       AS tag_name,
      tg.type       AS tag_type,
      tg.color      AS tag_color,
      tg.emoji      AS tag_emoji,
      tg.description AS tag_description,
      tg.created_at AS tag_created_at
    FROM travels t
    LEFT JOIN travel_tags tt ON tt.travel_id = t.id
    LEFT JOIN tags tg ON tg.id = tt.tag_id
    ${whereClause}
    ORDER BY t.created_at DESC, tg.id ASC
  `).all() as (Travel & {
    tag_id: number | null;
    tag_name: string | null;
    tag_type: string | null;
    tag_color: string | null;
    tag_emoji: string | null;
    tag_description: string | null;
    tag_created_at: string | null;
  })[];

  // 聚合：将扁平的 JOIN 结果按 travel.id 分组
  const travelMap = new Map<number, TravelWithTags>();

  for (const row of rows) {
    if (!travelMap.has(row.id)) {
      const { tag_id, tag_name, tag_type, tag_color, tag_emoji, tag_description, tag_created_at, ...travelFields } = row;
      travelMap.set(row.id, { ...travelFields, tags: [] });
    }
    // 有关联标签才追加（LEFT JOIN 可能返回 null）
    if (row.tag_id !== null) {
      travelMap.get(row.id)!.tags.push({
        id: row.tag_id,
        name: row.tag_name!,
        type: row.tag_type as Tag['type'],
        color: row.tag_color!,
        emoji: row.tag_emoji!,
        description: row.tag_description!,
        created_at: row.tag_created_at!,
      });
    }
  }

  return Array.from(travelMap.values());
}

export function getTravelById(id: number): Travel | undefined {
  const stmt = db.prepare('SELECT * FROM travels WHERE id = ?');
  return stmt.get(id) as Travel | undefined;
}

export function getTravelWithTags(id: number): TravelWithTags | undefined {
  const travel = getTravelById(id);
  if (!travel) return undefined;

  const tags = getTravelTags(id);
  return { ...travel, tags };
}

// ==================== 旅行-标签关联 ====================

export function addTagToTravel(travelId: number, tagId: number): void {
  const stmt = db.prepare('INSERT OR IGNORE INTO travel_tags (travel_id, tag_id) VALUES (?, ?)');
  stmt.run(travelId, tagId);
}

export function getTravelTags(travelId: number): Tag[] {
  const stmt = db.prepare(`
    SELECT t.* FROM tags t
    INNER JOIN travel_tags tt ON t.id = tt.tag_id
    WHERE tt.travel_id = ?
  `);
  return stmt.all(travelId) as Tag[];
}

// ==================== 收藏相关 ====================

export function addToCollection(sessionId: string, travelId: number): void {
  const stmt = db.prepare('INSERT OR IGNORE INTO collections (session_id, travel_id) VALUES (?, ?)');
  stmt.run(sessionId, travelId);
}

export function removeFromCollection(sessionId: string, travelId: number): void {
  const stmt = db.prepare('DELETE FROM collections WHERE session_id = ? AND travel_id = ?');
  stmt.run(sessionId, travelId);
}

export function getCollections(sessionId: string): Travel[] {
  const stmt = db.prepare(`
    SELECT t.* FROM travels t
    INNER JOIN collections c ON t.id = c.travel_id
    WHERE c.session_id = ?
    ORDER BY c.created_at DESC
  `);
  return stmt.all(sessionId) as Travel[];
}

export function isInCollection(sessionId: string, travelId: number): boolean {
  const stmt = db.prepare('SELECT 1 FROM collections WHERE session_id = ? AND travel_id = ?');
  return stmt.get(sessionId, travelId) !== undefined;
}
