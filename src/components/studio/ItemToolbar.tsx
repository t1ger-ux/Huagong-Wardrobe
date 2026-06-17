/**
 * 选中单品时的浮动工具栏
 *  缩放 −/+  ·  左旋/右旋  ·  抠图  ·  删除
 */
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Scissors,
  Trash2,
} from 'lucide-react'
import { useStudioStore } from '../../store/studioStore'

export default function ItemToolbar({
  onRemoveBg,
  processing,
}: {
  onRemoveBg: () => void
  processing: boolean
}) {
  const selectedId = useStudioStore((s) => s.selectedId)
  const zoomIn = useStudioStore((s) => s.zoomIn)
  const zoomOut = useStudioStore((s) => s.zoomOut)
  const rotateLeft = useStudioStore((s) => s.rotateLeft)
  const rotateRight = useStudioStore((s) => s.rotateRight)
  const remove = useStudioStore((s) => s.remove)

  if (!selectedId) return null

  const Btn = ({
    onClick,
    label,
    children,
    disabled,
  }: {
    onClick: () => void
    label: string
    children: React.ReactNode
    disabled?: boolean
  }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink shadow-md btn-tap disabled:opacity-40"
    >
      {children}
    </button>
  )

  return (
    <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
      <div className="flex items-center gap-1.5 rounded-2xl bg-black/5 p-1.5 backdrop-blur-md">
        <Btn onClick={() => zoomOut(selectedId)} label="缩小">
          <ZoomOut size={20} />
        </Btn>
        <Btn onClick={() => zoomIn(selectedId)} label="放大">
          <ZoomIn size={20} />
        </Btn>
        <div className="mx-0.5 h-6 w-px bg-black/10" />
        <Btn onClick={() => rotateLeft(selectedId)} label="左旋转">
          <RotateCcw size={19} />
        </Btn>
        <Btn onClick={() => rotateRight(selectedId)} label="右旋转">
          <RotateCw size={19} />
        </Btn>
        <div className="mx-0.5 h-6 w-px bg-black/10" />
        <Btn onClick={onRemoveBg} label="抠图" disabled={processing}>
          <Scissors size={19} className="text-gold-dark" />
        </Btn>
        <Btn onClick={() => remove(selectedId)} label="删除">
          <Trash2 size={19} className="text-red-500" />
        </Btn>
      </div>
    </div>
  )
}
