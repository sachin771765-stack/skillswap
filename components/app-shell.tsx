'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowLeftRight, CalendarCheck, Home, Presentation, Store, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BalanceChip } from '@/components/balance-chip'
import { MemberSwitcher } from '@/components/member-switcher'
import { ResetDemoButton } from '@/components/reset-demo-button'
import { ThemeToggle } from '@/components/theme-toggle'

const NAV = [
  { href: '/', label: 'Dashboard', short: 'Home', icon: Home },
  { href: '/marketplace', label: 'Skill Marketplace', short: 'Market', icon: Store },
  { href: '/wallet', label: 'My Wallet', short: 'Wallet', icon: Wallet },
  { href: '/sessions', label: 'My Sessions', short: 'Sessions', icon: CalendarCheck },
  { href: '/mentor', label: 'Mentor Desk', short: 'Mentor', icon: Presentation },
]

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-xl bg-primary font-mono text-sm font-bold text-primary-foreground"
      >
        <ArrowLeftRight className="size-4" />
      </span>
      <span className="text-lg">SkillSwap</span>
    </Link>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r bg-sidebar px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  active && 'bg-sidebar-accent text-sidebar-accent-foreground',
                )}
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-accent p-4 text-accent-foreground">
          <p className="text-sm font-semibold">1 hour taught = credits earned</p>
          <p className="text-xs leading-relaxed opacity-80">
            Spend credits to learn from peers. No money changes hands.
          </p>
          <ResetDemoButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur lg:px-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <BalanceChip />
            <MemberSwitcher />
            <ThemeToggle />
            <div className="lg:hidden">
              <ResetDemoButton compact />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 lg:px-8 lg:pb-12">{children}</main>
      </div>

      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {NAV.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground',
                active && 'text-primary',
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {item.short}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
