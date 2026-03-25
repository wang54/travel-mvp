# 100种不可思议旅行 - 架构设计文档

## 产品定位
- **核心受众**: Z 世代（追求个性表达、反常规生活方式）
- **产品特点**: 极小众、视觉冲击强、情绪共鸣

## 技术栈
- **前端框架**: Next.js 15 (React 19)
- **样式方案**: Tailwind CSS
- **开发语言**: TypeScript
- **数据库**: SQLite（通过 `better-sqlite3` 驱动直连，同步 API，无 ORM）
- **脚本运行**: tsx（TypeScript 种子脚本执行器）
- **部署**: 待定

### 数据库选型说明
选用 `better-sqlite3` 而非 ORM（Prisma/Drizzle）的理由：
1. **同步 API**：与 Next.js 服务端组件天然契合，无需 async/await 包裹
2. **无迁移复杂度**：MVP 阶段直写 SQL，结构清晰、调试直接
3. **性能最优**：better-sqlite3 是目前最快的 Node.js SQLite 库
4. **零配置**：无需 schema 文件、generate 命令等额外步骤

## 核心页面规划

### 1. 发现页 (/)
**路由**: `/`
**功能定位**: 首页入口，强视觉冲击的旅行展示
**核心特性**:
- 瀑布流/卡片式布局展示 100 种旅行
- 每张卡片包含：封面图、标题、标签、情绪关键词
- 支持筛选（按情绪、地域、小众程度）
- 无限滚动加载

**设计要点**:
- 大图优先，文字精简
- 色彩对比强烈
- 鼠标悬停动效

---

### 2. 详情页 (/travel/[id])
**路由**: `/travel/[id]`
**功能定位**: 单个旅行的沉浸式体验页
**核心特性**:
- 全屏视觉叙事（图片/视频）
- 情绪化文案描述
- 实用信息（地点、预算、难度、最佳时间）
- 收藏按钮
- 相关推荐（类似情绪的其他旅行）

**设计要点**:
- 滚动视差效果
- 分段式内容展示
- 强调氛围感而非攻略感

---

### 3. 收藏页 (/collection)
**路由**: `/collection`
**功能定位**: 个人收藏清单，身份标签化
**核心特性**:
- 展示用户收藏的所有旅行
- 支持按情绪/地域分组查看
- 生成"我的旅行人格"标签（基于收藏偏好）
- 一键分享收藏清单

**设计要点**:
- 网格布局
- 可拖拽排序
- 空状态引导收藏

---

### 4. 提交页 (/submit)
**路由**: `/submit`
**功能定位**: UGC 投稿入口，社区共创
**核心特性**:
- 表单提交（标题、描述、图片、地点、标签）
- 情绪关键词选择器
- 预览功能
- 提交后进入审核队列

**设计要点**:
- 简洁表单设计
- 引导式填写流程
- 鼓励真实体验分享

---

### 5. 关于页 (/about)
**路由**: `/about`
**功能定位**: 品牌故事，反常规宣言
**核心特性**:
- 项目理念阐述
- 团队介绍（可选）
- 联系方式
- 社交媒体链接

**设计要点**:
- 文字为主，配合少量插图
- 体现品牌调性

---

## 目录结构设计

