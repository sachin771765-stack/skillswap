import {
  FULL_REFUND_WINDOW_MS,
  MAX_ACTIVE_BOOKINGS,
  MAX_COST,
  MAX_SLOTS_PER_OFFER,
  MIN_COST,
  STARTING_CREDITS,
} from './config'
import {
  CATEGORIES,
  DURATIONS,
  LEVELS,
  type ActionResult,
  type AppState,
  type Booking,
  type Category,
  type Duration,
  type Level,
  type NewOfferInput,
  type Offer,
  type Transaction,
  type TransactionType,
} from './types'

const MINUTE = 60 * 1000

function randomSuffix() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
  }
  return Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0')
}

function uniqueId(prefix: string, taken: Set<string>) {
  let id = `${prefix}-${randomSuffix()}`
  while (taken.has(id)) id = `${prefix}-${randomSuffix()}`
  return id
}

export function getBalance(state: AppState, memberId: string) {
  return state.transactions
    .filter((t) => t.memberId === memberId)
    .reduce((sum, t) => sum + t.amount, STARTING_CREDITS)
}

export function getWalletStats(state: AppState, memberId: string) {
  const own = state.transactions.filter((t) => t.memberId === memberId)
  const sumOf = (type: TransactionType) =>
    own.filter((t) => t.type === type).reduce((s, t) => s + Math.abs(t.amount), 0)
  return {
    balance: getBalance(state, memberId),
    earned: sumOf('Earning'),
    spent: sumOf('Booking'),
    refunded: sumOf('Refund'),
  }
}

export function getMember(state: AppState, memberId: string) {
  return state.members.find((m) => m.id === memberId)
}

export function isSlotOccupied(state: AppState, slotId: string) {
  return state.bookings.some((b) => b.slotId === slotId && b.status !== 'Cancelled')
}

export function getAvailableSlots(state: AppState, offer: Offer, now: Date) {
  return offer.slots.filter(
    (s) => new Date(s.start).getTime() > now.getTime() && !isSlotOccupied(state, s.id),
  )
}

export function getOfferRating(state: AppState, offer: Offer) {
  const rated = state.bookings.filter((b) => b.offerId === offer.id && typeof b.rating === 'number')
  const count = offer.seedRatingCount + rated.length
  const sum = offer.seedRatingSum + rated.reduce((s, b) => s + (b.rating ?? 0), 0)
  return { average: count === 0 ? 0 : sum / count, count }
}

export function getActiveBookingCount(state: AppState, learnerId: string) {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked').length
}

function rangesOverlap(aStart: number, aMinutes: number, bStart: number, bMinutes: number) {
  return aStart < bStart + bMinutes * MINUTE && bStart < aStart + aMinutes * MINUTE
}

function findOverlap(state: AppState, memberId: string, start: number, minutes: number) {
  return state.bookings.find(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === memberId || b.mentorId === memberId) &&
      rangesOverlap(start, minutes, new Date(b.start).getTime(), b.duration),
  )
}

function makeTransaction(
  state: AppState,
  memberId: string,
  type: TransactionType,
  amount: number,
  booking: Booking,
  note: string,
  now: Date,
): Transaction {
  return {
    id: uniqueId('TX', new Set(state.transactions.map((t) => t.id))),
    memberId,
    type,
    amount,
    bookingId: booking.id,
    skillTitle: booking.skillTitle,
    note,
    createdAt: now.toISOString(),
    balanceAfter: getBalance(state, memberId) + amount,
  }
}

