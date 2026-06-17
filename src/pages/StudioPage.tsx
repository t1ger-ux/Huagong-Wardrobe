/**
 * 虚拟搭配室(核心页面)
 *
 *  - Konva Stage 画布,网格背景辅助定位
 *  - 顶部:标题 + 单品数量 + 清空
 *  - 底部:加入单品(打开衣橱) / 导入
 *  - 选中单品时显示浮动工具栏(缩放/旋转/抠图/删除)
 *  - 点击空白取消选中
 */
import { useRef, useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stage, Layer } from 'react-konva'
import type Konva from 'konva'
import { Shirt, Plus, Trash2, ArrowLeft } from 'lucide-react'
import { useStudioStore } from '../store/studioStore'
import { useWardrobeStore } from '../store/wardrobeStore'
import CanvasItemImage from '../components/studio/CanvasItemImage'
import ItemToolbar from '../components/studio/ItemToolbar'
import WardrobeDrawer from '../components/studio/WardrobeDrawer'
import ImportPanel from '../components/studio/ImportPanel'
import Loading from '../components/common/Loading'

/** 网格大小 */
const GRID = 24

export default function StudioPage() {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [size, setSize] = useState({ width: 390, height: 600 })

  // 测量容器尺寸
  const measure = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node
    if (node) {
      const rect = node.getBoundingClientRect()
      setSize({ width: rect.width, height: rect.height })
    }
  }, [])

  // 窗口变化时重新测量
  useEffect(() => {
    const handle = () => {
      const node = containerRef.current
      if (node) {
        const rect = node.getBoundingClientRect()
        setSize({ width: rect.width, height: rect.height })
      }
    }
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])

  const canvasItems = useStudioStore((s) => s.canvasItems)
  const selectedId = useStudioStore((s) => s.selectedId)
  const select = useStudioStore((s) => s.select)
  const clear = useStudioStore((s) => s.clear)
  const setRemoved = useStudioStore((s) => s.setRemoved)
  const getById = useWardrobeStore((s) => s.getById)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [tip, setTip] = useState('')

  /** 点击空白处取消选中 */
  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    // 点击的是 Stage 本身(背景)才取消
    if (e.target === e.target.getStage()) {
      select(null)
    }
  }

  /** AI 抠图 */
  const handleRemoveBg = async () => {
    if (!selectedId) return
    const item = canvasItems.find((i) => i.id === selectedId)
    if (!item) return
    if (item.removed) {
      setTip('该单品已抠图')
      setTimeout(() => setTip(''), 1500)
      return
    }

    setProcessing(true)
    setProgress(0)
    setTip('正在加载 AI 模型…')
    try {
      const { removeBackground } = await import('../utils/backgroundRemoval')
      setTip('正在抠图,请稍候…')
      const newSrc = await removeBackground(item.src, (r) => {
        setProgress(Math.round(r * 100))
      })
      setRemoved(item.id, newSrc)
      setTip('')
    } catch (e) {
      setTip((e as Error).message || '抠图失败')
      setTimeout(() => setTip(''), 3000)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具条 */}
      <header className="safe-top z-10 flex items-center justify-between border-b border-black/5 bg-white px-3 py-3">
        <button
          onClick={() => navigate('/')}
          aria-label="返回首页"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-ink-soft btn-tap"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-ink">搭配室</h1>
          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold-dark">
            {canvasItems.length} 件
          </span>
        </div>
        {canvasItems.length > 0 ? (
          <button
            onClick={() => {
              if (confirm('确定清空画布吗?')) clear()
            }}
            className="flex items-center gap-1 rounded-full bg-black/5 px-3 py-1.5 text-[12px] text-ink-soft btn-tap"
          >
            <Trash2 size={14} /> 清空
          </button>
        ) : (
          <span className="h-9 w-9" />
        )}
      </header>

      {/* 画布区域 */}
      <div
        ref={measure}
        className="relative flex-1 overflow-hidden"
        style={{
          backgroundColor: '#FAFAFA',
          backgroundImage:
            'linear-gradient(#EDEDED 1px, transparent 1px), linear-gradient(90deg, #EDEDED 1px, transparent 1px)',
          backgroundSize: `${GRID}px ${GRID}px`,
        }}
      >
        {/* 空状态 */}
        {canvasItems.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Shirt size={30} className="text-gold" />
            </div>
            <p className="text-[15px] font-medium text-ink-soft">
              画布空空如也
            </p>
            <p className="mt-1 text-[12px] text-ink-muted">
              从衣橱添加单品,或导入新服装开始搭配
            </p>
          </div>
        )}

        {/* Konva 画布 */}
        <Stage
          width={size.width}
          height={size.height}
          onMouseDown={handleStageMouseDown}
          onTouchStart={handleStageMouseDown}
        >
          <Layer>
            {canvasItems.map((ci) => (
              <CanvasItemImage
                key={ci.id}
                data={ci}
                selected={ci.id === selectedId}
              />
            ))}
          </Layer>
        </Stage>

        {/* 浮动工具栏(选中时) */}
        <ItemToolbar
          onRemoveBg={handleRemoveBg}
          processing={processing}
        />

        {/* 处理中遮罩 */}
        {processing && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm">
            <Loading
              text={
                progress > 0 && progress < 100
                  ? `下载 AI 模型 ${progress}%`
                  : tip || '处理中…'
              }
            />
            <p className="mt-2 px-8 text-center text-[11px] text-ink-muted">
              首次使用需下载约 80MB 模型,之后离线运行
            </p>
          </div>
        )}

        {/* 临时提示 */}
        {tip && !processing && (
          <div className="absolute left-1/2 top-16 z-30 -translate-x-1/2 rounded-full bg-ink/85 px-4 py-2 text-[12px] text-white shadow-lg">
            {tip}
          </div>
        )}

        {/* 选中信息 */}
        {selectedId &&
          (() => {
            const ci = canvasItems.find((i) => i.id === selectedId)
            const wd = ci ? getById(ci.itemId) : undefined
            return (
              <div className="absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1.5 text-[11px] text-ink-soft shadow-md backdrop-blur">
                {wd ? `${wd.brand} · ${wd.name}` : '已选中'}
                {ci?.removed && (
                  <span className="ml-1.5 text-gold-dark">· 已抠图</span>
                )}
              </div>
            )
          })()}
      </div>

      {/* 底部操作区 */}
      <footer className="z-10 flex items-center gap-2 border-t border-black/5 bg-white px-3 py-2.5 safe-bottom">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-[2] items-center justify-center gap-1.5 rounded-xl bg-ink py-3 text-sm font-medium text-white btn-tap"
        >
          <Shirt size={17} /> 从衣橱添加
        </button>
        <button
          onClick={() => setImportOpen(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gold py-3 text-sm font-medium text-white btn-tap"
        >
          <Plus size={17} /> 导入
        </button>
      </footer>

      {/* 抽屉 / 面板 */}
      <WardrobeDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <ImportPanel open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
