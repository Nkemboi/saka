import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'

// Photo grid with a keyboard-navigable lightbox.
export default function GallerySection({ listing }) {
  const [openAt, setOpenAt] = useState(null)
  const photos = listing.gallery

  const close = useCallback(() => setOpenAt(null), [])
  const step = useCallback(
    (d) => setOpenAt((i) => (i + d + photos.length) % photos.length),
    [photos.length],
  )

  useEffect(() => {
    if (openAt == null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [openAt, close, step])

  return (
    <section aria-label="Photo gallery">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <Images className="h-4 w-4 text-shamba-600" /> Photos
        </h2>
        <span className="text-xs font-medium text-ink-400">{photos.length} photos</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:grid-rows-2">
        {photos.map((src, i) => {
          const isLast = i === photos.length - 1
          // when the small cells don't fill the 2x2 remainder, stretch the last one
          const stretchLast = i > 0 && isLast && (photos.length - 1) % 2 === 1
          return (
          <button
            key={src + i}
            onClick={() => setOpenAt(i)}
            className={`group relative overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-shamba-600 ${
              i === 0 ? 'col-span-2 row-span-2' : ''
            } ${stretchLast ? 'col-span-2' : ''}`}
            aria-label={`Open photo ${i + 1}`}
          >
            <img
              src={src}
              alt={`${listing.name} photo ${i + 1}`}
              loading="lazy"
              className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.05] ${
                i === 0 ? 'h-full min-h-[240px]' : 'h-28 sm:h-full'
              }`}
            />
            <span className="absolute inset-0 bg-ink-900/0 transition group-hover:bg-ink-900/10" />
          </button>
          )
        })}
      </div>

      {openAt != null && (
        <div className="fixed inset-0 z-[1300] flex flex-col bg-ink-900/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm font-semibold">
              {listing.name} <span className="text-white/50">· {openAt + 1} / {photos.length}</span>
            </span>
            <button onClick={close} className="rounded-full bg-white/10 p-2 transition hover:bg-white/20" aria-label="Close viewer">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-14 pb-6">
            <button
              onClick={() => step(-1)}
              className="absolute left-3 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/25"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={photos[openAt]}
              alt={`${listing.name} photo ${openAt + 1}`}
              className="max-h-full max-w-full animate-scale-in rounded-xl object-contain shadow-lift"
            />
            <button
              onClick={() => step(1)}
              className="absolute right-3 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/25"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
