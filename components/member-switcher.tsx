'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { switchMember, useAppState } from '@/lib/skillswap/store'

export function MemberSwitcher() {
  const state = useAppState()
  if (!state) return <div className="h-8 w-36 animate-pulse rounded-lg bg-muted sm:w-44" aria-hidden />

  const items = state.members.map((m) => ({ value: m.id, label: m.name }))

  return (
    <Select
      items={items}
      value={state.currentMemberId}
      onValueChange={(value) => {
        if (typeof value === 'string') switchMember(value)
      }}
    >
      <SelectTrigger aria-label="Switch demo member" className="w-36 bg-card sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {state.members.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            <span className="flex flex-col">
              <span>{m.name}</span>
              <span className="text-xs text-muted-foreground">{m.headline}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
