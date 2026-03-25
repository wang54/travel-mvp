/**
 * 数据库种子脚本
 * 运行方式：npx ts-node --project tsconfig.seed.json scripts/seed.ts
 * 或：node --require tsx/cjs scripts/seed.ts
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// =====================================================================
// 初始化数据库连接
// =====================================================================
const dbDir = path.join(process.cwd(), 'database');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(path.join(dbDir, 'travels.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// =====================================================================
// 第一步：建表（必须在任何 INSERT 之前执行）
// =====================================================================
db.exec(`
  CREATE TABLE IF NOT EXISTS travels (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT    NOT NULL,
    subtitle      TEXT    NOT NULL,
    description   TEXT    NOT NULL,
    cover_image   TEXT    NOT NULL,
    location      TEXT    NOT NULL,
    country       TEXT    NOT NULL,
    budget_level  INTEGER NOT NULL CHECK(budget_level BETWEEN 1 AND 5),
    difficulty    TEXT    NOT NULL CHECK(difficulty IN ('easy','moderate','hard','extreme')),
    best_season   TEXT    NOT NULL,
    duration_days INTEGER NOT NULL,
    rarity_score  INTEGER NOT NULL CHECK(rarity_score BETWEEN 1 AND 100),
    emotion_primary TEXT  NOT NULL,
    status        TEXT    NOT NULL DEFAULT 'published'
                          CHECK(status IN ('published','pending','draft')),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tags (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    type        TEXT NOT NULL CHECK(type IN ('emotion','style','scene','vibe')),
    color       TEXT NOT NULL,
    emoji       TEXT NOT NULL,
    description TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS travel_tags (
    travel_id INTEGER NOT NULL,
    tag_id    INTEGER NOT NULL,
    PRIMARY KEY (travel_id, tag_id),
    FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id)    REFERENCES tags(id)    ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS collections (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT    NOT NULL,
    travel_id  INTEGER NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (travel_id) REFERENCES travels(id) ON DELETE CASCADE,
    UNIQUE(session_id, travel_id)
  );

  CREATE INDEX IF NOT EXISTS idx_travels_status ON travels(status);
  CREATE INDEX IF NOT EXISTS idx_travels_rarity ON travels(rarity_score);
  CREATE INDEX IF NOT EXISTS idx_collections_session ON collections(session_id);
`);
console.log('✅ 数据表初始化完成\n');

// =====================================================================
// 标签种子数据
// =====================================================================
const TAGS = [
  // 情绪类
  { name: '荒芜感',     type: 'emotion', color: '#6B7280', emoji: '🌑', description: '置身于人类痕迹极少的荒芜之地，感受本质的孤独' },
  { name: '悬浮感',     type: 'emotion', color: '#93C5FD', emoji: '🫧', description: '身处边界之地，感觉自己悬浮于现实之外' },
  { name: '末日浪漫',   type: 'emotion', color: '#F87171', emoji: '🔥', description: '废墟之美、消逝之诗，在终结中寻找意义' },
  { name: '孤独共鸣',   type: 'emotion', color: '#A78BFA', emoji: '🫀', description: '深度孤独，却在其中与自我达成和解' },
  { name: '原始震撼',   type: 'emotion', color: '#34D399', emoji: '⚡', description: '被自然的压倒性力量震慑，感受自身的渺小' },
  { name: '时间错位',   type: 'emotion', color: '#FCD34D', emoji: '⏳', description: '仿佛穿越到另一个时代，感受时间的失重' },
  // 风格类
  { name: '反人类',     type: 'style',   color: '#1F2937', emoji: '🚫', description: '刻意远离人群，与主流旅行方式相悖' },
  { name: '极简仪式',   type: 'style',   color: '#E5E7EB', emoji: '◻️', description: '只带最少的东西，用简单的行为制造仪式感' },
  { name: '感官极限',   type: 'style',   color: '#EF4444', emoji: '🌡️', description: '用身体的极限体验来重置感知' },
  // 场景类
  { name: '地球边缘',   type: 'scene',   color: '#1E40AF', emoji: '🌍', description: '物理意义上的世界尽头' },
  { name: '无人之境',   type: 'scene',   color: '#065F46', emoji: '🌿', description: '很少有人涉足的原始之地' },
  { name: '废墟秘境',   type: 'scene',   color: '#78350F', emoji: '🏚️', description: '被遗忘的人类遗址' },
  // 氛围类
  { name: '沉默系',     type: 'vibe',    color: '#374151', emoji: '🔇', description: '用沉默代替嘈杂，听见内心的声音' },
  { name: '仪式感拉满', type: 'vibe',    color: '#D97706', emoji: '🕯️', description: '把日常的小事做成庄严的仪式' },
] as const;

// =====================================================================
// 旅行种子数据（3 条极具反常规、情绪化特征）
// =====================================================================
const TRAVELS = [
  {
    title: '黑沙滩石头收集者',
    subtitle: '把世界的荒芜，装进你的口袋',
    description: `冰岛南岸的黑沙滩叫 Reynisfjara，但你不是来拍照的。

你要做的是：在黎明前独自抵达，在无人的海滩上，用两个小时，只收集石头。

不是任意的石头——你要找那些形状里藏有某种情绪的：一块像皱起的眉头，一块像被压扁的叹号，一块圆得像一个已经结束的句子。

玄武岩被海浪磨了几千年，每一块都哑口无言。你把它们握在手心，感受它们的重量。这是地球在哭泣时留下的产物。

凌晨五点的黑沙滩没有人。只有海浪的节奏，和你蹲在沙砾上挑石头的声音。

你会突然意识到：你在用最古老的方式理解这个星球——弯下腰，用手触摸它。`,
    cover_image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
    location: 'Reynisfjara 黑沙滩',
    country: '冰岛',
    budget_level: 3,
    difficulty: 'easy',
    best_season: '冬季（10月-3月），可见极光',
    duration_days: 2,
    rarity_score: 87,
    emotion_primary: '荒芜感',
    status: 'published',
    tags: ['荒芜感', '沉默系', '极简仪式', '地球边缘'],
  },
  {
    title: '切尔诺贝利的野花',
    subtitle: '在世界最著名的伤口里，看见生命不讲道理地盛开',
    description: `普里皮亚季的教室里，课本还摊开在桌上。1986 年 4 月的某一天，孩子们把书包落在椅子背上，然后再也没有回来。

你进入隔离区不是为了消费灾难。

你要做的是：在向导带领下，找到那栋被遗弃的幼儿园，坐在生锈的旋转木马旁，待够半小时，什么都不做。

然后你会发现一件奇怪的事：废墟里长满了野花。樱花树从停车场的裂缝里拱出来，狐狸在医院的走廊里奔跑，麋鹿用鼻子顶开了核电站的安全门。

大自然用 38 年时间悄悄地否定了一场人类的灾难。

野花不关心辐射。野花不关心历史。野花只是年复一年地在最不该出现的地方，固执地开放。

你离开的时候，会带走一个无法用语言说清楚的东西——某种关于"坚持"的重新理解。`,
    cover_image: 'https://images.unsplash.com/photo-1603916951886-7e6b521ca012?w=800',
    location: '普里皮亚季隔离区',
    country: '乌克兰',
    budget_level: 3,
    difficulty: 'moderate',
    best_season: '春季（4月-5月），野花盛开期',
    duration_days: 3,
    rarity_score: 95,
    emotion_primary: '末日浪漫',
    status: 'published',
    tags: ['末日浪漫', '时间错位', '废墟秘境', '孤独共鸣'],
  },
  {
    title: '死亡谷的盐湖独走',
    subtitle: '把自己放进地球最想杀死你的地方，然后好好活着走出来',
    description: `死亡谷 6 月的气温是 56°C。这不是夸张。

Badwater Basin 是西半球最低点，海拔负 86 米，是一个巨大的白色盐湖。没有树，没有影子，没有手机信号，没有任何东西可以庇护你。

你在日出前两小时出发，独自走进盐湖中心。脚下的盐晶刺穿鞋底，白色的平原向所有方向延伸，没有尽头，和天空粘成一片。

你的目标不是走到哪里——是走到你的大脑彻底安静下来的那一刻。

通常是出发后 40 分钟。汗水把衬衫湿透，太阳开始爬升，热量从地面反弹进你的脸。你的思维会停止产出任何有用的信息。

那一刻，你只是一个正在喘气、正在出汗、正在把一只脚放到另一只脚前面的动物。

城市里所有让你焦虑的东西，在这里都变成了荒唐的笑话。

请带够水。请告知他人你的行程。但也请真的去一次。`,
    cover_image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800',
    location: 'Badwater Basin 盐湖',
    country: '美国',
    budget_level: 2,
    difficulty: 'hard',
    best_season: '冬季（11月-2月），避开致命高温',
    duration_days: 2,
    rarity_score: 78,
    emotion_primary: '原始震撼',
    status: 'published',
    tags: ['原始震撼', '反人类', '感官极限', '无人之境', '沉默系'],
  },
];

// =====================================================================
// 执行插入
// =====================================================================
const insertAllData = db.transaction(() => {
  console.log('🌱 开始插入种子数据...\n');

  // 插入标签
  const insertTag = db.prepare(`
    INSERT OR IGNORE INTO tags (name, type, color, emoji, description)
    VALUES (@name, @type, @color, @emoji, @description)
  `);
  for (const tag of TAGS) {
    insertTag.run(tag);
  }
  console.log(`✅ 插入标签：${TAGS.length} 条`);

  // 获取标签名 -> id 映射
  const tagMap = new Map<string, number>(
    (db.prepare('SELECT id, name FROM tags').all() as { id: number; name: string }[])
      .map(t => [t.name, t.id])
  );

  // 插入旅行和关联标签
  const insertTravel = db.prepare(`
    INSERT INTO travels (
      title, subtitle, description, cover_image, location, country,
      budget_level, difficulty, best_season, duration_days,
      rarity_score, emotion_primary, status
    ) VALUES (
      @title, @subtitle, @description, @cover_image, @location, @country,
      @budget_level, @difficulty, @best_season, @duration_days,
      @rarity_score, @emotion_primary, @status
    )
  `);
  const insertTravelTag = db.prepare(
    'INSERT OR IGNORE INTO travel_tags (travel_id, tag_id) VALUES (?, ?)'
  );

  for (const travel of TRAVELS) {
    const { tags, ...travelData } = travel;
    const result = insertTravel.run(travelData);
    const travelId = result.lastInsertRowid as number;

    for (const tagName of tags) {
      const tagId = tagMap.get(tagName);
      if (tagId) insertTravelTag.run(travelId, tagId);
    }

    console.log(`\n  📍 "${travel.title}"`);
    console.log(`     小众指数：${travel.rarity_score}/100`);
    console.log(`     主情绪：${travel.emotion_primary}`);
    console.log(`     标签：${tags.join(' · ')}`);
  }

  console.log(`\n✅ 插入旅行：${TRAVELS.length} 条`);
});

insertAllData();
console.log('\n🎉 种子数据初始化完成！');
db.close();
