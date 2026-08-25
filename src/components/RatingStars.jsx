import { Star } from 'lucide-react'

export default function RatingStars({ rating, reviews, className = '', tone = 'dark' }) {
  if (!rating) {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className}`}>
        <span className={`chip ${tone === 'dark' ? 'bg-ink-50 text-ink-500' : 'bg-white/10 text-white/70'}`}>New</span>
        {reviews ? <span className={`text-xs ${tone === 'dark' ? 'text-ink-400' : 'text-white/60'}`}>({reviews})</span> : null}
      </span>
    )
  }
  const base = tone === 'dark' ? 'text-ink-400' : 'text-white/30'
  const fill = 'text-jua-400'
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} aria-label={`Rated ${rating} out of 5`}>
      <span className="relative inline-flex">
        <span className={`flex ${base}`}>
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
          ))}
        </span>
        <span className={`absolute inset-0 flex overflow-hidden ${fill}`} style={{ width: `${(rating / 5) * 100}%` }}>
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 shrink-0 fill-current" strokeWidth={0} />
          ))}
        </span>
      </span>
      <span className={`text-xs font-semibold ${tone === 'dark' ? 'text-ink-800' : 'text-white'}`}>{rating.toFixed(1)}</span>
      {reviews != null && (
        <span className={`text-xs ${tone === 'dark' ? 'text-ink-400' : 'text-white/60'}`}>({reviews})</span>
      )}
    </span>
  )
}
