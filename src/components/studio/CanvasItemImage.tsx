/**
 * 画布上的单个单品实例(react-konva)
 *
 * 支持:拖拽移动、点选高亮(金色边框)。
 * 缩放/旋转/删除/抠图由底部工具栏触发(通过 store 操作)。
 */
import { useRef, useEffect } from 'react'
import { Image as KonvaImage } from 'react-konva'
import type Konva from 'konva'
import useImage from 'use-image'
import type { CanvasItem } from '../../types'
import { useStudioStore } from '../../store/studioStore'

/** 画布上图片的统一显示基准宽度(按比例缩放到此宽) */
const BASE_DISPLAY_W = 140

export default function CanvasItemImage({
  data,
  selected,
}: {
  data: CanvasItem
  selected: boolean
}) {
  const [img] = useImage(data.src, 'anonymous')
  const ref = useRef<Konva.Image>(null)
  const move = useStudioStore((s) => s.move)
  const select = useStudioStore((s) => s.select)

  // 加载后获取尺寸(若 store 里还没有准确尺寸,这里不写回,避免循环;
  // add() 时已通过 loadImageSize 写入)
  useEffect(() => {
    if (img && ref.current) {
      ref.current.getLayer()?.batchDraw()
    }
  }, [img])

  if (!img) return null

  // 按原始宽高比,以 BASE_DISPLAY_W 为基准计算显示尺寸
  const ratio = img.height / img.width
  const displayW = BASE_DISPLAY_W
  const displayH = BASE_DISPLAY_W * ratio

  return (
    <KonvaImage
      ref={ref}
      image={img}
      x={data.x}
      y={data.y}
      // 以中心为锚点偏移
      offsetX={displayW / 2}
      offsetY={displayH / 2}
      width={displayW}
      height={displayH}
      rotation={data.rotation}
      scaleX={data.scale}
      scaleY={data.scale}
      draggable
      onClick={() => select(data.id)}
      onTap={() => select(data.id)}
      onDragEnd={(e) => {
        move(data.id, e.target.x(), e.target.y())
      }}
      // 选中样式:金色边框 + 阴影
      stroke={selected ? '#D4A24C' : undefined}
      strokeWidth={selected ? 3 : 0}
      shadowColor={selected ? '#D4A24C' : 'black'}
      shadowBlur={selected ? 16 : 6}
      shadowOpacity={selected ? 0.45 : 0.2}
      shadowOffsetX={0}
      shadowOffsetY={selected ? 0 : 3}
    />
  )
}
