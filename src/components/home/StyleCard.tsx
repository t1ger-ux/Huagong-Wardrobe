/**
 * 穿搭灵感卡片(瀑布流单元)
 */
import { useNavigate } from 'react-router-dom'
import type { Outfit } from '../../types'
import Tag from '../../components/common/Tag'

export default function StyleCard({ outfit }: { outfit: Outfit }) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/outfit/${outfit.id}`)}
      className="fade-in-up cursor-pointer overflow-hidden rounded-2xl bg-white shadow-sm btn-tap"
    >
      {/* 封面 */}
      <div className="relative w-full overflow-hidden bg-canvas-grid">
        <img
          src={outfit.cover}
          alt={outfit.name}
          className="w-full"
          loading="lazy"
        />
      </div>
      {/* 文案 */}
      <div className="p-3">
        <h3 className="text-[15px] font-semibold leading-tight text-ink">
          {outfit.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-ink-muted">
          {outfit.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {outfit.tags.slice(0, 3).map((t) => (
            <Tag key={t} size="sm">
              {t}
            </Tag>
          ))}
        </div>
      </div>
    </div>
  )
}
