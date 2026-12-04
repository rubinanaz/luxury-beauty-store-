import { useState } from 'react'
import { ImagePlus, Star, Trash2 } from 'lucide-react'
import { compressImageFile } from '../../utils/compressImageFile'
import { isImageFile } from '../../utils/isImageFile'

const MAX_IMAGES = 8

const safeImages = (prev) => (Array.isArray(prev?.images) ? prev.images : [])

/**
 * POS-style: click → laptop folder → photo shows immediately.
 */
const ImageUpload = ({ images = [], mainImage = '', onChange, onError, onUploaded, title = 'Product photo' }) => {
  const [busy, setBusy] = useState(false)
  const [localError, setLocalError] = useState('')

  const setMain = (url) => {
    onChange((prev) => {
      const list = safeImages(prev)
      const rest = list.filter((u) => u !== url)
      return { images: [url, ...rest], mainImage: url }
    })
  }

  const remove = (url) => {
    onChange((prev) => {
      const list = safeImages(prev)
      const next = list.filter((u) => u !== url)
      return {
        images: next,
        mainImage: prev.mainImage === url ? next[0] || '' : prev.mainImage,
      }
    })
  }

  const addPhotos = async (files) => {
    const list = files.filter(isImageFile)
    if (!list.length) {
      const msg = 'Please choose a photo (JPG, PNG, WEBP).'
      setLocalError(msg)
      onError?.(msg)
      return
    }

    const slotsLeft = MAX_IMAGES - images.length
    if (slotsLeft <= 0) {
      const msg = `You can add up to ${MAX_IMAGES} photos per product.`
      setLocalError(msg)
      onError?.(msg)
      return
    }

    setLocalError('')
    setBusy(true)
    let added = 0

    try {
      for (const file of list.slice(0, slotsLeft)) {
        const preview = URL.createObjectURL(file)

        onChange((prev) => {
          const current = safeImages(prev)
          return {
            images: [...current, preview],
            mainImage: prev.mainImage || preview,
          }
        })

        try {
          const dataUrl = await compressImageFile(file)
          onChange((prev) => {
            const current = safeImages(prev)
            const nextImages = current.map((u) => (u === preview ? dataUrl : u))
            return {
              images: nextImages,
              mainImage: prev.mainImage === preview ? dataUrl : prev.mainImage || dataUrl,
            }
          })
          added += 1
        } catch (e) {
          onChange((prev) => {
            const current = safeImages(prev)
            const next = current.filter((u) => u !== preview)
            return {
              images: next,
              mainImage: prev.mainImage === preview ? next[0] || '' : prev.mainImage,
            }
          })
          const msg =
            e?.message === 'CANNOT_READ_IMAGE'
              ? `Could not open "${file.name}". Try saving as JPG.`
              : e?.message === 'IMAGE_TOO_LARGE'
                ? `"${file.name}" is too large — try another photo.`
                : `Could not add "${file.name}".`
          setLocalError(msg)
          onError?.(msg)
        } finally {
          URL.revokeObjectURL(preview)
        }
      }
      if (added) {
        setLocalError('')
        onUploaded?.({ count: added })
      }
    } finally {
      setBusy(false)
    }
  }

  const onInputChange = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length) void addPhotos(files)
  }

  return (
    <section className="rounded-[18px] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
      <h2 className="border-b border-[#B58E5F]/40 pb-3 font-[family-name:var(--font-display)] text-base text-[#2B0504]">
        {title}
      </h2>

      <label
        className={`mt-5 flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-[#2B0504] px-5 py-4 text-[#F9F7F2] shadow-md transition hover:bg-[#3D0A08] ${busy ? 'pointer-events-none opacity-60' : ''}`}
      >
        <ImagePlus className="h-6 w-6 shrink-0" aria-hidden />
        <span className="text-left">
          <span className="block text-sm font-semibold">{busy ? 'Adding photo…' : 'Add photo from laptop'}</span>
          <span className="block text-xs font-normal text-[#F9F7F2]/80">JPG · PNG · WEBP — size adjusts automatically</span>
        </span>
        <input
          type="file"
          accept="image/*,.png,.jpg,.jpeg,.webp"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={onInputChange}
        />
      </label>

      {localError ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {localError}
        </p>
      ) : null}

      {images.length > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {images.map((url, i) => {
            const isMain = mainImage === url || (!mainImage && i === 0)
            return (
              <div
                key={`${i}-${String(url).slice(0, 48)}`}
                className="group relative aspect-square overflow-hidden rounded-[10px] border border-[#F0EBE3]"
              >
                <img src={url} alt="" className={`h-full w-full object-cover ${isMain ? 'ring-2 ring-[#B58E5F]' : ''}`} />
                {isMain ? (
                  <span className="absolute left-1 top-1 rounded bg-[#B58E5F] px-1.5 py-0.5 text-[10px] font-semibold text-[#2B0504]">
                    Main
                  </span>
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition group-hover:opacity-100">
                  <button
                    type="button"
                    className="rounded-full bg-white/90 p-2 text-[#B58E5F] hover:bg-white"
                    aria-label="Set as main"
                    onClick={() => setMain(url)}
                  >
                    <Star size={16} />
                  </button>
                  <button
                    type="button"
                    className="rounded-full bg-white/90 p-2 text-red-600 hover:bg-white"
                    aria-label="Remove"
                    onClick={() => remove(url)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="mt-3 text-center text-xs text-[#999]">No photo yet — tap the button above to choose from your computer.</p>
      )}
    </section>
  )
}

export default ImageUpload
