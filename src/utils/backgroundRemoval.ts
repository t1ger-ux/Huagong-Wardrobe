/**
 * AI 智能抠图 —— 浏览器本地推理(无需上传云端)
 *
 * 使用 @imgly/background-removal:
 *  - 首次调用时自动从 CDN 下载约 80MB 的 ONNX 模型并缓存(IndexedDB)
 *  - 之后完全离线运行,保护隐私
 *  - 返回去背景后的 PNG(Blob)
 *
 * 由于模型文件较大且通过 wasm 运行,本封装做了懒加载和错误兜底。
 */

type RemoveFn = typeof import('@imgly/background-removal').removeBackground

let removeFnPromise: Promise<RemoveFn> | null = null

/** 懒加载抠图函数(避免首屏加载整个库) */
function getRemoveFn(): Promise<RemoveFn> {
  if (!removeFnPromise) {
    removeFnPromise = import('@imgly/background-removal').then(
      (m) => m.removeBackground,
    )
  }
  return removeFnPromise
}

/**
 * 对一张图片做背景移除。
 * @param src data URL / blob URL / http URL
 * @returns 去背景后的 PNG data URL
 *
 * @param onProgress 可选的进度回调(0~1,模型下载阶段)
 */
export async function removeBackground(
  src: string,
  onProgress?: (ratio: number) => void,
): Promise<string> {
  const remove = await getRemoveFn()
  try {
    const blob: Blob = await remove(src, {
      // 进度回调
      progress: (key: string, current: number, total: number) => {
        if (onProgress && total > 0) {
          onProgress(current / total)
        }
      },
      output: { format: 'image/png' },
    })
    return blobToDataURL(blob)
  } catch (e) {
    throw new Error(
      '抠图失败:' +
        ((e as Error).message || '模型加载或推理出错,请稍后重试'),
    )
  }
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('读取抠图结果失败'))
    reader.readAsDataURL(blob)
  })
}
