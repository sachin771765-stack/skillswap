'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertCircle, ArrowLeft, CalendarX, CheckCircle2, Clock, Coins } from 'lucide-react'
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
import { EmptyState, LoadingState, MemberAvatar, RatingDisplay } from '@/components/shared'
import { getBalance, getOfferRating, isSlotOccupied, validateBooking, bookSession } from '@/lib/skillswap/engine'
import { dayKey, formatDateTime, formatDay, formatTime } from '@/lib/skillswap/format'
import { runAction, useAppState, useNow } from '@/lib/skillswap/store'
import type { Booking } from '@/lib/skillswap/types'

export function OfferDetail({ offerId }: { offerId: string }) {
  const state = useAppState()
  const now = useNow()
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmed, setConfirmed] = useState<Booking | null>(null)

  if (!state) return <LoadingState rows={2} />

  const offer = state.offers.find((o) => o.id === offerId)
  if (!offer) {
    return (
      <EmptyState
        icon={CalendarX}
        title="Offer not found"
        description="This offer may have been removed or the demo data was reset."
        action={<Button nativeButton={false} render={<Link href="/marketplace">Back to marketplace</Link>} />}
      />
    )
  }

  const mentor = state.members.find((m) => m.id === offer.mentorId)
  const rating = getOfferRating(state, offer)
  const me = state.currentMemberId
  const balance = getBalance(state, me)
  const isOwn = offer.mentorId === me

  const slotsByDay = new Map<string, typeof offer.slots>()
  for (const slot of [...offer.slots].sort((a, b) => a.start.localeCompare(b.start))) {
    const key = dayKey(slot.start)
    slotsByDay.set(key, [...(slotsByDay.get(key) ?? []), slot])
  }

  const selectedSlot = offer.slots.find((s) => s.id === selectedSlotId)
  const validationError = selectedSlot ? validateBooking(state, me, offer.id, selectedSlot.id, now) : null

  const confirm = () => {
    if (!selectedSlot) return
    const result = runAction((s, n) => bookSession(s, me, offer.id, selectedSlot.id, n))
    setConfirmOpen(false)
    if (result.ok) {
      setConfirmed(result.state.bookings.find((b) => b.id === result.bookingId) ?? null)
      setSelectedSlotId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/marketplace"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to marketplace
      </Link>

      {confirmed && (
        <div role="status" className="flex flex-col gap-3 rounded-2xl border border-success/30 bg-success/10 p-5 sm:flex-row sm:items-center">
          <CheckCircle2 className="size-6 shrink-0 text-success" aria-hidden />
          <div className="flex flex-1 flex-col gap-0.5">
            <p className="font-semibold">Booking confirmed — {confirmed.id}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {confirmed.skillTitle} on {formatDateTime(confirmed.start)}. {confirmed.cost} credits were deducted;
              your new balance is {balance}.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" nativeButton={false} render={<Link href="/wallet">View wallet</Link>} />
            <Button nativeButton={false} render={<Link href="/sessions">My sessions</Link>} />
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                {offer.category}
              </span>
              <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {offer.level}
              </span>
              <span className="font-mono text-xs text-muted-foreground self-center">{offer.id}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{offer.title}</h1>
            <p className="text-pretty text-muted-foreground leading-relaxed">
              {offer.description || 'No description provided.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y py-4 text-sm">
            <span className="flex items-center gap-2.5">
              <MemberAvatar initials={mentor?.initials ?? '?'} />
              <span className="flex flex-col">
                <span className="font-semibold">{mentor?.name ?? 'Unknown'}</span>
                <span className="text-xs text-muted-foreground">{mentor?.headline}</span>
              </span>
            </span>
            <RatingDisplay average={rating.average} count={rating.count} />
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4" aria-hidden />
              {offer.duration} minutes
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Coins className="size-4" aria-hidden />
              {offer.cost} credits
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-semibold">Choose a time slot</h2>
            {offer.slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No slots have been published for this offer.</p>
            ) : (
              <div className="flex flex-col gap-4" role="radiogroup" aria-label="Available time slots">
                {[...slotsByDay.entries()].map(([key, slots]) => (
                  <div key={key} className="flex flex-col gap-2">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {formatDay(slots[0].start)}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {slots.map((slot) => {
                        const past = new Date(slot.start).getTime() <= now.getTime()
                        const taken = isSlotOccupied(state, slot.id)
                        const disabled = past || taken || isOwn
                        const selected = slot.id === selectedSlotId
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={disabled}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={cn(
                              'flex min-w-24 flex-col items-center rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                              selected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'bg-card hover:border-primary/50 hover:bg-secondary',
                              disabled && 'cursor-not-allowed opacity-50 hover:border-border hover:bg-card',
                            )}
                          >
                            {formatTime(slot.start)}
                            <span className={cn('text-xs', selected ? 'opacity-90' : 'text-muted-foreground')}>
                              {taken ? 'Booked' : past ? 'Past' : 'Open'}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="flex h-fit flex-col gap-4 rounded-2xl border bg-card p-6 shadow-xs lg:sticky lg:top-24">
          <h2 className="font-semibold">Booking summary</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Time</dt>
              <dd className="text-right font-medium">{selectedSlot ? formatDateTime(selectedSlot.start) : '—'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Session cost</dt>
              <dd className="font-mono font-semibold">{offer.cost}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Your balance</dt>
              <dd className="font-mono font-semibold">{balance}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-2">
              <dt className="text-muted-foreground">After booking</dt>
              <dd className={cn('font-mono font-semibold', balance - offer.cost < 0 && 'text-destructive')}>
                {balance - offer.cost}
              </dd>
            </div>
          </dl>

          {isOwn ? (
            <p className="flex gap-2 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              This is your own offer. You can&apos;t book it — manage it from the Mentor Desk.
            </p>
          ) : (
            validationError && (
              <p role="alert" className="flex gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {validationError}
              </p>
            )
          )}

          <Button
            size="lg"
            disabled={!selectedSlot || isOwn}
            onClick={() => {
              if (validationError) {
                runAction((s, n) => bookSession(s, me, offer.id, selectedSlot!.id, n))
                return
              }
              setConfirmOpen(true)
            }}
          >
            {isOwn ? 'Your offer' : selectedSlot ? 'Book this slot' : 'Select a slot'}
          </Button>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Free cancellation up to 2 hours before. Later cancellations refund 50%, rounded down.
          </p>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm booking</DialogTitle>
            <DialogDescription>
              {offer.title} with {mentor?.name} on {selectedSlot ? formatDateTime(selectedSlot.start) : ''} (
              {offer.duration} min). {offer.cost} credits will be deducted now.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Go back</Button>} />
            <Button onClick={confirm}>Confirm &amp; pay {offer.cost} credits</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
