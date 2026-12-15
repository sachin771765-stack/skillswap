'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CalendarCheck, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState, LoadingState, PageHeader, StatusBadge } from '@/components/shared'
import { cancelBooking, getRefundAmount, rateSession } from '@/lib/skillswap/engine'
import { formatDateTime, formatRelative } from '@/lib/skillswap/format'
import { runAction, useAppState, useNow } from '@/lib/skillswap/store'
import type { Booking, BookingStatus } from '@/lib/skillswap/types'

const FILTERS: ('All' | BookingStatus)[] = ['All', 'Booked', 'Completed', 'Cancelled']

function StarPicker({ booking, learnerId }: { booking: Booking; learnerId: string }) {
  const [hover, setHover] = useState(0)

  if (typeof booking.rating === 'number') {
    return (
      <span className="inline-flex items-center gap-0.5" aria-label={`You rated ${booking.rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            aria-hidden
            className={cn('size-4', n <= booking.rating! ? 'fill-chart-5 text-chart-5' : 'text-muted-foreground/40')}
          />
        ))}
        <span className="ml-1.5 text-xs text-muted-foreground">Rated</span>
      </span>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Rate:</span>
      <div className="flex" role="group" aria-label="Rate this session" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n === 1 ? '' : 's'}`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => runAction((s, now) => rateSession(s, learnerId, booking.id, n, now))}
            className="rounded p-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Star
              aria-hidden
              className={cn('size-5 transition-colors', n <= hover ? 'fill-chart-5 text-chart-5' : 'text-muted-foreground/50')}
            />
          </button>
        ))}
      </div>
    </div>
  )
}

export function MySessions() {
  const state = useAppState()
  const now = useNow()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const [toCancel, setToCancel] = useState<Booking | null>(null)

  if (!state) return <LoadingState />

  const me = state.currentMemberId
  const mine = state.bookings
    .filter((b) => b.learnerId === me)
    .sort((a, b) => {
      const order = (x: Booking) => (x.status === 'Booked' ? 0 : 1)
      return order(a) - order(b) || (a.status === 'Booked' ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start))
    })
  const shown = filter === 'All' ? mine : mine.filter((b) => b.status === filter)
  const count = (f: (typeof FILTERS)[number]) => (f === 'All' ? mine.length : mine.filter((b) => b.status === f).length)

  const refundPreview = toCancel ? getRefundAmount(toCancel, now) : 0

  return (
    <div>
      <PageHeader
        title="My Sessions"
        description="Sessions you've booked as a learner. Cancel upcoming ones or rate completed ones."
        action={<Button nativeButton={false} render={<Link href="/marketplace">Book a session</Link>} />}
      />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter sessions by status">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              filter === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-secondary',
            )}
          >
            {f}
            <span className={cn('font-mono text-xs', filter === f ? 'opacity-80' : 'text-muted-foreground')}>{count(f)}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={filter === 'All' ? 'No sessions yet' : `No ${filter.toLowerCase()} sessions`}
          description="Find a skill you want to learn in the marketplace and book an open slot."
          action={<Button variant="outline" nativeButton={false} render={<Link href="/marketplace">Browse marketplace</Link>} />}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((b) => {
            const mentor = state.members.find((m) => m.id === b.mentorId)
            const upcoming = new Date(b.start).getTime() > now.getTime()
            return (
              <li
                key={b.id}
                className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs md:flex-row md:items-center"
              >
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} />
                    <span className="font-mono text-xs text-muted-foreground">{b.id}</span>
                  </div>
                  <Link href={`/marketplace/${b.offerId}`} className="text-lg font-semibold hover:text-primary">
                    {b.skillTitle}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    with <span className="font-medium text-foreground">{mentor?.name ?? 'Unknown'}</span>
                  </p>
                </div>
                <dl className="grid grid-cols-3 gap-4 text-sm md:w-96">
                  <div className="col-span-3 flex flex-col sm:col-span-1">
                    <dt className="text-xs text-muted-foreground">Date &amp; time</dt>
                    <dd className="font-medium">{formatDateTime(b.start)}</dd>
                    {b.status === 'Booked' && (
                      <dd className="text-xs text-muted-foreground">{upcoming ? formatRelative(b.start, now) : 'In progress / awaiting mentor'}</dd>
                    )}
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-xs text-muted-foreground">Duration</dt>
                    <dd className="font-medium">{b.duration} min</dd>
                  </div>
                  <div className="flex flex-col">
                    <dt className="text-xs text-muted-foreground">Credits</dt>
                    <dd className="font-mono font-semibold">
                      {b.cost}
                      {b.status === 'Cancelled' && (
                        <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                          (refunded {b.refundAmount ?? 0})
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
                <div className="flex shrink-0 md:w-44 md:justify-end">
                  {b.status === 'Booked' && (
                    <Button variant="outline" onClick={() => setToCancel(b)}>
                      Cancel session
                    </Button>
                  )}
                  {b.status === 'Completed' && <StarPicker booking={b} learnerId={me} />}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={!!toCancel} onOpenChange={(open) => !open && setToCancel(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this session?</DialogTitle>
            <DialogDescription>
              {toCancel?.skillTitle} on {toCancel ? formatDateTime(toCancel.start) : ''}.{' '}
              {toCancel && refundPreview === toCancel.cost
                ? `It's more than 2 hours away, so you'll get a full refund of ${refundPreview} credits.`
                : `It's less than 2 hours away, so you'll get a 50% refund: ${refundPreview} of ${toCancel?.cost} credits.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Keep session</Button>} />
            <Button
              variant="destructive"
              onClick={() => {
                if (toCancel) runAction((s, n) => cancelBooking(s, me, toCancel.id, n))
                setToCancel(null)
              }}
            >
              Cancel &amp; refund {refundPreview}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
