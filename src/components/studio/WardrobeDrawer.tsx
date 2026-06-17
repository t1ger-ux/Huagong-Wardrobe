/**
 * 衣橱抽屉:从单品库挑选服装加入画布
 *  - 顶部品类筛选(全部 / 上装 / 下装 / ...)
 *  - 网格展示单品,点击即加入画布
 */
import { useState } from 'react'
import { X } from 'lucide-react'
import { useWardrobeStore, selectByCategory } from '../../store/wardrobeStore'
import { useStudioStore } from '../../store/studioStore'
import { CATEGORIES } from '../../types'
import type { Category } from '../../types'
import { loadImageSize } from '../../utils/imageImport'
import Tag from '../../components/common/Tag'

export default function WardrobeDrawer({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const items = useWardrobeStore((s) => s.items)
  const add = useStudioStore((s) => s.add)
  const [cat, setCat] = useState<Category | '全部'>('全部')

  const filtered = selectByCategory(items, cat)

  const handleAdd = async (itemId: string, image: string) => {
    try {
      const { width, height } = await loadImageSize(image)
      add({ itemId, src: image, naturalWidth: width, naturalHeight: height })
    } catch {
      add({ itemId, src: image, naturalWidth: 240, naturalHeight: 300 })
    }
  }

  return (
    <>
      {/* 遮罩 */}
      <div
        className={`absolute inset-0 z-40 bg-black/30 transition-opacity ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />
      {/* 抽屉本体 */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-50 flex max-h-[72%] flex-col rounded-t-3xl bg-white shadow-2xl transition-transform duration-300 safe-bottom ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* 把手 */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-black/10 absolute left-1/2 -translate-x-1/2 top-2" />
          <h3 className="text-[15px] font-semibold text-ink">我的衣橱</h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 btn-tap"
          >
            <X size={16} />
          </button>
        </div>

        {/* 品类筛选 */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
          {(['全部', ...CATEGORIES] as const).map((c) => (
            <Tag key={c} active={cat === c} onClick={() => setCat(c)} size="sm">
              {c}
            </Tag>
          ))}
        </div>

        {/* 单品网格 */}
        <div className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-muted">
              该品类暂无单品
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {filtered.map((it) => (
                <button
                  key={it.id}
                  onClick={() => handleAdd(it.id, it.image)}
                  className="flex flex-col items-center gap-1 rounded-xl bg-canvas p-2 btn-tap"
                >
                  <div className="flex h-20 w-full items-center justify-center">
                    <img
                      src={it.image}
                      alt={it.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <span className="w-full truncate text-center text-[11px] text-ink-soft">
                    {it.name}
                  </span>
                  <span className="text-[10px] text-ink-muted">
                    {it.brand}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
