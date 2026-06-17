/**
 * 穿搭详情页
 */
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { SAMPLE_OUTFITS } from '../data/sampleData'
import { useWardrobeStore } from '../store/wardrobeStore'
import { useStudioStore } from '../store/studioStore'
import Tag from '../components/common/Tag'
import ItemRow from '../components/detail/ItemRow'
import { loadImageSize } from '../utils/imageImport'

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const outfit = SAMPLE_OUTFITS.find((o) => o.id === id)
  const getById = useWardrobeStore((s) => s.getById)
  const addItemToCanvas = useStudioStore((s) => s.add)

  if (!outfit) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-ink-muted">未找到该穿搭</p>
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg bg-gold px-4 py-2 text-sm text-white btn-tap"
        >
          返回
        </button>
      </div>
    )
  }

  const items = outfit.itemIds
    .map((iid) => getById(iid))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))

  /** 把整套穿搭加入搭配室 */
  const handleTryInStudio = async () => {
    // 网格化摆放:3 列
    const cols = 3
    items.forEach(async (it, idx) => {
      const { width, height } = await loadImageSize(it.image)
      const col = idx % cols
      const row = Math.floor(idx / cols)
      const cx = 195 + (col - 1) * 110
      const cy = 280 + row * 150
      addItemToCanvas({
        itemId: it.id,
        src: it.image,
        naturalWidth: width,
        naturalHeight: height,
        centerX: cx,
        centerY: cy,
      })
    })
    navigate('/studio')
  }

  return (
    <div className="flex h-full flex-col bg-canvas">
      {/* 顶部导航(悬浮) */}
      <header className="safe-top absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-3 py-3">
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-ink shadow-sm backdrop-blur btn-tap"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          onClick={handleTryInStudio}
          className="flex items-center gap-1 rounded-full bg-gold px-3.5 py-2 text-[13px] font-medium text-white shadow-sm btn-tap"
        >
          <Sparkles size={15} />
          去搭配室试搭
        </button>
      </header>

      {/* 滚动内容 */}
      <div className="no-scrollbar flex-1 overflow-y-auto pb-10">
        {/* 大图封面 */}
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#F4EFE6] to-[#E8E0D2]">
          <img src={outfit.cover} alt={outfit.name} className="w-full" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent px-4 pb-4 pt-12">
            <h1 className="text-xl font-bold text-white drop-shadow">
              {outfit.name}
            </h1>
          </div>
        </div>

        {/* 简介 + 标签 */}
        <div className="bg-white px-4 py-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {outfit.tags.map((t) => (
              <Tag key={t} size="sm">
                {t}
              </Tag>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-ink-soft">
            {outfit.description}
          </p>
        </div>

        {/* 单品列表 */}
        <div className="mt-2 px-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-[15px] font-semibold text-ink">
            搭配单品
            <span className="text-[12px] font-normal text-ink-muted">
              ({items.length})
            </span>
          </h3>
          <div className="flex flex-col gap-2">
            {items.map((it) => (
              <ItemRow key={it.id} item={it} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
