'use client'

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <main>
      <h1>Error</h1>
      <button type='button' onClick={retry}>
        Retry
      </button>
    </main>
  )
}
