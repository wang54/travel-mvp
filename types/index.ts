// 旅行项目核心类型
export interface Travel {
  id: number;
  title: string;
  subtitle: string;        // 一句话情绪钩子
  description: string;     // 沉浸式长描述
  cover_image: string;     // 封面图 URL
  location: string;        // 地点
  country: string;         // 国家/地区
  budget_level: 1 | 2 | 3 | 4 | 5;  // 预算等级 1=极低 5=高
  difficulty: 'easy' | 'moderate' | 'hard' | 'extreme';
  best_season: string;     // 最佳季节
  duration_days: number;   // 建议天数
  rarity_score: number;    // 小众程度 1-100，越高越罕见
  emotion_primary: string; // 主情绪关键词
  status: 'published' | 'pending' | 'draft';
  created_at: string;
  updated_at: string;
}

// 标签类型
export interface Tag {
  id: number;
  name: string;
  type: 'emotion' | 'style' | 'scene' | 'vibe';  // 情绪 / 风格 / 场景 / 氛围
  color: string;           // 标签颜色（十六进制）
  emoji: string;           // 配套 emoji
  description: string;
  created_at: string;
}

// 旅行-标签关联
export interface TravelTag {
  travel_id: number;
  tag_id: number;
}

// 带标签的完整旅行对象
export interface TravelWithTags extends Travel {
  tags: Tag[];
}

// 收藏
export interface Collection {
  id: number;
  session_id: string;      // 用浏览器 session 代替登录
  travel_id: number;
  created_at: string;
}
