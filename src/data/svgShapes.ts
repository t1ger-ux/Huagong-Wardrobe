/**
 * SVG 服装剪影生成器
 *
 * 为每个品类绘制一个简化的矢量服装轮廓,按颜色填充,
 * 输出为可离线使用的 SVG data URL(透明背景)。
 * 这样内置示例单品无需任何网络图片即可展示。
 */
import type { Category } from '../types'

/** 画布尺寸(所有剪影统一 viewBox) */
const W = 240
const H = 300

/** 按品类返回 SVG 路径 d 属性 */
function shapePath(category: Category): string {
  switch (category) {
    case '上装':
      // T恤/衬衫轮廓
      return 'M70,40 L95,28 Q120,38 145,28 L170,40 L210,70 L190,110 L170,90 L170,260 Q170,272 158,272 L82,272 Q70,272 70,260 L70,90 L50,110 L30,70 Z'
    case '下装':
      // 长裤轮廓
      return 'M70,30 L170,30 L178,40 L180,260 Q180,272 168,272 L132,272 Q120,272 120,260 L120,140 L120,260 Q120,272 108,272 L72,272 Q60,272 60,260 L62,40 Z'
    case '鞋履':
      // 运动鞋侧视
      return 'M40,200 L60,150 Q70,130 110,128 L150,128 Q175,128 190,150 L210,200 Q215,215 200,220 L50,220 Q40,215 40,200 Z M60,150 L195,150'
    case '外套':
      // 夹克开襟轮廓
      return 'M60,40 L90,28 L120,40 L120,272 L70,272 Q60,272 60,260 Z M120,40 L150,28 L180,40 L180,260 Q180,272 170,272 L120,272 L120,40 Z M60,40 L20,80 L40,140 L60,120 Z M180,40 L220,80 L200,140 L180,120 Z'
    case '连衣裙':
      // 连衣裙轮廓
      return 'M90,30 L150,30 L160,55 L150,90 L170,272 Q172,280 162,280 L78,280 Q68,280 70,272 L90,90 L80,55 Z'
    case '配饰':
      // 帽子轮廓
      return 'M40,180 Q40,110 120,110 Q200,110 200,180 L200,200 Q200,210 190,210 L50,210 Q40,210 40,200 Z M90,110 Q120,80 150,110'
    default:
      return 'M60,60 L180,60 L180,240 L60,240 Z'
  }
}

/**
 * 生成服装剪影的 SVG data URL。
 * @param category 品类
 * @param colorHex 填充颜色
 * @param label    可选文字标签(品类名),绘于剪影下方
 */
export function makeClothingSvg(
  category: Category,
  colorHex: string,
  label?: string,
): string {
  const path = shapePath(category)
  const text = label
    ? `<text x="${W / 2}" y="${H - 8}" text-anchor="middle" font-family="-apple-system,Segoe UI,sans-serif" font-size="16" fill="#ffffff" opacity="0.85">${label}</text>`
    : ''

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${colorHex}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${colorHex}" stop-opacity="0.78"/>
    </linearGradient>
  </defs>
  <path d="${path}" fill="url(#g)" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2" stroke-linejoin="round"/>
  ${text}
</svg>`

  // 使用 encodeURIComponent 以兼容 # 等字符
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/**
 * 生成穿搭方案封面图:把多个剪影叠放在浅色背景上。
 * @param items  [{category,colorHex}] 从左到右排列
 */
export function makeOutfitCoverSvg(
  items: { category: Category; colorHex: string }[],
): string {
  const cw = 400
  const ch = 520
  const cols = Math.min(items.length, 3)
  const cell = Math.min(110, (cw - 40) / Math.max(cols, 1))
  const startX = (cw - cols * cell) / 2

  const nodes = items
    .map((it, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = startX + col * cell
      // 居中铺满单元格
      const w = cell
      const h = cell * 1.25
      const y = 70 + row * (h + 12)
      // 复用单件剪影,缩放到单元格
      const inner = makeClothingSvg(it.category, it.colorHex, undefined)
      // 注意:直接嵌套 svg 用 image 引用自身 data URL 会很复杂,
      // 这里改用统一形状在封面里重绘
      const path = shapePath(it.category)
      const scaleX = w / 240
      const scaleY = h / 300
      return `<g transform="translate(${x},${y}) scale(${scaleX},${scaleY})">
        <path d="${path}" fill="${it.colorHex}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="3" stroke-linejoin="round"/>
      </g>`
    })
    .join('')

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F4EFE6"/>
      <stop offset="100%" stop-color="#E8E0D2"/>
    </linearGradient>
  </defs>
  <rect width="${cw}" height="${ch}" fill="url(#bg)"/>
  ${nodes}
</svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
