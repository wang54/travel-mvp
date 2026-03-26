# 100种不可思议旅行

> **世界太吵，我们去没有人认识的地方。**

这不是一个旅游攻略网站，也不是又一个"网红打卡地"清单。这是一场对抗同质化旅行的实验——我们用情绪标签、稀有度评分和反常规叙事，重新定义"值得去的地方"。

当所有人都在追逐同一片海滩、同一座古城时，我们选择记录那些被忽略的角落：切尔诺贝利的野花、死亡谷的盐湖独走、黑沙滩的石头收集者。每一段旅程都是一次情绪的投射，每一个目的地都是一种生活方式的隐喻。

**这是给那些"不想活得像别人"的人准备的旅行清单。**
<img width="1654" height="1140" alt="图片" src="https://github.com/user-attachments/assets/f1ae74e6-731a-4578-9129-2efaeaebc79c" />

---

## 🎯 项目定位

- **反主流旅行哲学**：拒绝"必去景点"，拥抱小众、荒诞、边缘化的体验
- **情绪驱动发现**：不按地理分类，而是用"孤独"、"治愈"、"荒诞"等情绪标签组织内容
- **极致视觉沉浸**：暗黑模式 + 瀑布流 + 高质量封面图，让每次浏览都像翻阅一本独立杂志

---

## 🛠️ 技术栈

### 核心框架

| 技术 | 版本 | 选型理由 |
|------|------|----------|
| **Next.js** | 15.3.0 | App Router + Server Components，零客户端 JS 实现数据获取，SEO 友好 |
| **React** | 19.0.0 | 最新稳定版，支持 Server Actions 和异步组件 |
| **TypeScript** | 5.7.0 | 类型安全，避免运行时错误，提升开发体验 |
| **Tailwind CSS** | 3.4.0 | 原子化 CSS，快速构建暗黑模式视觉系统 |
| **better-sqlite3** | 12.8.0 | 同步 API + WAL 模式，零配置嵌入式数据库，适合 MVP 快速迭代 |

### 为什么选择 better-sqlite3？

1. **零运维成本**：无需 Docker、无需云数据库，单文件 `travels.db` 即可运行
2. **同步 API**：在 Server Components 中直接调用，无需 async/await 包装
3. **WAL 模式**：Write-Ahead Logging 提升并发读写性能
4. **类型安全**：配合 TypeScript 泛型，查询结果自动推导类型

### 性能优化：规避 N+1 查询

传统做法（N+1 问题）：
```typescript
// ❌ 每条 travel 都触发一次 tags 查询
const travels = getAllTravels(); // 1 次查询
for (const travel of travels) {
  travel.tags = getTravelTags(travel.id); // N 次查询
}
```

我们的方案（单次 JOIN）：
```typescript
// ✅ 一次查询获取所有数据，内存中聚合
export function getAllTravelsWithTags(): TravelWithTags[] {
  const rows = db.prepare(`
    SELECT
      t.*,
      tg.id AS tag_id, tg.name AS tag_name, tg.type AS tag_type,
      tg.color AS tag_color, tg.emoji AS tag_emoji
    FROM travels t
    LEFT JOIN travel_tags tt ON tt.travel_id = t.id
    LEFT JOIN tags tg ON tg.id = tt.tag_id
    WHERE t.status = 'published'
    ORDER BY t.created_at DESC
  `).all();

  // 在内存中按 travel.id 分组聚合
  const travelMap = new Map<number, TravelWithTags>();
  for (const row of rows) {
    if (!travelMap.has(row.id)) {
      travelMap.set(row.id, { ...row, tags: [] });
    }
    if (row.tag_id) {
      travelMap.get(row.id)!.tags.push({ id: row.tag_id, name: row.tag_name, ... });
    }
  }
  return Array.from(travelMap.values());
}
```

**性能对比**：
- N+1 方案：100 条数据 = 101 次查询
- JOIN 方案：100 条数据 = 1 次查询 + 内存聚合（<5ms）

---

## ✨ 核心亮点

### 1. 情绪驱动的数据模型（Emotion-driven Schema）

传统旅游网站按"国家 → 城市 → 景点"分类，我们按**情绪标签**组织内容：

```typescript
interface Tag {
  type: 'emotion' | 'style' | 'scene' | 'vibe';
  emoji: string;  // 视觉化情绪符号
  color: string;  // 品牌色系（rose/violet/emerald/amber）
}

interface Travel {
  emotion_primary: string;    // 主情绪关键词（如"孤独"、"治愈"）
  rarity_score: number;       // 小众程度 1-100，越高越罕见
  subtitle: string;           // 情绪钩子（如"世界尽头的邮局"）
}
```

