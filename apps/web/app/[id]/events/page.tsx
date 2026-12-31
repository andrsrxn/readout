import type { Metadata } from 'next'
import { Events } from '@/components/scan/events'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Events of the progress for the given scan ID',
}

export default async function EventsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <Events id={id} />
}
