/**
 * 衣橱 Store —— 管理所有服装单品(内置 + 用户导入)
 */
import { create } from 'zustand'
import type { ClothingItem, Category } from '../types'
import { SAMPLE_ITEMS } from '../data/sampleData'

export interface WardrobeState {
  /** 全部单品 */
  items: ClothingItem[]
  /** 按 id 快速查找 */
  getById: (id: string) => ClothingItem | undefined
  /** 新增单品(导入) */
  addItem: (item: Omit<ClothingItem, 'id'>) => ClothingItem
}

let seq = 0
const genId = () => `usr-${Date.now().toString(36)}-${(seq++).toString(36)}`

export const useWardrobeStore = create<WardrobeState>((set, get) => ({
  items: SAMPLE_ITEMS,

  getById: (id) => get().items.find((i) => i.id === id),

  addItem: (item) => {
    const full: ClothingItem = { ...item, id: genId(), builtin: false }
    set((s) => ({ items: [full, ...s.items] }))
    return full
  },
}))

/** 按品类过滤的便捷 selector */
export function selectByCategory(items: ClothingItem[], cat: Category | '全部') {
  if (cat === '全部') return items
  return items.filter((i) => i.category === cat)
}
