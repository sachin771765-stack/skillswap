import { STARTING_CREDITS } from './config'
import type { AppState, Booking, Category, Duration, Level, Member, Offer, Transaction } from './types'

const MEMBERS: Member[] = [
  { id: 'm1', name: 'Alex Johnson', initials: 'AJ', headline: 'CS, 3rd year' },
  { id: 'm2', name: 'Sarah Williams', initials: 'SW', headline: 'Data Science, 4th year' },
  { id: 'm3', name: 'Rahul Sharma', initials: 'RS', headline: 'Mathematics, 2nd year' },
  { id: 'm4', name: 'Priya Verma', initials: 'PV', headline: 'Design, 3rd year' },
  { id: 'm5', name: 'David Smith', initials: 'DS', headline: 'Business, 2nd year' },
]

interface OfferSeed {
  title: string
  mentorId: string
  category: Category
  level: Level
  duration: Duration
  cost: number
  description: string
  rating: [sum: number, count: number]
  slots: string[]
}

const HALF_HOUR = 30 * 60 * 1000

export function createSeedState(now: Date): AppState {
  const nextHalfHour = Math.ceil(now.getTime() / HALF_HOUR) * HALF_HOUR
  const fromNow = (minutes: number) => new Date(nextHalfHour + minutes * 60 * 1000).toISOString()
  const at = (dayOffset: number, hour: number, minute = 0) => {
    const d = new Date(now)
    d.setDate(d.getDate() + dayOffset)
    d.setHours(hour, minute, 0, 0)
    return d.toISOString()
  }

  const pastPythonSlot = fromNow(-60)
  const pastCalculusSlot = at(-1, 16)

  const seeds: OfferSeed[] = [
    {
      title: 'Java Fundamentals',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      description: 'Classes, objects, loops and collections with hands-on mini exercises.',
      rating: [56, 12],
      slots: [at(1, 18), at(3, 18), at(5, 18)],
    },
    {
      title: 'Python for Data Analysis',
      mentorId: 'm2',
      category: 'Data Science',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      description: 'Pandas, NumPy and quick visualisations using a real campus dataset.',
      rating: [77, 16],
      slots: [pastPythonSlot, fromNow(60), fromNow(300), at(1, 10), at(4, 10)],
    },
    {
      title: 'UI Design with Figma',
      mentorId: 'm4',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      cost: 2,
      description: 'Frames, auto layout and components. Bring an idea, leave with a prototype.',
      rating: [41, 9],
      slots: [fromNow(300), at(1, 10, 30), at(2, 15), at(6, 11)],
    },
    {
      title: 'Calculus Problem Solving',
      mentorId: 'm3',
      category: 'Mathematics',
      level: 'Intermediate',
      duration: 60,
      cost: 4,
      description: 'Limits, derivatives and integrals worked through exam-style questions.',
      rating: [35, 8],
      slots: [pastCalculusSlot, at(2, 9), at(4, 9), at(6, 9)],
    },
    {
      title: 'Public Speaking Basics',
      mentorId: 'm5',
      category: 'Communication',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      description: 'Structure a 3-minute talk and get live feedback on delivery.',
      rating: [26, 6],
      slots: [fromNow(90), at(1, 13), at(3, 13), at(5, 13)],
    },
    {
      title: 'React & Next.js',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      description: 'Server components, routing and data fetching patterns for real projects.',
      rating: [48, 10],
      slots: [at(2, 19), at(4, 19), at(7, 19)],
    },
    {
      title: 'Guitar Chords 101',
      mentorId: 'm5',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      description: 'Open chords, strumming patterns and your first full song.',
      rating: [22, 5],
      slots: [at(1, 17), at(2, 17), at(5, 17)],
    },
    {
      title: 'Spanish Conversation',
      mentorId: 'm4',
      category: 'Languages',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      description: 'Relaxed conversation practice on everyday campus topics.',
      rating: [30, 7],
      slots: [at(1, 12), at(3, 12), at(6, 12)],
    },
    {
      title: 'Intro to Machine Learning',
      mentorId: 'm3',
      category: 'Data Science',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      description: 'Regression, classification and model evaluation with scikit-learn.',
      rating: [43, 9],
      slots: [at(2, 14), at(5, 14), at(7, 14)],
    },
    {
      title: 'Resume & LinkedIn Review',
      mentorId: 'm2',
      category: 'Career',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      description: 'Line-by-line resume feedback and a stronger LinkedIn headline.',
      rating: [57, 12],
      slots: [fromNow(120), at(2, 11), at(3, 16), at(6, 16)],
    },
    {
      title: 'DSA Interview Prep',
      mentorId: 'm3',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      description: 'Arrays, trees and graphs through timed mock interview problems.',
      rating: [62, 13],
      slots: [at(1, 20), at(3, 20), at(6, 20)],
    },
    {
      title: 'Excel & Spreadsheets',
      mentorId: 'm5',
      category: 'Career',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      description: 'Lookups, pivot tables and charts for coursework and internships.',
      rating: [33, 8],
      slots: [at(2, 12, 30), at(4, 12, 30), at(7, 12, 30)],
    },
    {
      title: 'Video Editing Basics',
      mentorId: 'm2',
      category: 'Design',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      description: 'Cuts, transitions, colour and audio cleanup in DaVinci Resolve.',
      rating: [25, 6],
      slots: [at(3, 15), at(5, 15), at(7, 10)],
    },
  ]

  const createdAt = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString()

  const offers: Offer[] = seeds.map((seed, index) => {
    const id = `OF-${String(index + 1).padStart(3, '0')}`
    return {
      id,
      title: seed.title,
      mentorId: seed.mentorId,
      category: seed.category,
      level: seed.level,
      duration: seed.duration,
      cost: seed.cost,
      description: seed.description,
      seedRatingSum: seed.rating[0],
      seedRatingCount: seed.rating[1],
      createdAt,
      slots: seed.slots
        .map((start, slotIndex) => ({ id: `${id}-S${slotIndex + 1}`, start }))
        .sort((a, b) => a.start.localeCompare(b.start)),
    }
  })

  const python = offers[1]
  const calculus = offers[3]
  const pythonSlot = python.slots.find((s) => s.start === pastPythonSlot)!
  const calculusSlot = calculus.slots.find((s) => s.start === pastCalculusSlot)!
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString()

  const bookings: Booking[] = [
    {
      id: 'BK-SEED01',
      offerId: python.id,
      slotId: pythonSlot.id,
      learnerId: 'm5',
      mentorId: python.mentorId,
      skillTitle: python.title,
      start: pythonSlot.start,
      duration: python.duration,
      cost: python.cost,
      status: 'Booked',
      createdAt: hoursAgo(26),
    },
    {
      id: 'BK-SEED02',
      offerId: calculus.id,
      slotId: calculusSlot.id,
      learnerId: 'm4',
      mentorId: calculus.mentorId,
      skillTitle: calculus.title,
      start: calculusSlot.start,
      duration: calculus.duration,
      cost: calculus.cost,
      status: 'Completed',
      createdAt: hoursAgo(50),
      completedAt: new Date(new Date(calculusSlot.start).getTime() + 60 * 60 * 1000).toISOString(),
    },
  ]

  const transactions: Transaction[] = [
    {
      id: 'TX-SEED01',
      memberId: 'm4',
      type: 'Booking',
      amount: -calculus.cost,
      bookingId: 'BK-SEED02',
      skillTitle: calculus.title,
      note: 'Booked session',
      createdAt: bookings[1].createdAt,
      balanceAfter: STARTING_CREDITS - calculus.cost,
    },
    {
      id: 'TX-SEED02',
      memberId: 'm5',
      type: 'Booking',
      amount: -python.cost,
      bookingId: 'BK-SEED01',
      skillTitle: python.title,
      note: 'Booked session',
      createdAt: bookings[0].createdAt,
      balanceAfter: STARTING_CREDITS - python.cost,
    },
    {
      id: 'TX-SEED03',
      memberId: 'm3',
      type: 'Earning',
      amount: calculus.cost,
      bookingId: 'BK-SEED02',
      skillTitle: calculus.title,
      note: 'Session completed',
      createdAt: bookings[1].completedAt!,
      balanceAfter: STARTING_CREDITS + calculus.cost,
    },
  ]

  return {
    version: 1,
    currentMemberId: 'm1',
    members: MEMBERS,
    offers,
    bookings,
    transactions,
    seededAt: now.toISOString(),
  }
}
