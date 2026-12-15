'use client'

import Link from 'next/link'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MemberAvatar, RatingDisplay } from '@/components/shared'
import type { Member, Offer } from '@/lib/skillswap/types'

export interface OfferCardData {
  offer: Offer
  mentor: Member | undefined
  rating: { average: number; count: number }
  availableSlots: number
  isOwn: boolean
}

export function OfferCard({ offer, mentor, rating, availableSlots, isOwn }: OfferCardData) {
  const fullyBooked = availableSlots === 0

  return (
    <Link
      href={`/marketplace/${offer.id}`}
      className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {offer.category}
          </span>
          <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {offer.level}
          </span>
        </div>
        <span className="flex shrink-0 items-baseline gap-1 rounded-xl bg-primary px-2.5 py-1 text-primary-foreground">
          <span className="font-mono text-base font-bold">{offer.cost}</span>
          <span className="text-xs">cr</span>
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold leading-snug text-balance group-hover:text-primary">{offer.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">{offer.description}</p>
      </div>

      <div className="flex items-center gap-2.5">
        <MemberAvatar initials={mentor?.initials ?? '?'} className="size-7" />
        <span className="text-sm font-medium">{mentor?.name ?? 'Unknown mentor'}</span>
        {isOwn && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">You</span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t pt-4 text-sm">
        <RatingDisplay average={rating.average} count={rating.count} />
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <Clock className="size-4" aria-hidden />
          {offer.duration} min
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-semibold',
            fullyBooked ? 'bg-destructive/10 text-destructive' : 'bg-success/15 text-success',
          )}
        >
          {fullyBooked ? 'Fully Booked' : `${availableSlots} slot${availableSlots === 1 ? '' : 's'}`}
        </span>
      </div>
    </Link>
  )
}
