/**
 * 首页:穿搭灵感浏览(双列瀑布流)
 */
import { useMemo, useState } from 'react'
import { SAMPLE_OUTFITS } from '../data/sampleData'
import type { StyleTag } from '../types'
import { STYLE_TAGS } from '../types'
import StyleCard from '../components/home/StyleCard'
import Tag from '../components/common/Tag'

export default function HomePage() {
  const [filter, setFilter] = useState<StyleTag | null>(null)

  // 打乱顺序制造瀑布流高度差,并按标签过滤
  const outfits = useMemo(() => {
    const list = filter
      ? SAMPLE_OUTFITS.filter((o) => o.tags.includes(filter))
      : SAMPLE_OUTFITS
    return list
  }, [filter])

  return (
    <div className="flex h-full flex-col">
      {/* 顶部标题区 */}
      <header className="safe-top px-4 pb-2 pt-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-gold">
              Outfit Studio
            </p>
            <h1 className="text-2xl font-bold leading-tight text-ink">
              穿搭灵感
            </h1>
          </div>
          <span className="text-[11px] text-ink-muted">
            {outfits.length} 套精选
          </span>
        </div>
      </header>

      {/* 风格筛选条 */}
      <div className="no-scrollbar mb-2 flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
        <Tag active={filter === null} onClick={() => setFilter(null)}>
          全部
        </Tag>
        {STYLE_TAGS.map((t) => (
          <Tag key={t} active={filter === t} onClick={() => setFilter(t)}>
            {t}
          </Tag>
        ))}
      </div>

      {/* 瀑布流 */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-24">
        {outfits.length === 0 ? (
          <div className="mt-20 text-center text-sm text-ink-muted">
            暂无该风格的穿搭
          </div>
        ) : (
          <div className="masonry">
            {outfits.map((o) => (
              <StyleCard key={o.id} outfit={o} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
