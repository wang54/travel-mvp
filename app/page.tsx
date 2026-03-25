import Image from 'next/image';
import Link from 'next/link';
import { getAllTravelsWithTags } from '@/lib/queries';
import type { TravelWithTags, Tag } from '@/types';

// ─── 稀有度徽章 ───────────────────────────────────────────────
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
        absolute top-3 right-3 z-10
        inline-flex items-center gap-1
        px-2 py-0.5 rounded-full
        text-[11px] font-semibold tracking-wide
        border backdrop-blur-sm
        ${color}
      `}
    >
      <span className="text-[10px] opacity-80">✦</span>
      {score}
      <span className="opacity-70 font-normal">{label}</span>
    </span>
  );
}

// ─── Tag 胶囊 ──────────────────────────────────────────────────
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
        inline-flex items-center gap-1
        px-2 py-0.5 rounded-full
        text-[11px] font-medium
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

// ─── 难度图标 ──────────────────────────────────────────────────
const difficultyMap: Record<string, { label: string; color: string }> = {
  easy:     { label: '轻松',   color: 'text-emerald-400' },
  moderate: { label: '适中',   color: 'text-yellow-400'  },
  hard:     { label: '挑战',   color: 'text-orange-400'  },
  extreme:  { label: '极限',   color: 'text-red-400'     },
};

// ─── 卡片 ─────────────────────────────────────────────────────
function TravelCard({ travel }: { travel: TravelWithTags }) {
  const diff = difficultyMap[travel.difficulty] ?? { label: travel.difficulty, color: 'text-zinc-400' };

  return (
    <Link href={`/travel/${travel.id}`}>
      <article
        className="
          group relative
          bg-zinc-900 rounded-2xl overflow-hidden
          border border-zinc-800
          hover:border-zinc-600
          transition-all duration-300
          hover:shadow-[0_0_40px_-8px_rgba(255,255,255,0.08)]
          break-inside-avoid
          cursor-pointer
        "
      >
      {/* 封面图 */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-800">
        <Image
          src={travel.cover_image || '/placeholder.jpg'}
          alt={travel.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="
            object-cover
            group-hover:scale-105
            transition-transform duration-500 ease-out
          "
          unoptimized={travel.cover_image?.startsWith('http')}
        />
        {/* 渐变遮罩 */}
        <div className="
          absolute inset-0
          bg-gradient-to-t from-zinc-900/80 via-transparent to-transparent
        " />

        {/* 稀有度徽章 */}
        <RarityBadge score={travel.rarity_score} />
      </div>

      {/* 卡片主体 */}
      <div className="p-4 space-y-3">
        {/* 地点 */}
        <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
          <span>📍</span>
          <span>{travel.location}</span>
          <span className="text-zinc-700">·</span>
          <span className={`${diff.color} font-medium`}>{diff.label}</span>
          <span className="text-zinc-700">·</span>
          <span>{travel.duration_days} 天</span>
        </div>

        {/* 标题 */}
        <h2 className="
          text-white font-bold text-base leading-snug
          group-hover:text-zinc-100
          line-clamp-2
        ">
          {travel.title}
        </h2>

        {/* 情绪钩子副标题 */}
        <p className="
          text-zinc-400 text-sm leading-relaxed
          line-clamp-2
        ">
          {travel.subtitle}
        </p>

        {/* Tags */}
        {travel.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {travel.tags.slice(0, 5).map((tag) => (
              <TagPill key={tag.id} tag={tag} />
            ))}
            {travel.tags.length > 5 && (
              <span className="text-[11px] text-zinc-600 self-center">
                +{travel.tags.length - 5}
              </span>
            )}
          </div>
        )}
      </div>
      </article>
    </Link>
  );
}

// ─── Hero ────────────────────────────────────────────────────
function Hero({ count }: { count: number }) {
  return (
    <header className="
      relative py-24 px-6
      flex flex-col items-center text-center
      overflow-hidden
    ">
      {/* 背景光晕 */}
      <div className="
        absolute inset-0 pointer-events-none
        bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(120,80,255,0.12),transparent)]
      " />

      {/* 数量标签 */}
      <span className="
        mb-6
        inline-flex items-center gap-2
        px-3 py-1 rounded-full
        text-xs font-medium tracking-widest uppercase
        border border-zinc-800 text-zinc-500
        bg-zinc-900/60 backdrop-blur-sm
      ">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
        {count} 个目的地
      </span>

      {/* 主标题 */}
      <h1 className="
        text-5xl sm:text-6xl md:text-7xl
        font-black tracking-tight
        text-white
        leading-[1.05]
        mb-5
      ">
        100种
        <span className="
          bg-gradient-to-r from-violet-400 via-fuchsia-300 to-amber-300
          bg-clip-text text-transparent
        ">
          不可思议
        </span>
        旅行
      </h1>

      {/* 副标题 */}
      <p className="
        text-zinc-400 text-lg sm:text-xl
        max-w-md leading-relaxed
        font-light
      ">
        世界太吵，
        <br className="sm:hidden" />
        我们去没有人认识的地方
      </p>

      {/* 分隔线 */}
      <div className="
        mt-12 w-px h-12
        bg-gradient-to-b from-zinc-700 to-transparent
      " />
    </header>
  );
}

// ─── 主页（Server Component）─────────────────────────────────
export default function Home() {
  const travels = getAllTravelsWithTags('published');

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <Hero count={travels.length} />

      {/* 瀑布流网格 */}
      <section className="
        px-4 sm:px-6 lg:px-8
        pb-24
        max-w-7xl mx-auto
      ">
        {travels.length === 0 ? (
          <div className="
            flex flex-col items-center justify-center
            py-32 text-center
          ">
            <span className="text-6xl mb-4">🌍</span>
            <p className="text-zinc-500 text-lg">目的地正在路上……</p>
          </div>
        ) : (
          <div
            className="
              columns-1
              sm:columns-2
              lg:columns-3
              gap-5
              [column-fill:_balance]
              space-y-0
            "
            style={{ columnGap: '1.25rem' }}
          >
            {travels.map((travel) => (
              <div key={travel.id} className="mb-5 break-inside-avoid">
                <TravelCard travel={travel} />
              </div>
            ))}
          </div>
        )}
      </section>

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
