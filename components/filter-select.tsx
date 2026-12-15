'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
  id,
  invalid,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  className?: string
  id?: string
  invalid?: boolean
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(v) => {
        if (typeof v === 'string') onChange(v)
      }}
    >
      <SelectTrigger id={id} aria-label={label} aria-invalid={invalid || undefined} className={cn('w-full bg-card', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
