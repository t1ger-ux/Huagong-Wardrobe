/**
 * 画布 Store —— 管理搭配室画布上放置的单品实例
 */
import { create } from 'zustand'
import type { CanvasItem } from '../types'

/** 缩放范围 */
export const MIN_SCALE = 0.3
export const MAX_SCALE = 3.0
/** 缩放步进 */
export const SCALE_STEP = 0.1
/** 旋转步进(deg) */
export const ROTATE_STEP = 15

export interface StudioState {
  /** 画布上的实例 */
  canvasItems: CanvasItem[]
  /** 当前选中的实例 id */
  selectedId: string | null

  /** 加入一件单品到画布(居中放置) */
  add: (data: {
    itemId: string
    src: string
    naturalWidth: number
    naturalHeight: number
    centerX?: number
    centerY?: number
  }) => string
  /** 移动实例 */
  move: (id: string, x: number, y: number) => void
  /** 设置缩放 */
  setScale: (id: string, scale: number) => void
  /** 放大 */
  zoomIn: (id: string) => void
  /** 缩小 */
  zoomOut: (id: string) => void
  /** 设置旋转 */
  setRotation: (id: string, deg: number) => void
  /** 左转(逆时针) */
  rotateLeft: (id: string) => void
  /** 右转(顺时针) */
  rotateRight: (id: string) => void
  /** 抠图后替换图片源 */
  setRemoved: (id: string, newSrc: string) => void
  /** 选中 */
  select: (id: string | null) => void
  /** 删除单个 */
  remove: (id: string) => void
  /** 清空画布 */
  clear: () => void
}

let seq = 0
const genId = () => `cv-${Date.now().toString(36)}-${(seq++).toString(36)}`

const clampScale = (s: number) =>
  Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(s * 100) / 100))

export const useStudioStore = create<StudioState>((set, get) => ({
  canvasItems: [],
  selectedId: null,

  add: ({ itemId, src, naturalWidth, naturalHeight, centerX = 195, centerY = 380 }) => {
    const id = genId()
    const item: CanvasItem = {
      id,
      itemId,
      src,
      x: centerX,
      y: centerY,
      scale: 1,
      rotation: 0,
      removed: false,
      naturalWidth,
      naturalHeight,
    }
    set((s) => ({ canvasItems: [...s.canvasItems, item], selectedId: id }))
    return id
  },

  move: (id, x, y) =>
    set((s) => ({
      canvasItems: s.canvasItems.map((i) =>
        i.id === id ? { ...i, x, y } : i,
      ),
    })),

  setScale: (id, scale) =>
    set((s) => ({
      canvasItems: s.canvasItems.map((i) =>
        i.id === id ? { ...i, scale: clampScale(scale) } : i,
      ),
    })),

  zoomIn: (id) => {
    const cur = get().canvasItems.find((i) => i.id === id)
    if (cur) get().setScale(id, cur.scale + SCALE_STEP)
  },

  zoomOut: (id) => {
    const cur = get().canvasItems.find((i) => i.id === id)
    if (cur) get().setScale(id, cur.scale - SCALE_STEP)
  },

  setRotation: (id, deg) =>
    set((s) => ({
      canvasItems: s.canvasItems.map((i) =>
        i.id === id ? { ...i, rotation: ((deg % 360) + 360) % 360 } : i,
      ),
    })),

  rotateLeft: (id) => {
    const cur = get().canvasItems.find((i) => i.id === id)
    if (cur) get().setRotation(id, cur.rotation - ROTATE_STEP)
  },

  rotateRight: (id) => {
    const cur = get().canvasItems.find((i) => i.id === id)
    if (cur) get().setRotation(id, cur.rotation + ROTATE_STEP)
  },

  setRemoved: (id, newSrc) =>
    set((s) => ({
      canvasItems: s.canvasItems.map((i) =>
        i.id === id ? { ...i, src: newSrc, removed: true } : i,
      ),
    })),

  select: (id) => set({ selectedId: id }),

  remove: (id) =>
    set((s) => ({
      canvasItems: s.canvasItems.filter((i) => i.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  clear: () => set({ canvasItems: [], selectedId: null }),
}))
