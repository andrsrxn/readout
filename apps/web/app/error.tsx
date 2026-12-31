'use client'

import { LightRays } from '@/components/animated/light-rays'
import { Button } from '@/components/ui/button'

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <main className='relative'>
      <div className='pointer-events-none absolute inset-0 z-0 overflow-hidden' aria-hidden>
        <LightRays className='origin-[50%_60%] scale-130' cursorShadow={false} />
      </div>
      <section className='wrapper relative z-10 flex h-dvh max-w-xl flex-col items-center justify-center gap-2'>
        <h1 className='group relative flex items-center gap-3 text-5xl font-bold lg:text-6xl'>
          500
        </h1>
        <p className='text-foreground text-pretty'>
          There was an internal error, please try again.
        </p>
        <Button className='mt-2' onClick={retry}>
          Try Again
        </Button>
      </section>
    </main>
  )
}
