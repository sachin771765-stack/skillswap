'use client'

import { useMemo, useState } from 'react'
import { Search, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FilterSelect } from '@/components/filter-select'
import { EmptyState, LoadingState, PageHeader } from '@/components/shared'
import { OfferCard, type OfferCardData } from '@/components/marketplace/offer-card'
import { getAvailableSlots, getOfferRating } from '@/lib/skillswap/engine'
import { useAppState, useNow } from '@/lib/skillswap/store'
import { CATEGORIES, LEVELS } from '@/lib/skillswap/types'

const SORTS = [
  { value: 'rating-desc', label: 'Top rated' },
  { value: 'rating-asc', label: 'Lowest rated' },
  { value: 'cost-asc', label: 'Credits: low to high' },
  { value: 'cost-desc', label: 'Credits: high to low' },
]

export function Marketplace() {
  const state = useAppState()
  const now = useNow()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [level, setLevel] = useState('all')
  const [sort, setSort] = useState('rating-desc')

  const cards = useMemo<OfferCardData[]>(() => {
    if (!state) return []
    const q = query.trim().toLowerCase()
    const data = state.offers.map((offer) => ({
      offer,
      mentor: state.members.find((m) => m.id === offer.mentorId),
      rating: getOfferRating(state, offer),
      availableSlots: getAvailableSlots(state, offer, now).length,
      isOwn: offer.mentorId === state.currentMemberId,
    }))
    const filtered = data.filter(
      (c) =>
        (!q || c.offer.title.toLowerCase().includes(q) || c.mentor?.name.toLowerCase().includes(q)) &&
        (category === 'all' || c.offer.category === category) &&
        (level === 'all' || c.offer.level === level),
    )
    const [key, dir] = sort.split('-')
    const sign = dir === 'asc' ? 1 : -1
    return filtered.sort((a, b) =>
      key === 'cost' ? sign * (a.offer.cost - b.offer.cost) : sign * (a.rating.average - b.rating.average),
    )
    // now changes every 30s; recompute to keep slot availability fresh
  }, [state, query, category, level, sort, now.getTime()]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!state) return <LoadingState rows={6} />

  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    setLevel('all')
  }

  return (
    <div>
      <PageHeader
        title="Skill Marketplace"
        description="Browse sessions offered by fellow students and book with your time credits."
      />

      <div className="mb-6 grid gap-3 rounded-2xl border bg-card p-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_160px_200px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills or mentors"
            aria-label="Search by skill title or mentor name"
            className="pl-9"
          />
        </div>
        <FilterSelect
          label="Filter by category"
          value={category}
          onChange={setCategory}
          options={[{ value: 'all', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
        />
        <FilterSelect
          label="Filter by level"
          value={level}
          onChange={setLevel}
          options={[{ value: 'all', label: 'All levels' }, ...LEVELS.map((l) => ({ value: l, label: l }))]}
        />
        <FilterSelect label="Sort offers" value={sort} onChange={setSort} options={SORTS} />
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {cards.length} offer{cards.length === 1 ? '' : 's'}
      </p>

      {cards.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No offers match your filters"
          description="Try a different search term or clear the filters to see every skill."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <OfferCard key={card.offer.id} {...card} />
          ))}
        </div>
      )}
    </div>
  )
}