\`\`\`
Travel-MVP/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # 全局布局
│   ├── page.tsx             # 发现页 (/)
│   ├── globals.css          # 全局样式
│   ├── travel/
│   │   └── [id]/
│   │       └── page.tsx     # 详情页
│   ├── collection/
│   │   └── page.tsx         # 收藏页
│   ├── submit/
│   │   └── page.tsx         # 提交页
│   └── about/
│       └── page.tsx         # 关于页
├── components/              # 可复用组件
│   ├── TravelCard.tsx       # 旅行卡片
│   ├── FilterBar.tsx        # 筛选栏
│   ├── Header.tsx           # 页头导航
│   └── Footer.tsx           # 页脚
├── lib/                     # 工具函数
│   ├── db.ts                # SQLite 数据库连接
│   └── utils.ts             # 通用工具函数
├── types/                   # TypeScript 类型定义
│   └── index.ts
├── public/                  # 静态资源
│   ├── images/
│   └── icons/
├── docs/                    # 项目文档
│   └── architecture.md      # 本文档
├── database/                # 数据库文件
│   └── travels.db           # SQLite 数据库
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .gitignore
\`\`\`

---

## 数据模型设计（阶段 2 完成 ✅）

### 设计原则
- **情绪优先**：每条旅行数据都有 `emotion_primary`（主情绪）+ 多个情绪标签，驱动内容分类
- **小众量化**：`rarity_score`（1-100）将"极小众"变为可筛选、可排序的数据维度
- **轻量扩展**：使用关联表 `travel_tags` 实现多对多，避免数组字段反模式

---

### travels 表（旅行主表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | INTEGER | PK, AUTOINCREMENT | 旅行唯一 ID |
| `title` | TEXT | NOT NULL | 旅行标题 |
| `subtitle` | TEXT | NOT NULL | 一句话情绪钩子（核心差异字段） |
| `description` | TEXT | NOT NULL | 沉浸式长描述，情绪化叙事文案 |
| `cover_image` | TEXT | NOT NULL | 封面图 URL |
| `location` | TEXT | NOT NULL | 具体地点名称 |
| `country` | TEXT | NOT NULL | 国家/地区 |
| `budget_level` | INTEGER | 1-5 | 预算等级（1=极低，5=高） |
| `difficulty` | TEXT | easy/moderate/hard/extreme | 难度等级 |
| `best_season` | TEXT | NOT NULL | 最佳季节描述 |
| `duration_days` | INTEGER | NOT NULL | 建议天数 |
| `rarity_score` | INTEGER | 1-100 | **小众程度**（越高越罕见，核心差异字段） |
| `emotion_primary` | TEXT | NOT NULL | **主情绪关键词**（核心差异字段） |
| `status` | TEXT | published/pending/draft | 发布状态 |
| `created_at` | TEXT | DEFAULT now | 创建时间 |
| `updated_at` | TEXT | DEFAULT now | 更新时间 |

---

### tags 表（情绪/风格标签）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | INTEGER | PK, AUTOINCREMENT | 标签 ID |
| `name` | TEXT | NOT NULL, UNIQUE | 标签名称（如"荒芜感"） |
| `type` | TEXT | emotion/style/scene/vibe | 标签分类 |
| `color` | TEXT | NOT NULL | 标签色值（十六进制） |
| `emoji` | TEXT | NOT NULL | 配套 emoji |
| `description` | TEXT | NOT NULL | 标签含义说明 |
| `created_at` | TEXT | DEFAULT now | 创建时间 |

**标签分类体系**：

| type | 说明 | 示例 |
|------|------|------|
| `emotion` | 情绪类 | 荒芜感 🌑、末日浪漫 🔥、原始震撼 ⚡ |
| `style` | 风格类 | 反人类 🚫、极简仪式 ◻️、感官极限 🌡️ |
| `scene` | 场景类 | 地球边缘 🌍、无人之境 🌿、废墟秘境 🏚️ |
| `vibe` | 氛围类 | 沉默系 🔇、仪式感拉满 🕯️ |

---

### travel_tags 表（旅行-标签多对多关联）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `travel_id` | INTEGER | PK(复合), FK→travels | 旅行 ID |
| `tag_id` | INTEGER | PK(复合), FK→tags | 标签 ID |

---

### collections 表（用户收藏）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | INTEGER | PK, AUTOINCREMENT | 收藏 ID |
| `session_id` | TEXT | NOT NULL | 浏览器 Session ID（无需登录） |
| `travel_id` | INTEGER | FK→travels | 旅行 ID |
| `created_at` | TEXT | DEFAULT now | 收藏时间 |
| — | — | UNIQUE(session_id, travel_id) | 防止重复收藏 |

---

### 索引设计

```sql
CREATE INDEX idx_travels_status ON travels(status);      -- 按状态筛选
CREATE INDEX idx_travels_rarity ON travels(rarity_score); -- 按小众程度排序
CREATE INDEX idx_collections_session ON collections(session_id); -- 按会话查收藏
```

---

### Mock 数据（3 条）

| # | 标题 | 地点 | 小众指数 | 主情绪 | 标签数 |
|---|------|------|---------|--------|--------|
| 1 | 黑沙滩石头收集者 | 冰岛 Reynisfjara | 87/100 | 荒芜感 | 4 |
| 2 | 切尔诺贝利的野花 | 乌克兰普里皮亚季 | 95/100 | 末日浪漫 | 4 |
| 3 | 死亡谷的盐湖独走 | 美国 Badwater Basin | 78/100 | 原始震撼 | 5 |

**数据特点**：
- 文案极具情绪化叙事（如"把世界的荒芜，装进你的口袋"）
- 反常规体验（收集石头、看废墟野花、盐湖独走）
- 小众指数均在 78-95 之间，符合产品定位

---

### 数据库文件结构

```
database/
└── travels.db     # SQLite 数据库文件（已在 .gitignore 中排除）

lib/
├── db.ts          # 数据库连接单例 + 建表逻辑
└── queries.ts     # 所有 SQL 查询函数封装

scripts/
└── seed.ts        # 数据库初始化 + 种子数据脚本
                   # 运行：npx tsx scripts/seed.ts

types/
└── index.ts       # Travel / Tag / Collection 等 TypeScript 类型定义
```

---

## 开发阶段规划

### 阶段 1: 需求拆解与架构设计 ✅
- [x] 技术栈选型
- [x] 页面规划
- [x] 目录结构设计
- [x] 初始化 Next.js 项目

### 阶段 2: 数据库与核心组件（待进行）
- [ ] 创建 SQLite 数据库
- [ ] 设计数据表结构
- [ ] 开发可复用组件（TravelCard、Header 等）

### 阶段 3: 核心页面开发（待进行）
- [ ] 发现页实现
- [ ] 详情页实现
- [ ] 收藏功能实现

### 阶段 4: UGC 与交互优化（待进行）
- [ ] 提交页实现
- [ ] 筛选与搜索功能
- [ ] 动效与视觉优化

### 阶段 5: 测试与部署（待进行）
- [ ] 功能测试
- [ ] 性能优化
- [ ] 部署上线

---

## 设计原则
1. **视觉优先**: 大图、强对比、少文字
2. **情绪驱动**: 用情绪关键词而非传统分类
3. **极简交互**: 减少点击层级，直觉式操作
4. **移动优先**: 响应式设计，适配手机端
5. **性能至上**: 图片懒加载、代码分割

---

## 技术亮点
- Next.js App Router 实现 SSR/SSG 混合渲染
- Tailwind CSS 快速构建视觉风格
- SQLite 轻量级数据存储
- TypeScript 类型安全
- 组件化开发提升复用性

---

**文档版本**: v1.0
**创建日期**: 2026-03-25
**最后更新**: 2026-03-25
