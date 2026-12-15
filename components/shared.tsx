'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BookingStatus, TransactionType } from '@/lib/skillswap/types'

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{title}</h1>
        {description && <p className="text-pretty text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-semibold">{title}</p>
        <p className="max-w-sm text-sm text-pretty text-muted-foreground leading-relaxed">{description}</p>
      </div>
      {action}
    </div>
  )
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  Booked: 'bg-secondary text-secondary-foreground',
  Completed: 'bg-success/15 text-success',
  Cancelled: 'bg-muted text-muted-foreground line-through decoration-1',
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={cn('inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold', STATUS_STYLES[status])}>
      {status}
    </span>
  )
}

const TX_STYLES: Record<TransactionType, string> = {
  Booking: 'bg-secondary text-secondary-foreground',
  Refund: 'bg-accent text-accent-foreground',
  Earning: 'bg-success/15 text-success',
}

export function TxTypeBadge({ type }: { type: TransactionType }) {
  return (
    <span className={cn('inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold', TX_STYLES[type])}>
      {type}
    </span>
  )
}

export function CreditDelta({ amount, className }: { amount: number; className?: string }) {
  return (
    <span
      className={cn(
        'font-mono font-semibold tabular-nums',
        amount > 0 ? 'text-success' : amount < 0 ? 'text-foreground' : 'text-muted-foreground',
        className,
      )}
    >
      {amount > 0 ? '+' : ''}
      {amount}
    </span>
  )
}

export function RatingDisplay({ average, count }: { average: number; count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-4 fill-chart-5 text-chart-5" aria-hidden />
      <span className="font-semibold">{count ? average.toFixed(1) : 'New'}</span>
      <span className="text-muted-foreground">({count})</span>
      <span className="sr-only">
        {count ? `Average rating ${average.toFixed(1)} from ${count} ratings` : 'No ratings yet'}
      </span>
    </span>
  )
}

export function MemberAvatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground',
        className,
      )}
    >
      {initials}
    </span>
  )
}
