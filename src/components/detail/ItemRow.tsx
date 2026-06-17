/**
 * 单品行(详情页内逐件展示)
 */
import type { ClothingItem } from '../../types'
import { CATEGORIES } from '../../types'

const categoryColor: Record<string, string> = {
  上装: '#6B8E9E',
  下装: '#A98B5F',
  鞋履: '#7A5A3A',
  外套: '#2C3E5B',
  连衣裙: '#9E4A3C',
  配饰: '#8A8A8A',
}

export default function ItemRow({ item }: { item: ClothingItem }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white p-2.5 shadow-sm">
      {/* 缩略图 */}
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-canvas-grid">
        <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
      </div>

      {/* 信息 */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h4 className="truncate text-[14px] font-semibold text-ink">
            {item.name}
          </h4>
        </div>
        <div className="mt-1 flex items-center gap-2 text-[12px] text-ink-muted">
          <span
            className="rounded px-1.5 py-0.5 text-[11px] text-white"
            style={{ backgroundColor: categoryColor[item.category] ?? '#888' }}
          >
            {item.category}
          </span>
          <span className="truncate">{item.brand}</span>
        </div>
      </div>

      {/* 颜色标识 */}
      <div className="flex shrink-0 flex-col items-center gap-1">
        <span
          className="h-5 w-5 rounded-full border border-black/10 shadow-sm"
          style={{ backgroundColor: item.colorHex }}
          title={item.color}
        />
        <span className="text-[10px] text-ink-muted">{item.color}</span>
      </div>
    </div>
  )
}

export { categoryColor, CATEGORIES }
