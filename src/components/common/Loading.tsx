/**
 * 加载/处理中遮罩
 */
import { Loader2 } from 'lucide-react'

export default function Loading({
  text = '处理中…',
  fullscreen = false,
}: {
  text?: string
  fullscreen?: boolean
}) {
  const inner = (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/95 px-8 py-6 shadow-xl">
      <Loader2 className="spin-slow text-gold" size={32} />
      <span className="text-sm text-ink-soft">{text}</span>
    </div>
  )

  if (fullscreen) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
        {inner}
      </div>
    )
  }
  return inner
}
