/**
 * 风格标签小药丸
 */
import type { StyleTag } from '../../types'

export default function Tag({
  children,
  active,
  onClick,
  size = 'md',
}: {
  children: React.ReactNode
  active?: boolean
  onClick?: () => void
  size?: 'sm' | 'md'
}) {
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center rounded-full ${pad} btn-tap ${
        onClick ? 'cursor-pointer' : ''
      } ${
        active
          ? 'bg-gold text-white'
          : 'bg-black/5 text-ink-soft'
      }`}
    >
      {children}
    </span>
  )
}

/** 风格标签专用 */
export function StyleTagPill({
  tag,
  active,
  onClick,
}: {
  tag: StyleTag
  active?: boolean
  onClick?: () => void
}) {
  return (
    <Tag active={active} onClick={onClick}>
      {tag}
    </Tag>
  )
}
