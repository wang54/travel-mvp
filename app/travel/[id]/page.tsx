import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTravelWithTags } from '@/lib/queries';
import type { Tag } from '@/types';

// ─── Tag 胶囊（与首页保持一致） ────────────────────────────────
const tagTypeStyle: Record<Tag['type'], string> = {
  emotion: 'border-rose-500/40  text-rose-300/90  bg-rose-500/10',
  style:   'border-violet-500/40 text-violet-300/90 bg-violet-500/10',
  scene:   'border-emerald-500/40 text-emerald-300/90 bg-emerald-500/10',
  vibe:    'border-amber-500/40  text-amber-300/90  bg-amber-500/10',
};

function TagPill({ tag }: { tag: Tag }) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        px-3 py-1 rounded-full
        text-xs font-medium
        border
        ${tagTypeStyle[tag.type]}
        whitespace-nowrap
      `}
    >
      <span>{tag.emoji}</span>
      <span>{tag.name}</span>
    </span>
  );
}

// ─── 稀有度徽章 ────────────────────────────────────────────────
function RarityBadge({ score }: { score: number }) {
  const label =
    score >= 90 ? '极稀罕' :
    score >= 75 ? '罕见'   :
    score >= 55 ? '小众'   : '探索';

  const color =
    score >= 90 ? 'bg-amber-400/20 text-amber-300 border-amber-400/40' :
    score >= 75 ? 'bg-violet-400/20 text-violet-300 border-violet-400/40' :
    score >= 55 ? 'bg-sky-400/20   text-sky-300   border-sky-400/40'   :
                  'bg-zinc-400/20  text-zinc-300  border-zinc-400/40';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        px-3 py-1 rounded-full
        text-sm font-semibold tracking-wide
        border backdrop-blur-sm
        ${color}
      `}
    >
      <span className="opacity-80">✦</span>
      稀有度 {score}
      <span className="opacity-70 font-normal">· {label}</span>
    </span>
  );
}

// ─── 难度 / 预算 映射 ────────────────────────────────────────
const difficultyMap: Record<string, { label: string; color: string; icon: string }> = {
  easy:     { label: '轻松',  color: 'text-emerald-400', icon: '🟢' },
  moderate: { label: '适中',  color: 'text-yellow-400',  icon: '🟡' },
  hard:     { label: '挑战',  color: 'text-orange-400',  icon: '🟠' },
  extreme:  { label: '极限',  color: 'text-red-400',     icon: '🔴' },
};

const budgetLabels: Record<number, string> = {
  1: '极低',
  2: '经济',
  3: '适中',
  4: '较高',
  5: '高端',
};

// ─── 详情页（Server Component） ───────────────────────────────
export default function TravelDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (isNaN(id)) notFound();

  const travel = getTravelWithTags(id);
  if (!travel) notFound();

  const diff = difficultyMap[travel.difficulty] ?? {
    label: travel.difficulty,
    color: 'text-zinc-400',
    icon: '⚪',
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">

      {/* ── 返回按钮 ── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <Link
          href="/"
          className="
            inline-flex items-center gap-2
            text-sm text-zinc-500 hover:text-zinc-200
            transition-colors duration-200
            group
          "
        >
          <span className="group-hover:-translate-x-1 transition-transform duration-200">←</span>
          返回列表
        </Link>
      </div>

      {/* ── 封面图 ── */}
      <div className="relative w-full h-[50vh] sm:h-[60vh] mt-6 overflow-hidden bg-zinc-900">
        <Image
          src={travel.cover_image || '/placeholder.jpg'}
          alt={travel.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          unoptimized={travel.cover_image?.startsWith('http')}
        />
        {/* 渐变遮罩 */}
        <div className="
          absolute inset-0
          bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent
        " />

        {/* 覆盖在图上的标题区 */}
        <div className="
          absolute bottom-0 left-0 right-0
          px-4 sm:px-6 pb-8
          max-w-4xl mx-auto
        ">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <RarityBadge score={travel.rarity_score} />
          </div>
          <h1 className="
            text-3xl sm:text-4xl md:text-5xl
            font-black tracking-tight text-white
            leading-tight mb-3
          ">
            {travel.title}
          </h1>
          <p className="text-zinc-300 text-lg sm:text-xl font-light leading-relaxed">
            {travel.subtitle}
          </p>
        </div>
      </div>

      {/* ── 主体内容 ── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">

        {/* 元信息卡片 */}
        <div className="
          grid grid-cols-2 sm:grid-cols-4 gap-4
        ">
          {[
            { label: '目的地',  value: `${travel.location}，${travel.country}`, icon: '📍' },
            { label: '建议天数', value: `${travel.duration_days} 天`,           icon: '📅' },
            { label: '难度',    value: diff.label,                               icon: diff.icon, valueClass: diff.color },
            { label: '预算等级', value: `${budgetLabels[travel.budget_level] ?? travel.budget_level} (${travel.budget_level}/5)`, icon: '💰' },
          ].map(({ label, value, icon, valueClass }) => (
            <div
              key={label}
              className="
                bg-zinc-900 border border-zinc-800 rounded-xl
                p-4 flex flex-col gap-1
              "
            >
              <span className="text-lg">{icon}</span>
              <span className="text-zinc-500 text-xs">{label}</span>
              <span className={`font-semibold text-sm ${valueClass ?? 'text-zinc-100'}`}>
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* 最佳季节 & 主情绪 */}
        <div className="flex flex-wrap gap-3">
          <span className="
            inline-flex items-center gap-2
            px-3 py-1.5 rounded-full
            bg-zinc-900 border border-zinc-800
            text-sm text-zinc-300
          ">
            🌤️ 最佳季节：{travel.best_season}
          </span>
          <span className="
            inline-flex items-center gap-2
            px-3 py-1.5 rounded-full
            bg-zinc-900 border border-zinc-800
            text-sm text-zinc-300
          ">
            💫 主情绪：{travel.emotion_primary}
          </span>
        </div>

        {/* Tags */}
        {travel.tags.length > 0 && (
          <div>
            <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-3">
              标签
            </h2>
            <div className="flex flex-wrap gap-2">
              {travel.tags.map((tag) => (
                <TagPill key={tag.id} tag={tag} />
              ))}
            </div>
          </div>
        )}

        {/* 分隔线 */}
        <div className="border-t border-zinc-800" />

        {/* 沉浸式描述 */}
        <div>
          <h2 className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-4">
            关于这段旅程
          </h2>
          <div className="
            prose prose-invert prose-zinc
            max-w-none
            text-zinc-300 leading-relaxed text-base
            whitespace-pre-line
          ">
            {travel.description}
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="
        border-t border-zinc-900
        py-8 text-center
        text-zinc-700 text-xs tracking-wide
      ">
        世界太大，生命太短 · 100种不可思议旅行
      </footer>
    </main>
  );
}
