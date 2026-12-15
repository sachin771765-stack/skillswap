'use client'

import Link from 'next/link'
import { getBalance } from '@/lib/skillswap/engine'
import { useAppState } from '@/lib/skillswap/store'

export function BalanceChip() {
  const state = useAppState()
  if (!state) return null
  const balance = getBalance(state, state.currentMemberId)

  return (
    <Link
      href="/wallet"
      className="hidden items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-sm font-medium transition-colors hover:bg-secondary sm:flex"
      aria-label={`Wallet balance: ${balance} credits`}
    >
      <span className="flex size-6 items-center justify-center rounded-full bg-primary font-mono text-xs font-bold text-primary-foreground">
        {balance}
      </span>
      credits
    </Link>
  )
}
