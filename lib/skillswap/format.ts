const dateTime = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
const dayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
export const formatDay = (iso: string | Date) => dayLabel.format(new Date(iso))
export const formatTime = (iso: string) => timeLabel.format(new Date(iso))

export function formatRelative(iso: string, now: Date) {
  const diff = new Date(iso).getTime() - now.getTime()
  const abs = Math.abs(diff)
  const minutes = Math.round(abs / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const text =
    days >= 1 ? `${days}d ${hours % 24}h` : hours >= 1 ? `${hours}h ${minutes % 60}m` : `${minutes}m`
  return diff >= 0 ? `in ${text}` : `${text} ago`
}

export const credits = (n: number) => `${n} credit${Math.abs(n) === 1 ? '' : 's'}`

export function dayKey(iso: string | Date) {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}
