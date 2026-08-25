import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, BadgeCheck, Clock, ExternalLink, Globe, MapPin, Phone, Sparkles, Store, Tags, UserRound,
} from 'lucide-react'
import { categoryById } from '../data/categories'
import { useDirectory } from '../store/DirectoryContext.jsx'
import { formatLocal, telLink } from '../lib/phone'
import { hoursByDay, openState, nairobiNow } from '../lib/time'
import BrandMark from '../components/BrandMark.jsx'
import CategoryIcon from '../components/CategoryIcon.jsx'
import RatingStars from '../components/RatingStars.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import GallerySection from '../components/GallerySection.jsx'
import MapView from '../components/MapView.jsx'
import ListingCard from '../components/ListingCard.jsx'
import { PRICE_LABEL } from '../components/ListingCard.jsx'
import NotFoundPage from './NotFoundPage.jsx'

export default function ListingPage() {
  const { slug } = useParams()
  const { bySlug, listings } = useDirectory()
  const listing = bySlug(slug)

  const similar = useMemo(() => {
    if (!listing) return []
    return listings
      .filter((l) => l.id !== listing.id && (l.category === listing.category || l.county === listing.county))
      .slice(0, 3)
  }, [listing, listings])

  if (!listing) return <NotFoundPage />

  const cat = categoryById(listing.category)
  const open = openState(listing.hours)
  const days = hoursByDay(listing.hours)
  const todayIdx = nairobiNow().day

  return (
    <>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <section className="texture-hero text-white">
        <div className="container-saka py-8 lg:py-10">
          <Link
            to="/results"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-300 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to results
          </Link>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
            <BrandMark listing={listing} size={72} surface="#0E1A16" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl">
                  {listing.name}
                </h1>
                {listing.verified && (
                  <span className="chip bg-shamba-500/20 text-shamba-300 ring-1 ring-shamba-400/40">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </span>
                )}
                {listing.featured && (
                  <span className="chip bg-jua-400 text-ink-900">
                    <Sparkles className="h-3 w-3" /> Featured
                  </span>
                )}
                {listing.claimed && (
                  <span className="chip bg-white/10 text-ink-200 ring-1 ring-white/15">
                    <UserRound className="h-3 w-3" /> Owner-managed
                  </span>
                )}
                {listing.source === 'places' && !listing.claimed && (
                  <span className="chip bg-white/10 text-ink-200 ring-1 ring-white/15">
                    <Globe className="h-3 w-3" /> Places import
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-200">
                <span className="chip" style={{ backgroundColor: `${cat.color}33`, color: '#FCE7DC' }}>
                  <CategoryIcon id={listing.category} className="h-3 w-3" />
                  {cat.name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-shamba-300" />
                  {listing.town}, {listing.county}
                </span>
                <RatingStars rating={listing.rating} reviews={listing.reviews} tone="light" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="container-saka grid gap-6 py-8 lg:grid-cols-[1fr_360px] lg:gap-8">
        <div className="min-w-0 space-y-6">
          <section className="card-surface p-5 sm:p-6" aria-label="About">
            <h2 className="font-display text-lg font-bold tracking-tight">About</h2>
            <p className="mt-3 leading-relaxed text-ink-600">{listing.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {listing.tags.map((t) => (
                <Link
                  key={t}
                  to={`/results?q=${encodeURIComponent(t)}`}
                  className="rounded-full bg-ink-50 px-3 py-1 text-xs font-medium text-ink-600 transition hover:bg-shamba-50 hover:text-shamba-700"
                >
                  #{t}
                </Link>
              ))}
            </div>
            <p className="mt-4 border-t border-ink-100 pt-3 text-xs text-ink-400">
              {PRICE_LABEL[listing.price]} · {cat.blurb}
            </p>
          </section>

          <section className="card-surface p-5 sm:p-6">
            <GallerySection listing={listing} />
          </section>

          <section className="card-surface p-5 sm:p-6" aria-label="Location">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold tracking-tight">
              <MapPin className="h-4 w-4 text-shamba-600" /> Location
            </h2>
            <MapView
              listings={[listing]}
              cluster={false}
              className="h-64 w-full overflow-hidden rounded-xl"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-ink-600">{listing.address}</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${listing.lat},${listing.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-shamba-700 hover:text-shamba-800"
              >
                Get directions <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </section>
        </div>

        {/* ── Sidebar ───────────────────────────────────────────────────── */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="card-surface p-5" aria-label="Contact">
            <h2 className="font-display text-lg font-bold tracking-tight">Contact</h2>
            <div className="mt-4 space-y-2.5">
              <WhatsAppButton listing={listing} full label="Chat on WhatsApp" className="w-full" />
              {listing.phone && (
                <a href={telLink(listing.phone)} className="btn-ghost w-full">
                  <Phone className="h-4 w-4" /> Call {formatLocal(listing.phone)}
                </a>
              )}
              {!listing.phone && (
                <p className="rounded-xl bg-ink-50 px-3 py-2 text-xs text-ink-500">
                  No phone number on file yet — the owner can add one when claiming.
                </p>
              )}
            </div>
            <p className="mt-3 text-2xs leading-relaxed text-ink-400">
              Mention Saka.ke when you reach out — it helps businesses see the directory working
              for them.
            </p>
          </section>

          <section className="card-surface p-5" aria-label="Opening hours">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
                <Clock className="h-4 w-4 text-shamba-600" /> Hours
              </h2>
              <span
                className={`chip ${open.open ? 'bg-shamba-50 text-shamba-700' : 'bg-udongo-50 text-udongo-600'}`}
              >
                {open.label}
              </span>
            </div>
            <ul className="mt-3 divide-y divide-ink-50 text-sm">
              {days.map((d, i) => (
                <li
                  key={d.day}
                  className={`flex items-center justify-between py-1.5 ${
                    i === todayIdx ? 'font-bold text-ink-900' : 'text-ink-500'
                  }`}
                >
                  <span>{d.day}{i === todayIdx && <span className="ml-1.5 text-2xs font-semibold text-shamba-600">TODAY</span>}</span>
                  <span className={d.closed ? 'text-ink-300' : ''}>{d.text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-dashed border-ink-200 bg-paper-50 p-5 text-center">
            <Tags className="mx-auto h-5 w-5 text-ink-400" />
            <p className="mt-2 text-sm font-semibold text-ink-700">Own {listing.name}?</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-500">
              Claim this listing for free to manage photos, hours and your WhatsApp button.
            </p>
            {listing.claimed ? (
              <Link to="/owner" className="btn-dark mt-3 w-full text-xs">
                <UserRound className="h-3.5 w-3.5" /> Managed — open dashboard
              </Link>
            ) : (
              <Link to={`/claim/${listing.slug}`} className="btn-dark mt-3 w-full text-xs">
                <Store className="h-3.5 w-3.5" /> Claim this listing
              </Link>
            )}
          </section>
        </aside>
      </div>

      {/* ── Similar ─────────────────────────────────────────────────────── */}
      {similar.length > 0 && (
        <section className="container-saka pb-4" aria-label="Similar listings">
          <h2 className="font-display text-xl font-extrabold tracking-tightest sm:text-2xl">
            More like this
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
