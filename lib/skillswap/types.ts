export const CATEGORIES = [
  'Programming',
  'Data Science',
  'Design',
  'Mathematics',
  'Languages',
  'Music',
  'Communication',
  'Career',
] as const

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
export const DURATIONS = [30, 60] as const

export type Category = (typeof CATEGORIES)[number]
export type Level = (typeof LEVELS)[number]
export type Duration = (typeof DURATIONS)[number]
export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled'
export type TransactionType = 'Booking' | 'Refund' | 'Earning'

export interface Member {
  id: string
  name: string
  initials: string
  headline: string
}

export interface Slot {
  id: string
  start: string
}

export interface Offer {
  id: string
  title: string
  mentorId: string
  category: Category
  level: Level
  duration: Duration
  cost: number
  description: string
  slots: Slot[]
  seedRatingSum: number
  seedRatingCount: number
  createdAt: string
}

export interface Booking {
  id: string
  offerId: string
  slotId: string
  learnerId: string
  mentorId: string
  skillTitle: string
  start: string
  duration: Duration
  cost: number
  status: BookingStatus
  createdAt: string
  cancelledAt?: string
  refundAmount?: number
  completedAt?: string
  rating?: number
  ratedAt?: string
}

export interface Transaction {
  id: string
  memberId: string
  type: TransactionType
  amount: number
  bookingId: string
  skillTitle: string
  note: string
  createdAt: string
  balanceAfter: number
}

export interface AppState {
  version: 1
  currentMemberId: string
  members: Member[]
  offers: Offer[]
  bookings: Booking[]
  transactions: Transaction[]
  seededAt: string
}

export type ActionResult =
  | { ok: true; state: AppState; message: string; bookingId?: string }
  | { ok: false; error: string }

export interface NewOfferInput {
  title: string
  category: string
  level: string
  duration: number
  cost: number
  description: string
  slotStarts: string[]
}
