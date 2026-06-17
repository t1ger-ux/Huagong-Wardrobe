/**
 * 图片导入工具
 *  - loadImageSize:加载图片并返回原始宽高(画布放置时按中心缩放需要)
 *  - fileToDataURL:File → data URL
 *  - urlToDataURL:网络 URL → data URL(跨域时用 fetch + blob)
 *  - pickFromAlbum:从相册选择(文件选择器),取消返回 null
 *  - takePhotoViaCapture:拍照(capture),取消返回 null
 *  - importFromUrl:从网络图片 URL 导入(带预览)
 *
 * 所有导入路径最终都产出 data URL,便于:
 *  1) 在 <img> 中直接预览
 *  2) 传给 @imgly/background-removal 做本地抠图
 *
 * 约定:pick 类函数返回 null 表示用户主动取消(不视为错误)。
 */

/** 加载图片,返回原始宽高 */
export function loadImageSize(
  src: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = src
  })
}

/** File → data URL */
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('读取文件失败'))
    reader.readAsDataURL(file)
  })
}

/** 任意 URL(http/blob/data)→ data URL,跨域图片走 fetch+blob */
export async function urlToDataURL(url: string): Promise<string> {
  // 已经是 data URL 直接返回
  if (url.startsWith('data:')) return url
  // blob URL 用 FileReader
  if (url.startsWith('blob:')) {
    const resp = await fetch(url)
    const blob = await resp.blob()
    return blobToDataURL(blob)
  }
  // http(s):尝试 fetch,失败则提示用户图片可能不支持跨域
  try {
    const resp = await fetch(url, { mode: 'cors' })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const blob = await resp.blob()
    if (!blob.type.startsWith('image/')) {
      throw new Error('该链接不是图片')
    }
    return blobToDataURL(blob)
  } catch (e) {
    throw new Error(
      '无法获取该图片,可能是跨域限制或链接失效。请改用相册/拍照导入,或复制图片到本地。',
    )
  }
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.readAsDataURL(blob)
  })
}

/**
 * 弹出文件选择(input)。返回 data URL,用户取消则返回 null。
 * 用 window focus 事件区分取消:文件对话框关闭时窗口重新获得焦点,
 * 若此时没有选中文件 → 视为取消。
 */
function pickFileViaInput(options: {
  accept?: string
  capture?: string
}): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = options.accept ?? 'image/*'
    if (options.capture) input.setAttribute('capture', options.capture)

    let settled = false
    const done = (val: string | null) => {
      if (settled) return
      settled = true
      cleanup()
      resolve(val)
    }
    const cleanup = () => {
      input.onchange = null
      window.removeEventListener('focus', onFocus)
    }

    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        done(null)
        return
      }
      try {
        done(await fileToDataURL(file))
      } catch {
        done(null)
      }
    }

    // 用户取消:窗口重新获得焦点(对话框关闭)且未选文件 → 视为取消
    const onFocus = () => {
      setTimeout(() => {
        if (!settled && (!input.files || input.files.length === 0)) {
          done(null)
        }
      }, 300)
    }
    window.addEventListener('focus', onFocus)

    input.click()
  })
}

/** 从相册选择一张图片(返回 data URL,取消返回 null) */
export function pickFromAlbum(): Promise<string | null> {
  return pickFileViaInput({ accept: 'image/*' })
}

/**
 * 拍照(移动端 capture)。返回 data URL,取消返回 null。
 * 桌面端应改用 getUserMedia(见 ImportPanel)。
 */
export function takePhotoViaCapture(): Promise<string | null> {
  return pickFileViaInput({ accept: 'image/*', capture: 'environment' })
}

/**
 * 从网络图片 URL 导入(返回 data URL)。
 * 调用方应先做预览确认,这里只负责拉取转换。
 */
export async function importFromUrl(url: string): Promise<string> {
  const trimmed = url.trim()
  if (!trimmed) throw new Error('请输入图片链接')
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('data:')) {
    throw new Error('请输入 http(s) 链接')
  }
  return urlToDataURL(trimmed)
}
