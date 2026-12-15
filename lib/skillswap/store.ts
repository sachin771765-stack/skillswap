'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { createSeedState } from './seed'
import type { ActionResult, AppState } from './types'

const STORAGE_KEY = 'skillswap:state:v1'

let state: AppState | null = null
const listeners = new Set<() => void>()
let storageListenerAttached = false

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false
  const v = value as Partial<AppState>
  return (
    v.version === 1 &&
    typeof v.currentMemberId === 'string' &&
    Array.isArray(v.members) &&
    Array.isArray(v.offers) &&
    Array.isArray(v.bookings) &&
    Array.isArray(v.transactions)
  )
}

function persist(next: AppState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    toast.error('Could not save to this browser. Changes will be lost on refresh.')
  }
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isAppState(parsed)) return parsed
    }
  } catch {
    // Corrupted storage falls through to a fresh seed.
  }
  const seeded = createSeedState(new Date())
  persist(seeded)
  return seeded
}

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageListenerAttached) {
    storageListenerAttached = true
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) {
        state = null
        emit()
      }
    })
  }
  return () => listeners.delete(listener)
}

function getSnapshot() {
  if (!state) state = load()
  return state
}

function getServerSnapshot() {
  return null
}

function commit(next: AppState) {
  state = next
  persist(next)
  emit()
}

export function useAppState(): AppState | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function runAction(action: (current: AppState, now: Date) => ActionResult): ActionResult {
  const result = action(getSnapshot(), new Date())
  if (result.ok) {
    commit(result.state)
    toast.success(result.message)
  } else {
    toast.error(result.error)
  }
  return result
}

export function switchMember(memberId: string) {
  const current = getSnapshot()
  const member = current.members.find((m) => m.id === memberId)
  if (!member || member.id === current.currentMemberId) return
  commit({ ...current, currentMemberId: member.id })
  toast.success(`Now acting as ${member.name}`)
}

export function resetDemoData() {
  commit(createSeedState(new Date()))
  toast.success('Demo data restored to the original sample.')
}

export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return new Date(now)
}
