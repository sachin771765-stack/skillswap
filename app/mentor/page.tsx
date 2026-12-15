import type { Metadata } from 'next'
import { MentorDesk } from '@/components/mentor/mentor-desk'

export const metadata: Metadata = { title: 'Mentor Desk – SkillSwap' }

export default function MentorPage() {
  return <MentorDesk />
}
