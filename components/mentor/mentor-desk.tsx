'use client'

import Link from 'next/link'
import { Inbox, Presentation } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, LoadingState, PageHeader, RatingDisplay, StatusBadge } from '@/components/shared'
import { CreateOfferForm } from '@/components/mentor/create-offer-form'
import { completeSession, getAvailableSlots, getOfferRating } from '@/lib/skillswap/engine'
import { formatDateTime, formatRelative } from '@/lib/skillswap/format'
import { runAction, useAppState, useNow } from '@/lib/skillswap/store'

export function MentorDesk() {
  const state = useAppState()
  const now = useNow()
  if (!state) return <LoadingState />

  const me = state.currentMemberId
  const myOffers = state.offers.filter((o) => o.mentorId === me)
  const received = state.bookings
    .filter((b) => b.mentorId === me)
    .sort((a, b) => a.start.localeCompare(b.start))
  const pending = received.filter((b) => b.status === 'Booked').length

  return (
    <div>
      <PageHeader
        title="Mentor Desk"
        description="Publish what you can teach and complete sessions to earn credits."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="received-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 id="received-heading" className="text-lg font-semibold">
                Bookings received
              </h2>
              <span className="text-sm text-muted-foreground">{pending} awaiting completion</span>
            </div>
            {received.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No bookings yet"
                description="When learners book your offers, their sessions will appear here sorted by start time."
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {received.map((b) => {
                  const learner = state.members.find((m) => m.id === b.learnerId)
                  const started = now.getTime() >= new Date(b.start).getTime()
                  return (
                    <li key={b.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
                      <div className="flex flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={b.status} />
                          <span className="font-mono text-xs text-muted-foreground">{b.id}</span>
                        </div>
                        <p className="font-semibold">{b.skillTitle}</p>
                        <p className="text-sm text-muted-foreground">
                          {learner?.name ?? 'Unknown'} · {formatDateTime(b.start)} · {b.duration} min ·{' '}
                          <span className="font-mono font-semibold text-foreground">{b.cost} cr</span>
                        </p>
                      </div>
                      {b.status === 'Booked' && (
                        <div className="flex flex-col items-start gap-1 sm:items-end">
                          <Button
                            disabled={!started}
                            onClick={() => runAction((s, n) => completeSession(s, me, b.id, n))}
                          >
                            Mark completed
                          </Button>
                          {!started && (
                            <span className="text-xs text-muted-foreground">Available {formatRelative(b.start, now)}</span>
                          )}
                        </div>
                      )}
                      {b.status === 'Completed' && (
                        <span className="font-mono text-sm font-semibold text-success">+{b.cost} earned</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="offers-heading" className="flex flex-col gap-3">
            <h2 id="offers-heading" className="text-lg font-semibold">
              My offers ({myOffers.length})
            </h2>
            {myOffers.length === 0 ? (
              <EmptyState
                icon={Presentation}
                title="You aren't teaching anything yet"
                description="Use the form to publish your first skill offer."
              />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {myOffers.map((o) => {
                  const rating = getOfferRating(state, o)
                  const open = getAvailableSlots(state, o, now).length
                  return (
                    <li key={o.id}>
                      <Link
                        href={`/marketplace/${o.id}`}
                        className="flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 shadow-xs transition-colors hover:border-primary/40"
                      >
                        <p className="font-semibold">{o.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {o.category} · {o.level} · {o.duration} min · {o.cost} cr
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
                          <RatingDisplay average={rating.average} count={rating.count} />
                          <span className={open ? 'text-success' : 'text-destructive'}>
                            {open ? `${open} open` : 'Fully Booked'}
                          </span>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <CreateOfferForm />
        </div>
      </div>
    </div>
  )
}
