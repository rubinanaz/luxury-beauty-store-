import { isImageFile } from './isImageFile'

const DEFAULT_MAX_BYTES = 280_000

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('CANNOT_READ_IMAGE'))
    }
    img.src = objectUrl
  })
}

/**
 * Auto-resize & compress any photo from the admin's computer (POS-style).
 */
export async function compressImageFile(
  file,
  { maxWidth = 1200, maxHeight = 1200, maxBytes = DEFAULT_MAX_BYTES } = {},
) {
  if (!isImageFile(file)) {
    throw new Error('NOT_AN_IMAGE')
  }

  const img = await loadImageFromFile(file)

  let targetW = maxWidth
  let targetH = maxHeight

  const render = (w, h, quality) => {
    let width = img.naturalWidth || img.width
    let height = img.naturalHeight || img.height
    const scale = Math.min(1, w / width, h / height)
    width = Math.max(1, Math.round(width * scale))
    height = Math.max(1, Math.round(height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE')
    ctx.drawImage(img, 0, 0, width, height)
    return canvas.toDataURL('image/jpeg', quality)
  }

  const byteLen = (dataUrl) => {
    const base64 = dataUrl.split(',')[1] || ''
    return Math.ceil((base64.length * 3) / 4)
  }

  let quality = 0.85
  let dataUrl = render(targetW, targetH, quality)

  while (byteLen(dataUrl) > maxBytes && (quality > 0.45 || targetW > 480)) {
    if (quality > 0.45) {
      quality = Math.max(0.45, quality - 0.12)
      dataUrl = render(targetW, targetH, quality)
    } else {
      targetW = Math.round(targetW * 0.82)
      targetH = Math.round(targetH * 0.82)
      quality = 0.78
      dataUrl = render(targetW, targetH, quality)
    }
  }

  if (byteLen(dataUrl) > maxBytes) {
    throw new Error('IMAGE_TOO_LARGE')
  }
  return dataUrl
}
