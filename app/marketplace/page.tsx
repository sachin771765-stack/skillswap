import type { Metadata } from 'next'
import { Marketplace } from '@/components/marketplace/marketplace'

export const metadata: Metadata = { title: 'Skill Marketplace – SkillSwap' }

export default function MarketplacePage() {
  return <Marketplace />
}
