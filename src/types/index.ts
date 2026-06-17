/**
 * Outfit Studio 类型定义
 */

/** 服装品类 */
export type Category =
  | '上装'
  | '下装'
  | '鞋履'
  | '外套'
  | '连衣裙'
  | '配饰'

/** 全部品类列表(用于筛选 UI) */
export const CATEGORIES: Category[] = [
  '上装',
  '下装',
  '鞋履',
  '外套',
  '连衣裙',
  '配饰',
]

/** 风格标签 */
export type StyleTag =
  | '休闲'
  | '正式'
  | '街头'
  | '复古'
  | '极简'
  | '运动'
  | '优雅'
  | '韩系'
  | '日系'
  | '波西米亚'

/** 全部风格标签 */
export const STYLE_TAGS: StyleTag[] = [
  '休闲',
  '正式',
  '街头',
  '复古',
  '极简',
  '运动',
  '优雅',
  '韩系',
  '日系',
  '波西米亚',
]

/** 服装单品 */
export interface ClothingItem {
  /** 唯一 id */
  id: string
  /** 单品名称 */
  name: string
  /** 品类 */
  category: Category
  /** 品牌 */
  brand: string
  /** 颜色名(中文) */
  color: string
  /** 颜色色值(用于色块),hex */
  colorHex: string
  /**
   * 图片源:可以是 data URL(SVG)、blob URL、http URL 或 base64。
   * 内置示例用 SVG 剪影(透明背景)。
   */
  image: string
  /** 来源标记,内置示例为 true,用户导入为 false */
  builtin?: boolean
}

/** 穿搭方案 */
export interface Outfit {
  id: string
  /** 风格名称 */
  name: string
  /** 简介 */
  description: string
  /** 风格标签 */
  tags: StyleTag[]
  /** 封面图(SVG data URL) */
  cover: string
  /** 包含的单品 id 列表 */
  itemIds: string[]
}

/** 画布上放置的单品实例 */
export interface CanvasItem {
  /** 实例唯一 id */
  id: string
  /** 关联的衣橱单品 id */
  itemId: string
  /** 中心点 x(画布坐标) */
  x: number
  /** 中心点 y(画布坐标) */
  y: number
  /** 缩放(0.3 ~ 3.0) */
  scale: number
  /** 旋转角度(deg) */
  rotation: number
  /** 实际显示的图片源(抠图后会被替换) */
  src: string
  /** 是否已抠图(去背景) */
  removed: boolean
  /** 原始图片尺寸(用于按中心缩放) */
  naturalWidth: number
  naturalHeight: number
}
