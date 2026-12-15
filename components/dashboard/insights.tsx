'use client'

import Link from 'next/link'
import { Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MemberAvatar, RatingDisplay } from '@/components/shared'
import { getAvailableSlots, getOfferRating } from '@/lib/skillswap/engine'
import { dayKey, formatTime } from '@/lib/skillswap/format'
import type { AppState, Booking } from '@/lib/skillswap/types'

export function WeekCalendar({ sessions, now }: { sessions: (Booking & { role: 'Learning' | 'Teaching' })[]; now: Date }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + i)
    return d
  })

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {days.map((d) => {
        const key = dayKey(d)
        const items = sessions.filter((s) => dayKey(s.start) === key)
        const isToday = key === dayKey(now)
        return (
          <div
            key={key}
            className={cn(
              'flex min-h-28 flex-col gap-1 rounded-xl border p-1.5',
              isToday ? 'border-primary/50 bg-secondary/60' : 'bg-background',
            )}
          >
            <div className="flex flex-col items-center pb-1">
              <span className="text-[11px] font-medium text-muted-foreground uppercase">
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className={cn('text-sm font-semibold', isToday && 'text-primary')}>{d.getDate()}</span>
            </div>
            {items.map((s) => (
              <Link
                key={s.id}
                href={s.role === 'Learning' ? '/sessions' : '/mentor'}
                title={`${s.skillTitle} · ${formatTime(s.start)}`}
                className={cn(
                  'truncate rounded-md px-1 py-0.5 text-[11px] font-medium',
                  s.role === 'Learning' ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground',
                )}
              >
                {formatTime(s.start).replace(/\s?(AM|PM)/, (m) => m.trim().toLowerCase()[0])} {s.skillTitle}
              </Link>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export function Recommendations({ state, now }: { state: AppState; now: Date }) {
  const me = state.currentMemberId
  const past = state.bookings.filter((b) => b.learnerId === me)
  const bookedOfferIds = new Set(past.map((b) => b.offerId))
  const categoryWeight = new Map<string, number>()
  for (const b of past) {
    const offer = state.offers.find((o) => o.id === b.offerId)
    if (offer) categoryWeight.set(offer.category, (categoryWeight.get(offer.category) ?? 0) + 1)
  }

  const picks = state.offers
    .filter((o) => o.mentorId !== me && !bookedOfferIds.has(o.id) && getAvailableSlots(state, o, now).length > 0)
    .map((o) => ({ offer: o, score: (categoryWeight.get(o.category) ?? 0) * 10 + getOfferRating(state, o).average }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  const basis = past.length ? 'Based on categories you’ve booked' : 'Top rated open sessions to get started'

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">{basis}</p>
      {picks.length === 0 ? (
        <p className="text-sm text-muted-foreground">No open sessions to recommend right now.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {picks.map(({ offer }) => {
            const rating = getOfferRating(state, offer)
            return (
              <li key={offer.id}>
                <Link
                  href={`/marketplace/${offer.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors hover:border-primary/40 hover:bg-secondary/50"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold">{offer.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {offer.category} · {offer.cost} cr
                    </span>
                  </span>
                  <RatingDisplay average={rating.average} count={rating.count} />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function Leaderboard({ state }: { state: AppState }) {
  const rows = state.members
    .map((m) => {
      const offers = state.offers.filter((o) => o.mentorId === m.id)
      let sum = 0
      let count = 0
      for (const o of offers) {
        const r = getOfferRating(state, o)
        sum += r.average * r.count
        count += r.count
      }
      const completed = state.bookings.filter((b) => b.mentorId === m.id && b.status === 'Completed').length
      return { member: m, average: count ? sum / count : 0, count, completed }
    })
    .filter((r) => r.count > 0)
    .sort((a, b) => b.average - a.average || b.count - a.count)
    .slice(0, 5)

  return (
    <ol className="flex flex-col gap-1">
      {rows.map((r, i) => (
        <li
          key={r.member.id}
          className={cn(
            'flex items-center gap-3 rounded-xl px-2 py-2',
            r.member.id === state.currentMemberId && 'bg-secondary/60',
          )}
        >
          <span className="flex w-5 justify-center font-mono text-sm font-semibold text-muted-foreground">
            {i === 0 ? <Trophy className="size-4 text-chart-5" aria-label="First place" /> : i + 1}
          </span>
          <MemberAvatar initials={r.member.initials} className="size-8" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">{r.member.name}</span>
            <span className="text-xs text-muted-foreground">{r.completed} sessions completed</span>
          </span>
          <RatingDisplay average={r.average} count={r.count} />
        </li>
      ))}
    </ol>
  )
}