export function validateBooking(
  state: AppState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: Date,
): string | null {
  const offer = state.offers.find((o) => o.id === offerId)
  if (!offer) return 'This offer no longer exists.'
  const slot = offer.slots.find((s) => s.id === slotId)
  if (!slot) return 'Please select a valid time slot.'
  if (offer.mentorId === learnerId) return 'You cannot book your own offer.'
  if (!Number.isInteger(offer.cost) || offer.cost < MIN_COST || offer.cost > MAX_COST) {
    return `Session cost must be between ${MIN_COST} and ${MAX_COST} credits.`
  }
  const start = new Date(slot.start).getTime()
  if (start <= now.getTime()) return 'This time slot is in the past.'
  if (isSlotOccupied(state, slot.id)) return 'This time slot is already booked by another learner.'
  const balance = getBalance(state, learnerId)
  if (balance < offer.cost) {
    return `Insufficient credits: this session costs ${offer.cost} and you have ${balance}.`
  }
  if (getActiveBookingCount(state, learnerId) >= MAX_ACTIVE_BOOKINGS) {
    return `You already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one first.`
  }
  const clash = findOverlap(state, learnerId, start, offer.duration)
  if (clash) return `This overlaps with your session "${clash.skillTitle}" (${clash.id}).`
  return null
}

export function bookSession(
  state: AppState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: Date,
): ActionResult {
  const error = validateBooking(state, learnerId, offerId, slotId, now)
  if (error) return { ok: false, error }
  const offer = state.offers.find((o) => o.id === offerId)!
  const slot = offer.slots.find((s) => s.id === slotId)!

  const booking: Booking = {
    id: uniqueId('BK', new Set(state.bookings.map((b) => b.id))),
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    start: slot.start,
    duration: offer.duration,
    cost: offer.cost,
    status: 'Booked',
    createdAt: now.toISOString(),
  }
  const tx = makeTransaction(state, learnerId, 'Booking', -offer.cost, booking, 'Booked session', now)

  return {
    ok: true,
    bookingId: booking.id,
    message: `Booked ${offer.title}. ${offer.cost} credits deducted.`,
    state: {
      ...state,
      bookings: [...state.bookings, booking],
      transactions: [...state.transactions, tx],
    },
  }
}

export function getRefundAmount(booking: Booking, now: Date) {
  const msBefore = new Date(booking.start).getTime() - now.getTime()
  return msBefore >= FULL_REFUND_WINDOW_MS ? booking.cost : Math.floor(booking.cost / 2)
}

export function cancelBooking(
  state: AppState,
  actorId: string,
  bookingId: string,
  now: Date,
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) return { ok: false, error: 'Booking not found.' }
  if (booking.learnerId !== actorId) return { ok: false, error: 'Only the learner can cancel this booking.' }
  if (booking.status === 'Completed') return { ok: false, error: 'Completed sessions cannot be cancelled.' }
  if (booking.status === 'Cancelled') return { ok: false, error: 'This session is already cancelled.' }

  const refund = getRefundAmount(booking, now)
  const updated: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now.toISOString(),
    refundAmount: refund,
  }
  const note = refund === booking.cost ? 'Cancelled — full refund' : 'Cancelled late — 50% refund'
  const tx = makeTransaction(state, actorId, 'Refund', refund, updated, note, now)

  return {
    ok: true,
    message: `Session cancelled. ${refund} of ${booking.cost} credits refunded.`,
    state: {
      ...state,
      bookings: state.bookings.map((b) => (b.id === bookingId ? updated : b)),
      transactions: [...state.transactions, tx],
    },
  }
}

export function completeSession(
  state: AppState,
  actorId: string,
  bookingId: string,
  now: Date,
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) return { ok: false, error: 'Booking not found.' }
  if (booking.mentorId !== actorId) return { ok: false, error: 'Only the mentor can complete this session.' }
  if (booking.status === 'Cancelled') return { ok: false, error: 'A cancelled session cannot be completed.' }
  if (booking.status === 'Completed') return { ok: false, error: 'This session is already completed.' }
  if (now.getTime() < new Date(booking.start).getTime()) {
    return { ok: false, error: 'You can only complete a session at or after its start time.' }
  }

  const updated: Booking = { ...booking, status: 'Completed', completedAt: now.toISOString() }
  const tx = makeTransaction(state, actorId, 'Earning', booking.cost, updated, 'Session completed', now)

  return {
    ok: true,
    message: `Session completed. You earned ${booking.cost} credits.`,
    state: {
      ...state,
      bookings: state.bookings.map((b) => (b.id === bookingId ? updated : b)),
      transactions: [...state.transactions, tx],
    },
  }
}

