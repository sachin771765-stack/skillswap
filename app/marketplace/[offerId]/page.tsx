import type { Metadata } from 'next'
import { OfferDetail } from '@/components/marketplace/offer-detail'

export const metadata: Metadata = { title: 'Offer details – SkillSwap' }

export default async function OfferPage({ params }: { params: Promise<{ offerId: string }> }) {
  const { offerId } = await params
  return <OfferDetail offerId={decodeURIComponent(offerId)} />
}
