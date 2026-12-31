import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GradientASCII } from '@/components/animated/gradient'
import { ScanReport } from '@/components/scan/report'
import { getScanById } from '@/data/scan'

export const metadata: Metadata = {
  title: 'Report',
  description: 'Full report for the given scan ID',
}

export default async function ReportsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { data, error } = await getScanById(id)

  if (!data || error) {
    notFound()
  }

  return (
    <main>
      <div aria-hidden className='relative print:hidden'>
        <div className='absolute top-0 left-0 z-10 h-dvh w-full overflow-hidden dark:opacity-100'>
          <GradientASCII className='translate-y-[-46%] transition-transform duration-400 ease-out dark:translate-y-[-42%]' />
        </div>
      </div>
      <div className='relative z-20'>
        <ScanReport scan={data} />
      </div>
    </main>
  )
}
