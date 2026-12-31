'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { EdgeOrbit } from '@/components/animated/edge-orbit'
import { ScanEventProgress, type ScanProgressEvent } from '@/components/scan/event-progres'
import { Button } from '@/components/ui/button'
import { streamScanEvents } from '@/data/scan'
import { cancelScan } from '@/mutations/scan'

export const Events = ({ id }: { id: string }) => {
  const [events, setEvents] = useState<ScanProgressEvent[]>(['waiting'])
  const [pending, setPending] = useState(false)
  const { replace, push } = useRouter()

  useEffect(() => {
    const controller = new AbortController()
    setEvents(['waiting'])

    const finishAndRedirect = (terminalEvent: 'error' | 'completed') => {
      setEvents(prev => {
        const base = prev.length === 0 ? ['waiting' as const] : prev
        const next = base.at(-1) === terminalEvent ? base : [...base, terminalEvent]
        return next.at(-1) === 'redirecting' ? next : [...next, 'redirecting']
      })

      controller.abort('Finished scan')

      if (!id) {
      }

      replace(`/${encodeURIComponent(id)}`)
    }

    streamScanEvents({
      id,
      signal: controller.signal,
      onEvent: ({ event }) => {
        if (event === 'error' || event === 'completed') {
          finishAndRedirect(event)
          return
        }

        setEvents(prev => (prev.at(-1) === event ? prev : [...prev, event]))
      },
      onError: () => {
        if (controller.signal.aborted) {
          return
        }
        finishAndRedirect('error')
      },
    }).catch(() => undefined)

    return () => {
      controller.abort('Unmounted component')
    }
  }, [id, replace])

  const cancel = async () => {
    try {
      setPending(true)

      await cancelScan(id)
    } catch {
    } finally {
      push('/')
    }
  }

  return (
    <main>
      <div className='relative h-dvh overflow-hidden bg-[#120806]'>
        <ScanEventProgress events={events} />
        <Button
          disabled={pending}
          onClick={cancel}
          className='absolute bottom-10 left-1/2 z-40 -translate-x-1/2'>
          {pending ? 'Cancelling...' : 'Cancel Scan'}
        </Button>
        <div
          className='animate-in fade-in pointer-events-none relative flex h-full items-end transition-opacity duration-2000 ease-in-out select-none lg:mt-36'
          aria-hidden>
          <EdgeOrbit className='w-full origin-bottom scale-150 md:scale-100 md:mask-t-from-50%' />
        </div>
      </div>
    </main>
  )
}
