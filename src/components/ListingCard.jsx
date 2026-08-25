import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, MapPin, Sparkles } from 'lucide-react'
import { categoryById } from '../data/categories'
import BrandMark from './BrandMark.jsx'
import CategoryIcon from './CategoryIcon.jsx'
import RatingStars from './RatingStars.jsx'

export const PRICE_LABEL = { 1: 'Budget-friendly', 2: 'Mid-range', 3: 'Premium' }

export default function ListingCard({ listing, variant = 'grid', className = '', style }) {
  const cat = categoryById(listing.category)
  const body =
    variant === 'list' ? (
      <div className="flex gap-4 p-4">
        <div className="relative h-28 w-32 shrink-0 overflow-hidden rounded-xl sm:w-40">
          <img src={listing.gallery[0]} alt={listing.name} loading="lazy" className="h-full w-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-bold leading-tight tracking-tight text-ink-900">{listing.name}</h3>
            {listing.verified && (
              <span className="chip shrink-0 bg-shamba-50 text-shamba-700">
                <BadgeCheck className="h-3 w-3" /> Verified
              </span>
            )}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-500">
            <MapPin className="h-3 w-3" /> {listing.town}, {listing.county}
            <span className="text-ink-300">·</span> {PRICE_LABEL[listing.price]}
          </p>
          <p className="mt-2 line-clamp-2 text-sm text-ink-600">{listing.description}</p>
          <div className="mt-2 flex items-center justify-between">
            <RatingStars rating={listing.rating} reviews={listing.reviews} />
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-shamba-700">
              View details <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    ) : (
      <>
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={listing.gallery[0]}
            alt={listing.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
            {listing.featured ? (
              <span className="chip bg-jua-400 text-ink-900 shadow-pill">
                <Sparkles className="h-3 w-3" /> Featured
              </span>
            ) : (
              <span />
            )}
            {listing.verified && (
              <span className="chip bg-ink-900/80 text-shamba-300 backdrop-blur-sm">
                <BadgeCheck className="h-3 w-3" /> Verified
              </span>
            )}
          </div>
          <div className="absolute -bottom-5 left-4 rounded-2xl bg-white p-1 shadow-card">
            <BrandMark listing={listing} size={40} surface="#FFFFFF" />
          </div>
        </div>
        <div className="p-4 pt-7">
          <div className="flex items-center gap-2">
            <span className="chip" style={{ backgroundColor: `${cat.color}1A`, color: cat.color }}>
              <CategoryIcon id={listing.category} className="h-3 w-3" />
              {cat.short}
            </span>
            <span className="flex items-center gap-1 text-2xs font-medium text-ink-400">
              <MapPin className="h-3 w-3" /> {listing.town}
            </span>
          </div>
          <h3 className="mt-2 line-clamp-1 font-display text-base font-bold tracking-tight text-ink-900">
            {listing.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-500">{listing.description}</p>
          <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-3">
            <RatingStars rating={listing.rating} reviews={listing.reviews} />
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-shamba-700 transition group-hover:gap-2">
              View <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </>
    )

  return (
    <Link
      to={`/listing/${listing.slug}`}
      className={`card-surface group block overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift ${className}`}
      style={style}
    >
      {body}
    </Link>
  )
}