export function rateSession(
  state: AppState,
  actorId: string,
  bookingId: string,
  stars: number,
  now: Date,
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId)
  if (!booking) return { ok: false, error: 'Booking not found.' }
  if (booking.learnerId !== actorId) return { ok: false, error: 'Only the learner can rate this session.' }
  if (booking.status !== 'Completed') return { ok: false, error: 'Only completed sessions can be rated.' }
  if (typeof booking.rating === 'number') return { ok: false, error: 'You have already rated this session.' }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' }
  }

  const updated: Booking = { ...booking, rating: stars, ratedAt: now.toISOString() }
  return {
    ok: true,
    message: `Thanks! You rated ${booking.skillTitle} ${stars} star${stars === 1 ? '' : 's'}.`,
    state: { ...state, bookings: state.bookings.map((b) => (b.id === bookingId ? updated : b)) },
  }
}

export type OfferFieldErrors = Partial<Record<keyof NewOfferInput, string>>

export function validateOfferInput(
  state: AppState,
  mentorId: string,
  input: NewOfferInput,
  now: Date,
): OfferFieldErrors {
  const errors: OfferFieldErrors = {}
  const title = input.title.trim()
  if (!title) errors.title = 'Skill title is required.'
  else if (title.length < 3 || title.length > 60) errors.title = 'Title must be 3–60 characters.'
  else if (
    state.offers.some((o) => o.mentorId === mentorId && o.title.toLowerCase() === title.toLowerCase())
  ) {
    errors.title = 'You already have an offer with this title.'
  }

  if (!CATEGORIES.includes(input.category as Category)) errors.category = 'Choose a category.'
  if (!LEVELS.includes(input.level as Level)) errors.level = 'Choose a level.'
  if (!DURATIONS.includes(input.duration as Duration)) errors.duration = 'Duration must be 30 or 60 minutes.'
  if (!Number.isInteger(input.cost) || input.cost < MIN_COST || input.cost > MAX_COST) {
    errors.cost = `Credit cost must be a whole number from ${MIN_COST} to ${MAX_COST}.`
  }
  if (input.description.length > 280) errors.description = 'Description must be 280 characters or fewer.'

  if (input.slotStarts.length === 0) {
    errors.slotStarts = 'Add at least one available time slot.'
  } else if (input.slotStarts.length > MAX_SLOTS_PER_OFFER) {
    errors.slotStarts = `You can add up to ${MAX_SLOTS_PER_OFFER} slots.`
  } else {
    const times = input.slotStarts.map((s) => new Date(s).getTime())
    const duration = DURATIONS.includes(input.duration as Duration) ? input.duration : 60
    if (times.some((t) => Number.isNaN(t))) errors.slotStarts = 'One of the slots has an invalid date.'
    else if (times.some((t) => t <= now.getTime())) errors.slotStarts = 'All slots must be in the future.'
    else if (
      times.some((t, i) => times.some((u, j) => i !== j && rangesOverlap(t, duration, u, duration)))
    ) {
      errors.slotStarts = 'Slots overlap each other. Space them at least one session apart.'
    }
  }
  return errors
}

export function createOffer(
  state: AppState,
  mentorId: string,
  input: NewOfferInput,
  now: Date,
): ActionResult {
  const errors = validateOfferInput(state, mentorId, input, now)
  const firstError = Object.values(errors)[0]
  if (firstError) return { ok: false, error: firstError }

  const id = uniqueId('OF', new Set(state.offers.map((o) => o.id)))
  const offer: Offer = {
    id,
    title: input.title.trim(),
    mentorId,
    category: input.category as Category,
    level: input.level as Level,
    duration: input.duration as Duration,
    cost: input.cost,
    description: input.description.trim(),
    seedRatingSum: 0,
    seedRatingCount: 0,
    createdAt: now.toISOString(),
    slots: [...input.slotStarts]
      .map((s) => new Date(s).toISOString())
      .sort()
      .map((start, i) => ({ id: `${id}-S${i + 1}`, start })),
  }
  return {
    ok: true,
    message: `"${offer.title}" is now live in the marketplace.`,
    state: { ...state, offers: [offer, ...state.offers] },
  }
}
