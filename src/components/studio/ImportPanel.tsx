/**
 * 服装导入面板:三种方式
 *  1) 相册选择
 *  2) 拍照(桌面端用 getUserMedia,移动端用 capture)
 *  3) 网络图片 URL(预览后确认)
 *
 * 导入成功后 → 让用户填写品类 → 入库(wardrobeStore)→ 自动加入画布
 */
import { useState, useRef, useEffect } from 'react'
import { X, ImageIcon, Camera, Link2, Check, RefreshCw } from 'lucide-react'
import { useWardrobeStore } from '../../store/wardrobeStore'
import { useStudioStore } from '../../store/studioStore'
import { CATEGORIES } from '../../types'
import type { Category } from '../../types'
import {
  pickFromAlbum,
  takePhotoViaCapture,
  importFromUrl,
  loadImageSize,
} from '../../utils/imageImport'
import Tag from '../../components/common/Tag'
import Loading from '../../components/common/Loading'

/** 常用颜色快速选择 */
const COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: '黑', hex: '#1F1F1F' },
  { name: '白', hex: '#EDEDED' },
  { name: '灰', hex: '#9A9A9A' },
  { name: '红', hex: '#C0392B' },
  { name: '蓝', hex: '#2C5DA8' },
  { name: '绿', hex: '#5B7C5A' },
  { name: '黄', hex: '#E3C12C' },
  { name: '棕', hex: '#7A5A3A' },
  { name: '粉', hex: '#E8A0B0' },
]

