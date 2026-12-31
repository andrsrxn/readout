import type { ScanEvent } from '@readout/constants/scan'
import { API_CLIENT } from '@/services/api'

export async function getEventsById(id: string) {
  const res = await API_CLIENT.v1.scan[':id'].events.$get({
    param: {
      id,
    },
  })
  return await res.json()
}

export async function getScanById(id: string) {
  const res = await API_CLIENT.v1.scan[':id'].$get({
    param: {
      id,
    },
  })
  return await res.json()
}

export interface StreamScanEventsOptions {
  id: string
  signal?: AbortSignal
  onEvent: (payload: { id?: string; event: ScanEvent }) => void
  onError?: (error: unknown) => void
}

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
export async function streamScanEvents({
  id,
  signal,
  onEvent,
  onError,
}: StreamScanEventsOptions): Promise<void> {
  const url = API_CLIENT.v1.scan[':id'].events.$url({
    param: { id },
  })

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'text/event-stream',
    },
    signal,
  })

  if (!(res.ok && res.body)) {
    const err = new Error(`Failed to open SSE stream (${res.status})`)
    onError?.(err)
    throw err
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let currentId: string | undefined
  let dataLines: string[] = []

  const flushFrame = () => {
    if (dataLines.length === 0) {
      currentId = undefined
      return
    }

    const rawData = dataLines.join('\n')
    dataLines = []

    try {
      const parsed = JSON.parse(rawData) as { event?: ScanEvent } | ScanEvent
      const event = typeof parsed === 'string' ? (parsed as ScanEvent) : parsed.event
      if (event) {
        onEvent({ id: currentId, event })
      }
    } catch {
      onEvent({ id: currentId, event: rawData as ScanEvent })
    }

    currentId = undefined
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        break
      }

      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/gu, '\n')

      let newlineIndex = buffer.indexOf('\n')
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex)
        buffer = buffer.slice(newlineIndex + 1)

        if (line === '') {
          flushFrame()
        } else if (line.startsWith('id:')) {
          currentId = line.slice(3).trim()
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart())
        }

        newlineIndex = buffer.indexOf('\n')
      }
    }

    buffer += decoder.decode()
    if (buffer.trim().length > 0) {
      for (const line of buffer.split('\n')) {
        if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart())
        }
      }
    }
    flushFrame()
  } catch (error) {
    const isAbortError =
      signal?.aborted ||
      (error instanceof DOMException && error.name === 'AbortError') ||
      error === 'Unmounted component'

    if (!isAbortError) {
      onError?.(error)
      throw error
    }
  } finally {
    reader.releaseLock()
  }
}
