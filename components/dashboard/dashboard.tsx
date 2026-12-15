'use client'

import Link from 'next/link'
import { ArrowRight, BookOpen, CalendarCheck, GraduationCap, Plus, Store, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CreditDelta, LoadingState, StatusBadge, TxTypeBadge } from '@/components/shared'
import { Leaderboard, Recommendations, WeekCalendar } from '@/components/dashboard/insights'
import { COLLEGE_ROLL_NUMBER, STARTING_CREDITS } from '@/lib/skillswap/config'
import { getWalletStats } from '@/lib/skillswap/engine'
import { formatDateTime, formatRelative } from '@/lib/skillswap/format'
import { useAppState, useNow } from '@/lib/skillswap/store'

function Panel({
  title,
  href,
  linkLabel,
  children,
  className,
}: {
  title: string
  href?: string
  linkLabel?: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={`flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs ${className ?? ''}`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            {linkLabel ?? 'View all'}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

const HOW_IT_WORKS = [
  { icon: GraduationCap, title: 'Teach what you know', text: 'Publish a 30 or 60 minute session and earn credits when it’s completed.' },
  { icon: BookOpen, title: 'Learn what you don’t', text: 'Spend 1–5 credits to book a peer mentor. No money changes hands.' },
  { icon: Wallet, title: 'Every minute is ledgered', text: `Everyone starts with ${STARTING_CREDITS} credits. Each booking, refund and earning is recorded.` },
]

export function Dashboard() {
  const state = useAppState()
  const now = useNow()
  if (!state) return <LoadingState />

  const me = state.currentMemberId
  const member = state.members.find((m) => m.id === me)
  const stats = getWalletStats(state, me)
  const nowMs = now.getTime()

  const upcoming = state.bookings
    .filter((b) => b.status === 'Booked' && (b.learnerId === me || b.mentorId === me) && new Date(b.start).getTime() + b.duration * 60_000 > nowMs)
    .map((b) => ({ ...b, role: (b.learnerId === me ? 'Learning' : 'Teaching') as 'Learning' | 'Teaching' }))
    .sort((a, b) => a.start.localeCompare(b.start))

  const teaching = state.offers.filter((o) => o.mentorId === me)
  const learning = [
    ...new Map(
      state.bookings
        .filter((b) => b.learnerId === me && b.status !== 'Cancelled')
        .map((b) => [b.offerId, b] as const),
    ).values(),
  ]
  const recentTx = state.transactions
    .filter((t) => t.memberId === me)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-3xl border bg-card shadow-xs">
        <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-5">
  <p className="flex w-fit flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm">
  <span className="font-medium text-muted-foreground">College Roll Number:</span>
  <span className="font-mono text-base font-semibold tracking-wide text-primary">{COLLEGE_ROLL_NUMBER}</span>
  </p>
            <div className="flex flex-col gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
                Trade an hour of what you know for an hour of what you want to learn.
              </h1>
              <p className="max-w-xl text-pretty text-muted-foreground leading-relaxed">
                SkillSwap is a peer skill exchange for students. Teach a session, earn time credits, and spend them
                learning from classmates — no money, just time.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="lg" nativeButton={false} render={<Link href="/marketplace"><Store aria-hidden />Browse skills</Link>} />
              <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/mentor"><Plus aria-hidden />Offer a skill</Link>} />
            </div>
          </div>
          <ul className="flex flex-col gap-4 lg:border-l lg:pl-8">
            {HOW_IT_WORKS.map((s) => (
              <li key={s.title} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <s.icon className="size-4" aria-hidden />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold">{s.title}</span>
                  <span className="text-sm text-muted-foreground leading-relaxed">{s.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-4">
        <Link
          href="/wallet"
          className="flex flex-col gap-1 rounded-2xl bg-primary p-5 text-primary-foreground shadow-md transition-transform hover:-translate-y-0.5"
        >
          <span className="text-sm font-medium opacity-85">{member?.name.split(' ')[0]}&apos;s balance</span>
          <span className="font-mono text-4xl font-bold tabular-nums">{stats.balance}</span>
          <span className="text-xs opacity-85">credits available</span>
        </Link>
        {[
          { label: 'Upcoming sessions', value: upcoming.length, href: '/sessions' },
          { label: 'Credits earned', value: stats.earned, href: '/wallet' },
          { label: 'Credits spent', value: stats.spent, href: '/wallet' },
        ].map((s) => (
          <Link key={s.label} href={s.href} className="flex flex-col gap-1 rounded-2xl border bg-card p-5 shadow-xs transition-colors hover:border-primary/40">
            <span className="text-sm font-medium text-muted-foreground">{s.label}</span>
            <span className="font-mono text-3xl font-bold tabular-nums">{s.value}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Next 7 days" href="/sessions" linkLabel="My sessions" className="lg:col-span-2">
          <WeekCalendar sessions={upcoming} now={now} />
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-primary" />Learning</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-accent" />Teaching</span>
          </div>
        </Panel>
        <Panel title="Quick actions">
          <div className="grid grid-cols-2 gap-2">
            {[
              { href: '/marketplace', label: 'Book a session', icon: Store },
              { href: '/mentor', label: 'Create offer', icon: Plus },
              { href: '/sessions', label: 'Manage sessions', icon: CalendarCheck },
              { href: '/wallet', label: 'View ledger', icon: Wallet },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="flex flex-col gap-2 rounded-xl border p-3 text-sm font-medium transition-colors hover:border-primary/40 hover:bg-secondary/50"
              >
                <a.icon className="size-4 text-primary" aria-hidden />
                {a.label}
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Upcoming sessions" href="/sessions">
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing scheduled. Book something new in the marketplace.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {upcoming.slice(0, 4).map((b) => (
                <li key={b.id} className="flex flex-col gap-0.5 border-b pb-3 last:border-0 last:pb-0">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{b.skillTitle}</span>
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">{b.role}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(b.start)} · {formatRelative(b.start, now)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Skills I'm teaching" href="/mentor" linkLabel="Mentor desk">
          {teaching.length === 0 ? (
            <p className="text-sm text-muted-foreground">You haven&apos;t published any offers yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {teaching.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/marketplace/${o.id}`} className="truncate font-medium hover:text-primary">{o.title}</Link>
                  <span className="shrink-0 text-xs text-muted-foreground">{o.level}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Skills I'm learning" href="/sessions">
          {learning.length === 0 ? (
            <p className="text-sm text-muted-foreground">You haven&apos;t booked any sessions yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {learning.map((b) => (
                <li key={b.offerId} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{b.skillTitle}</span>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Recent transactions" href="/wallet">
          {recentTx.length === 0 ? (
            <p className="text-sm text-muted-foreground">No credit movements yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {recentTx.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-sm font-medium">{t.skillTitle}</span>
                    <TxTypeBadge type={t.type} />
                  </span>
                  <CreditDelta amount={t.amount} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recommended for you" href="/marketplace" linkLabel="Marketplace">
          <Recommendations state={state} now={now} />
        </Panel>
        <Panel title="Top mentors">
          <Leaderboard state={state} />
        </Panel>
      </div>
    </div>
  )
}
