'use client'

import Link from 'next/link'
import { Download, ReceiptText } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CreditDelta, EmptyState, LoadingState, PageHeader, TxTypeBadge } from '@/components/shared'
import { STARTING_CREDITS } from '@/lib/skillswap/config'
import { getWalletStats } from '@/lib/skillswap/engine'
import { formatDateTime } from '@/lib/skillswap/format'
import { useAppState } from '@/lib/skillswap/store'
import type { Transaction } from '@/lib/skillswap/types'

function csvCell(value: string | number) {
  const s = String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function exportCsv(memberName: string, rows: Transaction[]) {
  const header = ['Transaction ID', 'Date & Time', 'Type', 'Amount', 'Booking ID', 'Session', 'Note', 'Balance After']
  const lines = [...rows]
    .reverse()
    .map((t) =>
      [t.id, new Date(t.createdAt).toISOString(), t.type, t.amount, t.bookingId, t.skillTitle, t.note, t.balanceAfter]
        .map(csvCell)
        .join(','),
    )
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `skillswap-wallet-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`
  a.click()
  URL.revokeObjectURL(url)
  toast.success('Transaction history exported')
}

export function Wallet() {
  const state = useAppState()
  if (!state) return <LoadingState />

  const me = state.currentMemberId
  const member = state.members.find((m) => m.id === me)
  const stats = getWalletStats(state, me)
  const txs = state.transactions
    .filter((t) => t.memberId === me)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
  const ledgerSum = txs.reduce((s, t) => s + t.amount, 0)

  const cards = [
    { label: 'Total earned', value: stats.earned, hint: 'From completed sessions you taught' },
    { label: 'Total spent', value: stats.spent, hint: 'Deducted at booking time' },
    { label: 'Total refunded', value: stats.refunded, hint: 'Returned from cancellations' },
  ]

  return (
    <div>
      <PageHeader
        title="My Wallet"
        description={`Time-credit balance and full ledger for ${member?.name ?? 'this member'}.`}
        action={
          <Button variant="outline" className="bg-card" disabled={!txs.length} onClick={() => exportCsv(member?.name ?? 'member', txs)}>
            <Download aria-hidden />
            Export CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="flex flex-col gap-2 rounded-2xl bg-primary p-5 text-primary-foreground shadow-md md:row-span-1">
          <span className="text-sm font-medium opacity-85">Current balance</span>
          <span className="font-mono text-4xl font-bold tabular-nums">{stats.balance}</span>
          <span className="text-xs opacity-85 leading-relaxed">
            {STARTING_CREDITS} starting {ledgerSum >= 0 ? '+' : '−'} {Math.abs(ledgerSum)} ledger = {STARTING_CREDITS + ledgerSum}
          </span>
        </div>
        {cards.map((c) => (
          <div key={c.label} className="flex flex-col gap-2 rounded-2xl border bg-card p-5 shadow-xs">
            <span className="text-sm font-medium text-muted-foreground">{c.label}</span>
            <span className="font-mono text-3xl font-bold tabular-nums">{c.value}</span>
            <span className="text-xs text-muted-foreground">{c.hint}</span>
          </div>
        ))}
      </div>

      <section aria-labelledby="ledger-heading" className="rounded-2xl border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 id="ledger-heading" className="font-semibold">
            Transaction history
          </h2>
          <span className="text-sm text-muted-foreground">{txs.length} entries</span>
        </div>
        {txs.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ReceiptText}
              title="No transactions yet"
              description="Book a session or complete one you're teaching and every credit movement will be recorded here."
              action={<Button variant="outline" nativeButton={false} render={<Link href="/marketplace">Browse marketplace</Link>} />}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium">Transaction ID</th>
                  <th scope="col" className="px-3 py-3 font-medium">Date &amp; time</th>
                  <th scope="col" className="px-3 py-3 font-medium">Type</th>
                  <th scope="col" className="px-3 py-3 font-medium">Related session</th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">Amount</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-5 py-3 font-mono text-xs">{t.id}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
                    <td className="px-3 py-3">
                      <TxTypeBadge type={t.type} />
                    </td>
                    <td className="px-3 py-3">
                      <span className="flex flex-col">
                        <span className="font-medium">{t.skillTitle}</span>
                        <span className="text-xs text-muted-foreground">
                          <span className="font-mono">{t.bookingId}</span> · {t.note}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <CreditDelta amount={t.amount} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums">{t.balanceAfter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