**设计哲学**：
- 用户不是在找"去哪里"，而是在找"什么感觉"
- 稀有度评分量化"反主流"程度，90+ 为极稀罕体验
- 每个 Tag 都有独立的 emoji + 颜色，形成视觉记忆点

### 2. 极致的暗黑模式视觉规范

```css
/* 色彩系统 */
bg-zinc-950    /* 深邃背景 */
bg-zinc-900    /* 卡片背景 */
border-zinc-800 /* 边框 */
text-zinc-100  /* 主文字 */
text-zinc-400  /* 次要文字 */

/* 稀有度徽章分级 */
score >= 90: amber-400   /* 极稀罕 - 琥珀金 */
score >= 75: violet-400  /* 罕见 - 紫罗兰 */
score >= 55: sky-400     /* 小众 - 天空蓝 */
else:        zinc-400    /* 探索 - 中性灰 */

/* Tag 类型色系 */
emotion: rose-500    /* 情绪标签 - 玫瑰红 */
style:   violet-500  /* 风格标签 - 紫罗兰 */
scene:   emerald-500 /* 场景标签 - 翡翠绿 */
vibe:    amber-500   /* 氛围标签 - 琥珀黄 */
```

**视觉特性**：
- 毛玻璃效果（`backdrop-blur-sm`）+ 半透明边框
- Hover 时卡片边框从 `zinc-800` 过渡到 `zinc-600`
- 封面图 `scale-105` 缓动放大（500ms ease-out）
- 渐变遮罩从 `zinc-900/80` 到透明，确保文字可读性

### 3. Server Components 的高效数据获取

```typescript
// app/page.tsx - 零客户端 JS
export default function Home() {
  const travels = getAllTravelsWithTags('published'); // 服务端直接查询

  return (
    <main>
      {travels.map(travel => (
        <Link href={`/travel/${travel.id}`}>
          <TravelCard travel={travel} />
        </Link>
      ))}
    </main>
  );
}
```

**优势**：
- 首屏 HTML 直出，无需等待客户端 hydration
- 数据库查询在服务端完成，敏感信息不暴露
- 自动代码分割，按需加载详情页组件

---

## 🐛 排错纪实

### 问题 1：npm 包命名限制

**现象**：
```bash
npm ERR! Invalid package name "100-incredible-travels": name can only contain URL-friendly characters
```

**原因**：npm 包名不能以数字开头

**解决方案**：
- 改为 `travel-mvp`（符合 kebab-case 规范）
- 在 `package.json` 中设置 `"private": true` 避免误发布

**经验**：项目命名优先考虑技术约束，品牌名可在 UI 层展示

---

### 问题 2：数据库建表时序问题

**现象**：
```sql
FOREIGN KEY constraint failed
```

**原因**：在 `travel_tags` 表创建时，`travels` 和 `tags` 表尚未初始化

**解决方案**：
```typescript
// lib/db.ts - 严格按依赖顺序建表
function initializeDatabase(db: Database) {
  db.exec(`CREATE TABLE IF NOT EXISTS travels (...)`);  // 1. 主表
  db.exec(`CREATE TABLE IF NOT EXISTS tags (...)`);     // 2. 主表
  db.exec(`CREATE TABLE IF NOT EXISTS travel_tags (...)`); // 3. 关联表（依赖前两者）
  db.exec(`CREATE TABLE IF NOT EXISTS collections (...)`); // 4. 收藏表
}
```

**经验**：外键约束要求被引用表必须先存在，建表顺序 = 依赖拓扑排序

---

### 问题 3：API 返回 400 格式错误

**现象**：
```bash
GET /api/travels → 400 Bad Request
Response: "Unexpected end of JSON input"
```

**原因**：
1. `Response.json()` 期望返回对象，但我们直接返回了数组
2. 客户端 `await res.json()` 解析失败

**解决方案**：
```typescript
// ❌ 错误写法
return Response.json(travels); // travels 是数组

// ✅ 正确写法
return Response.json({ data: travels, count: travels.length });
```

**经验**：REST API 响应应始终是对象，便于扩展元数据（分页、错误码等）

---

### 问题 4：Unsplash 图片 404

**现象**：切尔诺贝利卡片显示黑色背景，无封面图

**排查过程**：
```bash
curl -I https://images.unsplash.com/photo-1603916951886-7e6b521ca012?w=800
# HTTP/1.1 404 Not Found
```

**原因**：Unsplash 图片 ID 失效或被删除

