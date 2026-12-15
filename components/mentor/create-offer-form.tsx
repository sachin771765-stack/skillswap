'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FilterSelect } from '@/components/filter-select'
import { MAX_COST, MAX_SLOTS_PER_OFFER, MIN_COST } from '@/lib/skillswap/config'
import { createOffer, validateOfferInput, type OfferFieldErrors } from '@/lib/skillswap/engine'
import { formatDateTime } from '@/lib/skillswap/format'
import { runAction, useAppState } from '@/lib/skillswap/store'
import { CATEGORIES, LEVELS, type NewOfferInput } from '@/lib/skillswap/types'

const EMPTY = {
  title: '',
  category: '',
  level: '',
  duration: '60',
  cost: '3',
  description: '',
}

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-xs font-medium text-destructive">
      {message}
    </p>
  )
}

export function CreateOfferForm() {
  const state = useAppState()
  const [form, setForm] = useState(EMPTY)
  const [slots, setSlots] = useState<string[]>([])
  const [slotDraft, setSlotDraft] = useState('')
  const [slotDraftError, setSlotDraftError] = useState('')
  const [errors, setErrors] = useState<OfferFieldErrors>({})

  if (!state) return null

  const set = (key: keyof typeof EMPTY) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const addSlot = () => {
    if (!slotDraft) return setSlotDraftError('Pick a date and time first.')
    const date = new Date(slotDraft)
    if (Number.isNaN(date.getTime())) return setSlotDraftError('That date is invalid.')
    if (date.getTime() <= Date.now()) return setSlotDraftError('Slots must be in the future.')
    const iso = date.toISOString()
    if (slots.includes(iso)) return setSlotDraftError('You already added this slot.')
    if (slots.length >= MAX_SLOTS_PER_OFFER) return setSlotDraftError(`Up to ${MAX_SLOTS_PER_OFFER} slots.`)
    setSlots((s) => [...s, iso].sort())
    setSlotDraft('')
    setSlotDraftError('')
    setErrors((e) => ({ ...e, slotStarts: undefined }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const input: NewOfferInput = {
      title: form.title,
      category: form.category,
      level: form.level,
      duration: Number(form.duration),
      cost: form.cost.trim() === '' ? Number.NaN : Number(form.cost),
      description: form.description,
      slotStarts: slots,
    }
    const me = state.currentMemberId
    const fieldErrors = validateOfferInput(state, me, input, new Date())
    setErrors(fieldErrors)
    const result = runAction((s, now) => createOffer(s, me, input, now))
    if (result.ok) {
      setForm(EMPTY)
      setSlots([])
      setErrors({})
    }
  }

  const minSlot = toLocalInputValue(new Date(Date.now() + 5 * 60 * 1000))

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-xs">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">Create a skill offer</h2>
        <p className="text-sm text-muted-foreground">Publish a session other members can book with credits.</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="offer-title">Skill title</Label>
        <Input
          id="offer-title"
          value={form.title}
          onChange={(e) => set('title')(e.target.value)}
          placeholder="e.g. Intro to SQL Joins"
          maxLength={60}
          aria-invalid={!!errors.title || undefined}
          aria-describedby={errors.title ? 'err-title' : undefined}
        />
        <FieldError id="err-title" message={errors.title} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="offer-category">Category</Label>
          <FilterSelect
            id="offer-category"
            label="Category"
            value={form.category}
            onChange={set('category')}
            invalid={!!errors.category}
            options={[{ value: '', label: 'Select category' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
          />
          <FieldError id="err-category" message={errors.category} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="offer-level">Level</Label>
          <FilterSelect
            id="offer-level"
            label="Level"
            value={form.level}
            onChange={set('level')}
            invalid={!!errors.level}
            options={[{ value: '', label: 'Select level' }, ...LEVELS.map((l) => ({ value: l, label: l }))]}
          />
          <FieldError id="err-level" message={errors.level} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="offer-duration">Duration</Label>
          <FilterSelect
            id="offer-duration"
            label="Duration"
            value={form.duration}
            onChange={set('duration')}
            invalid={!!errors.duration}
            options={[
              { value: '30', label: '30 minutes' },
              { value: '60', label: '60 minutes' },
            ]}
          />
          <FieldError id="err-duration" message={errors.duration} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="offer-cost">Credit cost ({MIN_COST}–{MAX_COST})</Label>
          <Input
            id="offer-cost"
            type="number"
            inputMode="numeric"
            min={MIN_COST}
            max={MAX_COST}
            step={1}
            value={form.cost}
            onChange={(e) => set('cost')(e.target.value)}
            aria-invalid={!!errors.cost || undefined}
            aria-describedby={errors.cost ? 'err-cost' : undefined}
          />
          <FieldError id="err-cost" message={errors.cost} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="offer-description">Description (optional)</Label>
        <Textarea
          id="offer-description"
          value={form.description}
          onChange={(e) => set('description')(e.target.value)}
          placeholder="What will learners walk away with?"
          maxLength={280}
          rows={3}
          aria-invalid={!!errors.description || undefined}
        />
        <FieldError id="err-description" message={errors.description} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Available time slots</legend>
        <div className="flex gap-2">
          <Input
            type="datetime-local"
            aria-label="New slot date and time"
            value={slotDraft}
            min={minSlot}
            onChange={(e) => {
              setSlotDraft(e.target.value)
              setSlotDraftError('')
            }}
            aria-invalid={!!errors.slotStarts || !!slotDraftError || undefined}
          />
          <Button type="button" variant="outline" onClick={addSlot}>
            <Plus aria-hidden />
            Add
          </Button>
        </div>
        <FieldError id="err-slot-draft" message={slotDraftError} />
        <FieldError id="err-slots" message={errors.slotStarts} />
        {slots.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {slots.map((iso) => (
              <li key={iso} className="flex items-center gap-1 rounded-full bg-secondary py-1 pr-1 pl-3 text-xs font-medium text-secondary-foreground">
                {formatDateTime(iso)}
                <button
                  type="button"
                  aria-label={`Remove slot ${formatDateTime(iso)}`}
                  onClick={() => setSlots((s) => s.filter((x) => x !== iso))}
                  className="rounded-full p-1 hover:bg-background/60"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">Add at least one slot. Slots must not overlap each other.</p>
        )}
      </fieldset>

      <Button type="submit" size="lg">
        Publish offer
      </Button>
    </form>
  )
}