export default function ImportPanel({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const addItem = useWardrobeStore((s) => s.addItem)
  const addToCanvas = useStudioStore((s) => s.add)

  const [preview, setPreview] = useState<string | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cat, setCat] = useState<Category>('上装')
  const [color, setColor] = useState(COLOR_PRESETS[3]) // 默认红
  const [showConfirm, setShowConfirm] = useState(false)

  // 摄像头相关
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraOpen, setCameraOpen] = useState(false)

  // 关闭时清理摄像头
  useEffect(() => {
    if (!open) stopCamera()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function reset() {
    setPreview(null)
    setUrlInput('')
    setName('')
    setError(null)
    setShowConfirm(false)
    setCat('上装')
    setColor(COLOR_PRESETS[3])
  }

  function handleClose() {
    reset()
    onClose()
  }

  /** 进入预览确认界面 */
  function goConfirm(dataUrl: string) {
    setPreview(dataUrl)
    // 默认名称:根据品类给一个占位
    setName((prev) => prev || `我的${cat}`)
    setShowConfirm(true)
  }

  /* ---------- 相册 ---------- */
  const handleAlbum = async () => {
    setError(null)
    setBusy(true)
    try {
      const dataUrl = await pickFromAlbum()
      if (dataUrl) goConfirm(dataUrl) // null = 用户取消,静默处理
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  /* ---------- 拍照 ---------- */
  const handleCameraOpen = async () => {
    setError(null)
    // 移动端直接走 capture(系统相机),桌面端用 getUserMedia
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
    if (isMobile) {
      setBusy(true)
      try {
        const dataUrl = await takePhotoViaCapture()
        if (dataUrl) goConfirm(dataUrl)
      } catch (e) {
        setError((e as Error).message)
      } finally {
        setBusy(false)
      }
      return
    }
    // 桌面:打开摄像头预览
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      setCameraOpen(true)
      // 等待 video 元素挂载
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
      }, 50)
    } catch {
      setError('无法访问摄像头,请检查权限或改用相册导入')
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraOpen(false)
  }

  function captureShot() {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/png')
    stopCamera()
    goConfirm(dataUrl)
  }

  /* ---------- URL ---------- */
  const handleUrl = async () => {
    setError(null)
    if (!urlInput.trim()) {
      setError('请输入图片链接')
      return
    }
    setBusy(true)
    try {
      const dataUrl = await importFromUrl(urlInput)
      goConfirm(dataUrl)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  /* ---------- 确认入库 ---------- */
  const handleConfirm = async () => {
    if (!preview) return
    setBusy(true)
    const finalName = name.trim() || `我的${cat}`
    let dims = { width: 240, height: 300 }
    try {
      dims = await loadImageSize(preview)
    } catch {
      // 尺寸获取失败用默认值
    }
    const item = addItem({
      name: finalName,
      category: cat,
      brand: '自定义',
      color: color.name,
      colorHex: color.hex,
      image: preview,
    })
    addToCanvas({
      itemId: item.id,
      src: preview,
      naturalWidth: dims.width,
      naturalHeight: dims.height,
    })
    setBusy(false)
    handleClose()
  }

  return (
    <>
      {/* 遮罩 */}
      <div
        className={`absolute inset-0 z-40 bg-black/40 transition-opacity ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={handleClose}
      />
      {/* 面板本体 */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-50 flex max-h-[80%] flex-col rounded-t-3xl bg-white shadow-2xl transition-transform duration-300 safe-bottom ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-black/10 absolute left-1/2 -translate-x-1/2 top-2" />
          <h3 className="text-[15px] font-semibold text-ink">导入服装</h3>
          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 btn-tap"
          >
            <X size={16} />
          </button>
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-6">
          {/* 摄像头取景 */}
          {cameraOpen && (
            <div className="mb-4 overflow-hidden rounded-2xl bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-64 w-full object-cover"
              />
              <div className="flex justify-center gap-3 p-3">
                <button
                  onClick={captureShot}
                  className="flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-white btn-tap"
                >
                  <Check size={16} /> 拍下这张
                </button>
                <button
                  onClick={stopCamera}
                  className="rounded-full bg-black/10 px-4 py-2.5 text-sm text-ink-soft btn-tap"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {/* 确认预览 */}
          {showConfirm && preview ? (
            <div className="fade-in-up">
              <div className="mb-3 flex items-center justify-center rounded-2xl bg-canvas p-3">
                <img
                  src={preview}
                  alt="预览"
                  className="max-h-48 max-w-full object-contain"
                />
              </div>

              {/* 名称 */}
              <p className="mb-1.5 text-[13px] font-medium text-ink-soft">
                单品名称
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`我的${cat}`}
                maxLength={20}
                className="mb-3 w-full rounded-xl border border-black/10 bg-canvas px-3 py-2.5 text-sm outline-none focus:border-gold"
              />

              {/* 品类 */}
              <p className="mb-2 text-[13px] font-medium text-ink-soft">
                选择品类
              </p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <Tag key={c} active={cat === c} onClick={() => setCat(c)}>
                    {c}
                  </Tag>
                ))}
              </div>

              {/* 颜色 */}
              <p className="mb-2 text-[13px] font-medium text-ink-soft">
                主色
              </p>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => setColor(c)}
                    aria-label={c.name}
                    className={`h-8 w-8 rounded-full border-2 btn-tap ${
                      color.hex === c.hex
                        ? 'border-gold ring-2 ring-gold/30'
                        : 'border-black/10'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                {/* 自定义取色器 */}
                <label className="relative h-8 w-8 cursor-pointer overflow-hidden rounded-full border-2 border-black/10 btn-tap">
                  <span
                    className="absolute inset-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <input
                    type="color"
                    value={color.hex}
                    onChange={(e) =>
                      setColor({ name: '自选', hex: e.target.value })
                    }
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowConfirm(false)
                    setPreview(null)
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-black/5 py-3 text-sm text-ink-soft btn-tap"
                >
                  <RefreshCw size={15} /> 重选
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex flex-[2] items-center justify-center gap-1.5 rounded-xl bg-gold py-3 text-sm font-medium text-white btn-tap"
                >
                  <Check size={16} /> 确认导入并加入画布
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 三种导入方式入口 */}
              <div className="grid grid-cols-3 gap-3 py-2">
                <ImportTile
                  icon={<ImageIcon size={22} />}
                  label="相册"
                  onClick={handleAlbum}
                />
                <ImportTile
                  icon={<Camera size={22} />}
                  label="拍照"
                  onClick={handleCameraOpen}
                />
                <ImportTile
                  icon={<Link2 size={22} />}
                  label="链接"
                  onClick={() =>
                    document.getElementById('url-input')?.focus()
                  }
                />
              </div>

              {/* URL 输入 */}
              <div className="mt-4">
                <label className="mb-1.5 block text-[13px] text-ink-soft">
                  输入商品/图片链接
                </label>
                <div className="flex gap-2">
                  <input
                    id="url-input"
                    type="url"
                    inputMode="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/item.jpg"
                    className="min-w-0 flex-1 rounded-xl border border-black/10 bg-canvas px-3 py-2.5 text-sm outline-none focus:border-gold"
                  />
                  <button
                    onClick={handleUrl}
                    className="shrink-0 rounded-xl bg-ink px-4 text-sm text-white btn-tap"
                  >
                    预览
                  </button>
                </div>
              </div>

              {error && (
                <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-600">
                  {error}
                </p>
              )}

              <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-muted">
                导入后可在画布上自由摆放,
                <br />
                选中单品点剪刀即可 AI 一键抠图。
              </p>
            </>
          )}
        </div>

        {busy && <Loading fullscreen text="处理中…" />}
      </div>
    </>
  )
}

function ImportTile({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl bg-canvas py-5 btn-tap"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gold-dark shadow-sm">
        {icon}
      </span>
      <span className="text-[13px] text-ink-soft">{label}</span>
    </button>
  )
}
