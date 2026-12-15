import type { Metadata } from 'next'
import { MySessions } from '@/components/sessions/my-sessions'

export const metadata: Metadata = { title: 'My Sessions – SkillSwap' }

export default function SessionsPage() {
  return <MySessions />
}
