import { useRef, useState } from 'react'
import { ImagePlus, Upload, X } from 'lucide-react'
import { mediaPoolFor } from '../../data/categories'
import { fileToDataUrl } from '../../lib/images'

// Gallery editor: remove photos, add from the category stock pool, or upload
// (downscaled client-side to a data URL).
export default function PhotoPicker({ category, value, onChange }) {
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const pool = mediaPoolFor(category).filter((p) => !value.includes(p))
  const full = value.length >= 6

  const remove = (src) => onChange(value.filter((v) => v !== src))
  const add = (src) => !full && onChange([...value, src])

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || full) return
    setBusy(true)
    try {
      const url = await fileToDataUrl(file)
      onChange([...value, url])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {value.map((src, i) => (
          <div key={src.slice(0, 48) + i} className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-ink-100">
            <img src={src} alt={`Listing photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute left-1.5 top-1.5 rounded bg-ink-900/80 px-1.5 py-0.5 text-2xs font-bold text-white">Cover</span>
            )}
            <button
              type="button"
              onClick={() => remove(src)}
              className="absolute right-1.5 top-1.5 rounded-full bg-ink-900/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
              aria-label="Remove photo"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} disabled={full || busy} className="btn-ghost px-3 py-1.5 text-xs">
          <Upload className="h-3.5 w-3.5" /> {busy ? 'Processing…' : 'Upload photo'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
        <span className="text-2xs text-ink-400">{value.length}/6 · first photo is the cover</span>
      </div>

      {pool.length > 0 && !full && (
        <div>
          <p className="mb-1.5 text-2xs font-bold uppercase tracking-widest text-ink-400">Or add from the Saka library</p>
          <div className="flex flex-wrap gap-2">
            {pool.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => add(src)}
                className="group relative h-14 w-20 overflow-hidden rounded-lg border border-ink-100"
                aria-label="Add library photo"
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
                <span className="absolute inset-0 grid place-items-center bg-ink-900/0 text-white opacity-0 transition group-hover:bg-ink-900/40 group-hover:opacity-100">
                  <ImagePlus className="h-4 w-4" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