**解决方案**：
```typescript
// 更新为有效图片 URL
db.prepare('UPDATE travels SET cover_image = ? WHERE id = 2')
  .run('https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=800');
```

**经验**：外部资源 URL 应定期校验，考虑引入图片 CDN 或本地备份

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npm run seed
```

这会创建 `database/travels.db` 并插入种子数据（3 条旅行 + 12 个标签）。

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000`（如端口被占用会自动切换到 3001/3002）。

### 项目结构

```
Travel-MVP/
├── app/
│   ├── page.tsx              # 首页（瀑布流）
│   ├── travel/[id]/page.tsx  # 详情页
│   ├── layout.tsx            # 全局布局
│   └── globals.css           # Tailwind 基础样式
├── lib/
│   ├── db.ts                 # 数据库连接 + 建表逻辑
│   └── queries.ts            # 查询函数（含 N+1 优化）
├── types/
│   └── index.ts              # TypeScript 类型定义
├── scripts/
│   └── seed.ts               # 数据库种子脚本
├── database/
│   └── travels.db            # SQLite 数据库文件
└── README.md                 # 本文档
```

---

## 📐 数据库 Schema

### travels（旅行项目表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | INTEGER | 主键 |
| `title` | TEXT | 标题（如"切尔诺贝利的野花"） |
| `subtitle` | TEXT | 情绪钩子（如"辐射区的生命力"） |
| `description` | TEXT | 沉浸式长描述 |
| `cover_image` | TEXT | 封面图 URL |
| `location` | TEXT | 地点（如"普里皮亚季"） |
| `country` | TEXT | 国家/地区 |
| `budget_level` | INTEGER | 预算等级 1-5 |
| `difficulty` | TEXT | 难度（easy/moderate/hard/extreme） |
| `best_season` | TEXT | 最佳季节 |
| `duration_days` | INTEGER | 建议天数 |
| `rarity_score` | INTEGER | 稀有度 1-100 |
| `emotion_primary` | TEXT | 主情绪关键词 |
| `status` | TEXT | 状态（published/pending/draft） |

### tags（标签表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | INTEGER | 主键 |
| `name` | TEXT | 标签名（如"孤独"） |
| `type` | TEXT | 类型（emotion/style/scene/vibe） |
| `color` | TEXT | 十六进制颜色 |
| `emoji` | TEXT | 配套 emoji |

### travel_tags（多对多关联表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `travel_id` | INTEGER | 外键 → travels.id |
| `tag_id` | INTEGER | 外键 → tags.id |

### collections（收藏表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | INTEGER | 主键 |
| `session_id` | TEXT | 浏览器 session ID |
| `travel_id` | INTEGER | 外键 → travels.id |

---

## 🔮 未来规划

### Phase 1：交互增强（v0.2）

- [ ] **收藏功能**：基于 localStorage 的本地收藏，无需登录
- [ ] **筛选器**：按情绪标签、稀有度、预算等级筛选
- [ ] **搜索**：全文搜索标题、描述、地点
- [ ] **分享**：生成带 OG 图的分享卡片

### Phase 2：内容生态（v0.3）

- [ ] **UGC 提交**：用户提交旅行故事（需审核）
- [ ] **评论系统**：基于 session 的匿名评论
- [ ] **相似推荐**：基于标签相似度的推荐算法
- [ ] **RSS 订阅**：新增旅行自动推送

### Phase 3：商业化探索（v1.0）

- [ ] **付费内容**：深度旅行指南（PDF 下载）
- [ ] **联盟营销**：机票/酒店预订返佣
- [ **社区版块**：论坛 + 用户游记
- [ ] **移动端 App**：React Native 跨平台

---

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 提交新旅行目的地

1. Fork 本仓库
2. 在 `scripts/seed.ts` 中添加数据
3. 确保 `rarity_score >= 60`（我们只收录小众目的地）
4. 提交 PR，附上选择理由

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 Airbnb JavaScript Style Guide
- 提交前运行 `npm run lint`

---

## 📄 开源协议

MIT License - 自由使用，保留署名

---

## 💬 联系方式

- **项目主页**：[GitHub](https://github.com/wang54/travel-mvp)
- **问题反馈**：[Issues](https://github.com/wang54/travel-mvp/issues)
- **设计灵感**：受 [Nomad List](https://nomadlist.com) 和 [Atlas Obscura](https://www.atlasobscura.com) 启发

---

**世界太大，生命太短。去那些没有人认识你的地方，做那些不像你的事。**

✦ 100种不可思议旅行
