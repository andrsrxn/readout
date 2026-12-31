/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
/** biome-ignore-all lint/style/useDestructuring: unnecessary */
/** biome-ignore-all lint/performance/noAwaitInLoops: allowed */
/** biome-ignore-all lint/suspicious/noControlCharactersInRegex: temporary */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: unnecessary */
/** biome-ignore-all lint/complexity/noExcessiveCognitiveComplexity: unnecessary */

import { SCAN, type ScanEvent } from '@readout/constants/scan'
import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import { nanoid } from 'nanoid'
import robotsParser from 'robots-parser'
import {
  MAX_ROBOTS_REDIRECTS,
  MAX_ROBOTS_SIZE,
  REDIRECT_STATUSES,
  ROBOTS_TIMEOUT,
  SCANNER_USER_AGENT,
} from '../../constants/scan'
import { getScanIdByUrl, getScanReport, scanExists } from '../../data/scan'
import { validateIp } from '../../middlewares/ip'
import { validateScanWebsiteInput } from '../../middlewares/validate-fields'
import {
  checkScanIpQuota,
  consumeScanIpQuota,
  createScan,
  deleteStaleScanUrlIndex,
  refundScanIpQuota,
} from '../../mutations/scan'
import { generateApiResponseError, generateApiResponseSuccess } from '../../utils/api'
import { validateAndPinTarget } from '../../utils/network'
import { sanitizeUrl } from '../../utils/scan'
import {
  cancelScan,
  deleteScanRedisState,
  getScanEmitter,
  hasScanQueueCapacity,
  startScanWorker,
} from '../../utils/worker'

const app = new Hono()

  .post('/', validateScanWebsiteInput, validateIp(), async c => {
    const { url } = c.req.valid('json')

    // Early lookup by normalized URL
    const existingScanId = await getScanIdByUrl(url)

    if (existingScanId) {
      const existingScan = await scanExists(existingScanId)

      if (existingScan) {
        return generateApiResponseSuccess<{ id: string; existing: boolean }>({
          c,
          data: { id: existingScanId, existing: true },
          success: SCAN.success.create,
        })
      }

      // Clean up orphaned index pointer if the scan hash expired/evicted
      await deleteStaleScanUrlIndex(url, existingScanId)
    }

    // Check if there is capacity to add this job to the waiting queue
    if (!hasScanQueueCapacity()) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.queueFull,
      })
    }

    const ip = c.get('ip')
    const ipKey = c.get('ipKey')

    if (!ip) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.forbidden,
      })
    }

    const quota = await checkScanIpQuota(ipKey)
    if (!quota.allowed) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.rateLimited, // or your 429 error catalog entry
      })
    }

    const pinnedHostIps = new Map<string, string>()

    let initialTarget: Awaited<ReturnType<typeof validateAndPinTarget>>
    try {
      initialTarget = await validateAndPinTarget(url, pinnedHostIps)
    } catch {
      return generateApiResponseError({
        c,
        error: SCAN.errors.robotsUnreachable,
        details: 'The submitted URL failed target/IP validation before retrieving robots.txt.',
      })
    }

    // Fetch first the robots to check if pathname is allowed
    const robotsUrl = new URL('/robots.txt', initialTarget.parsed.origin).toString()

    try {
      await validateAndPinTarget(robotsUrl, pinnedHostIps)
    } catch {
      return generateApiResponseError({
        c,
        error: SCAN.errors.robotsUnreachable,
        details: 'The robots.txt target failed IP/DNS validation.',
      })
    }

    const robotsRedirectChain: {
      from: string
      to: string
      statusCode: number
    }[] = []

    const visitedRobotsUrls = new Set<string>([robotsUrl])

    let currentRobotsUrl = robotsUrl
    let robotsResponse: Response | null = null

    const robotsTimeoutSignal = AbortSignal.timeout(ROBOTS_TIMEOUT)

    // Get the file even with redirects
    for (let redirectCount = 0; redirectCount <= MAX_ROBOTS_REDIRECTS; redirectCount++) {
      let response: Response

      try {
        response = await fetch(currentRobotsUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: robotsTimeoutSignal,
          headers: {
            'User-Agent': SCANNER_USER_AGENT,
            Accept: 'text/plain, */*;q=0.1',
          },
        })
      } catch (error) {
        const isTimeout = error instanceof Error && error.name === 'TimeoutError'

        return generateApiResponseError({
          error: isTimeout ? SCAN.errors.robotsTimeout : SCAN.errors.robotsUnreachable,
          c,
          details: isTimeout
            ? 'The request to retrieve robots.txt exceeded its timeout.'
            : 'A network error prevented from retrieving robots.txt.',
        })
      }

      // Handle redirects
      if (!REDIRECT_STATUSES.has(response.status)) {
        if (response.status >= 300 && response.status < 400) {
          return generateApiResponseError({
            error: SCAN.errors.robotsInvalidResponse,
            c,
            details: `robots.txt returned unsupported redirect status ${response.status}.`,
          })
        }

        robotsResponse = response
        break
      }

      const location = response.headers.get('location')

      if (!location) {
        return generateApiResponseError({
          error: SCAN.errors.robotsInvalidResponse,
          c,
          details: `robots.txt returned HTTP ${response.status} without a Location header.`,
        })
      }

      // The loop allows five redirects, not six.
      if (redirectCount === MAX_ROBOTS_REDIRECTS) {
        await response.body?.cancel().catch(() => undefined)

        return generateApiResponseError({
          error: SCAN.errors.robotsTooManyRedirects,
          c,
          details: `robots.txt exceeded the maximum of ${MAX_ROBOTS_REDIRECTS} consecutive redirects.`,
        })
      }

      let nextRobotsUrl: URL

      try {
        nextRobotsUrl = new URL(location, currentRobotsUrl)
      } catch {
        return generateApiResponseError({
          error: SCAN.errors.robotsInvalidResponse,
          c,
          details: 'robots.txt returned an invalid redirect destination.',
        })
      }

      if (nextRobotsUrl.protocol !== 'https:') {
        return generateApiResponseError({
          error: SCAN.errors.robotsInsecureRedirect,
          c,
          details: 'The robots.txt redirect destination does not use HTTPS.',
        })
      }

      nextRobotsUrl.hash = ''
      try {
        await validateAndPinTarget(nextRobotsUrl.toString(), pinnedHostIps)
      } catch {
        await response.body?.cancel().catch(() => undefined)
        return generateApiResponseError({
          error: SCAN.errors.robotsInsecureRedirect,
          c,
          details: 'The robots.txt redirect destination failed IP/DNS validation.',
        })
      }

      const nextUrl = nextRobotsUrl.toString()

      if (visitedRobotsUrls.has(nextUrl)) {
        return generateApiResponseError({
          error: SCAN.errors.robotsRedirectLoop,
          c,
          details: `A redirect loop was detected at ${sanitizeUrl(nextUrl)}.`,
        })
      }

      robotsRedirectChain.push({
        from: sanitizeUrl(currentRobotsUrl),
        to: sanitizeUrl(nextUrl),
        statusCode: response.status,
      })

      visitedRobotsUrls.add(nextUrl)

      await response.body?.cancel().catch(() => undefined)

      currentRobotsUrl = nextUrl
    }

    if (!robotsResponse) {
      return generateApiResponseError({
        error: SCAN.errors.robotsInvalidResponse,
        c,
        details: 'Unable to obtain a final robots.txt response.',
      })
    }

    // Handle resopnse based on HTTP Status
    const robotsStatus = robotsResponse.status

    // RFC 9309 section 2.3.1.3:
    //
    // HTTP 4xx = robots.txt unavailable.
    // The crawler MAY access resources on the website.
    //
    // This includes 404 and 410 (missing robots.txt).
    // No robots rules will be applied.
    if (robotsStatus === 429) {
      return generateApiResponseError({
        error: SCAN.errors.robotsRateLimited,
        c,
        details: 'The website rate-limited the robots.txt request. Cannot continue the scan.',
      })
    }

    // Check if the file exists at all, if not, continue, if it is, check if it's allowed.
    const robotsUnavailable = robotsStatus >= 400 && robotsStatus < 500

    if (robotsUnavailable) {
      await robotsResponse.body?.cancel().catch(() => undefined)
    }

    // RFC 9309 section 2.3.1.4:
    //
    // HTTP 5xx = robots.txt unreachable.
    // The crawler MUST assume complete disallow.
    if (robotsStatus >= 500 && robotsStatus < 600) {
      return generateApiResponseError({
        error: SCAN.errors.robotsUnreachable,
        c,
        details: `The robots.txt resource returned HTTP ${robotsStatus}. RFC 9309 requires crawlers to assume complete disallow when the robots file is unreachable due to server errors.`,
      })
    }

    // Any other unsuccessful response is also treated as an error.
    if (!(robotsUnavailable || robotsResponse.ok)) {
      return generateApiResponseError({
        error: SCAN.errors.robotsInvalidResponse,
        c,
        details: `Unexpected robots.txt response status: ${robotsStatus}.`,
      })
    }

    // Read robots content, limit its size, convert into string
    let robotsText = ''
    let robotsSizeBytes = 0
    let robotsTruncated = false

    const rawRobotsContentLength = robotsResponse.headers
      .get('content-length')
      ?.split(',')[0]
      ?.trim()
    const parsedRobotsContentLength = rawRobotsContentLength
      ? Number(rawRobotsContentLength)
      : Number.NaN
    if (
      !robotsUnavailable &&
      Number.isFinite(parsedRobotsContentLength) &&
      parsedRobotsContentLength > MAX_ROBOTS_SIZE
    ) {
      await robotsResponse.body?.cancel().catch(() => undefined)
      return generateApiResponseError({
        error: SCAN.errors.robotsInvalidResponse,
        c,
        details: 'The robots.txt response exceeded the maximum allowed size.',
      })
    }

    if (!robotsUnavailable && robotsResponse.body) {
      const chunks: Uint8Array[] = []

      try {
        for await (const chunk of robotsResponse.body) {
          if (chunk.byteLength === 0) {
            continue
          }

          const remaining = MAX_ROBOTS_SIZE - robotsSizeBytes

          if (remaining <= 0) {
            robotsTruncated = true
            break
          }

          const acceptedSize = Math.min(chunk.byteLength, remaining)

          // slice() copies only the accepted bytes.
          chunks.push(chunk.slice(0, acceptedSize))

          robotsSizeBytes += acceptedSize

          if (acceptedSize < chunk.byteLength) {
            robotsTruncated = true
            break
          }
        }
      } catch (error) {
        const isTimeout =
          robotsTimeoutSignal.aborted || (error instanceof Error && error.name === 'TimeoutError')

        return generateApiResponseError({
          error: isTimeout ? SCAN.errors.robotsTimeout : SCAN.errors.robotsUnreachable,
          c,
          details: isTimeout
            ? 'The robots.txt response body exceeded the retrieval timeout.'
            : 'The robots.txt response body could not be completely retrieved.',
        })
      }

      const robotsBytes = new Uint8Array(robotsSizeBytes)

      let offset = 0

      for (const chunk of chunks) {
        robotsBytes.set(chunk, offset)
        offset += chunk.byteLength
      }

      robotsText = new TextDecoder('utf-8').decode(robotsBytes)
    }

    // Parse and evaluate robots rules
    const robots = robotsUnavailable
      ? null
      : robotsParser(
          // Important: use the INITIAL robots URL as the parser base.
          // Redirected rules apply to the initial authority.
          robotsUrl,
          robotsText
        )

    const robotsAllowed = robots ? robots.isAllowed(url, SCANNER_USER_AGENT) : true

    const matchingRuleLine = robots ? robots.getMatchingLineNumber(url, SCANNER_USER_AGENT) : null

    // The rules are not defined
    if (robotsAllowed === undefined) {
      return generateApiResponseError({
        error: SCAN.errors.robotsInvalidResponse,
        c,
        details: 'The robots.txt rules could not be evaluated against the submitted URL.',
      })
    }

    // Block if the current URL is disallowed
    if (!robotsAllowed) {
      return generateApiResponseError({
        error: SCAN.errors.urlBlockedByRobots,
        c,
        details: `The submitted URL is disallowed by robots.txt.${matchingRuleLine !== null && matchingRuleLine >= 0 ? ` Matching directive: line ${matchingRuleLine}.` : ''}`,
      })
    }

    // Final robots data, should be passed to worker
    const robotsData = {
      url: sanitizeUrl(robotsUrl),
      resolvedUrl: sanitizeUrl(currentRobotsUrl),
      statusCode: robotsStatus,
      availability: robotsUnavailable ? ('unavailable' as const) : ('available' as const),
      isTruncated: robotsTruncated,
      redirectCount: robotsRedirectChain.length,
      redirects: robotsRedirectChain,
      decision: robotsUnavailable
        ? ('allowed-by-no-robots' as const)
        : ('allowed-by-robots-rules' as const),
      matchingRuleLine:
        matchingRuleLine !== null && matchingRuleLine >= 0 ? matchingRuleLine : null,
      sitemaps: robots?.getSitemaps().slice(0, 100) ?? [],
    }

    if (!hasScanQueueCapacity()) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.queueFull,
      })
    }

    const consumed = await consumeScanIpQuota(ipKey)
    if (!consumed.allowed) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.rateLimited,
      })
    }

    const scanId = nanoid()
    try {
      // Everything fine to start the scan

      // Save this scan in the redis
      await createScan(scanId, url)

      // Fire-and-forget based on node events
      const started = startScanWorker({
        scanId,
        url,
        robotsData,
        pinnedHostIps,
      })

      if (!started) {
        await deleteScanRedisState(scanId, url)
        await refundScanIpQuota(ipKey)
        return generateApiResponseError({
          c,
          error: SCAN.errors.queueFull,
        })
      }
    } catch (error) {
      await deleteScanRedisState(scanId, url).catch(() => undefined)
      await refundScanIpQuota(ipKey).catch(() => undefined)
      throw error
    }

    return generateApiResponseSuccess<{ id: string; existing: boolean }>({
      c,
      data: { id: scanId, existing: false },
      success: SCAN.success.create,
    })
  })
  .get('/:id', async c => {
    const { id } = c.req.param()
    const scan = await getScanReport(id)

    if (!scan) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.notFound,
      })
    }

    return generateApiResponseSuccess({
      c,
      data: scan,
      success: SCAN.success.get ?? SCAN.success.create,
    })
  })
  .get('/:id/events', async c => {
    const { id } = c.req.param()
    const scan = await getScanReport(id)

    if (!scan) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.notFound,
      })
    }

    if (scan.status === 'completed' && scan.report) {
      return streamSSE(c, async stream => {
        await stream.writeSSE({
          data: SCAN.events.completed,
        })
      })
    }

    if (scan.status === 'failed') {
      return streamSSE(c, async stream => {
        await stream.writeSSE({
          data: SCAN.events.error,
        })
      })
    }

    const entry = getScanEmitter(id)
    if (!entry || entry.done) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.notFound,
      })
    }

    c.header('Cache-Control', 'no-cache, no-transform')
    c.header('X-Accel-Buffering', 'no')

    return streamSSE(c, async stream => {
      let eventSeq = 0
      let closed = false
      let writeQueue = Promise.resolve()

      let resolveDone = () => {}
      const donePromise = new Promise<void>(resolve => {
        resolveDone = resolve
      })

      const cleanup = () => {
        if (closed) {
          return
        }
        closed = true
        entry.emitter.off('event', onEvent)
      }

      const onEvent = (scanEvent: ScanEvent) => {
        if (closed) {
          return
        }
        eventSeq++
        const seq = eventSeq
        const isFinished = scanEvent === SCAN.events.completed || scanEvent === SCAN.events.error

        writeQueue = writeQueue
          .then(() =>
            stream.writeSSE({
              id: String(seq),
              data: scanEvent,
            })
          )
          .then(() => {
            if (isFinished) {
              cleanup()
              resolveDone()
            }
          })
          .catch(() => {
            cleanup()
            resolveDone()
          })
      }

      stream.onAbort(() => {
        cleanup()
        resolveDone()
      })

      entry.emitter.on('event', onEvent)

      await donePromise
      await writeQueue.catch(() => undefined)
    })
  })
  .post('/:id/cancel', async c => {
    const { id } = c.req.param()
    const scan = await getScanReport(id)
    const normalizedUrl =
      scan && 'url' in scan && typeof scan.url === 'string' ? scan.url : undefined

    const result = await cancelScan(id, normalizedUrl)

    if (!(scan || result.foundInMemory)) {
      return generateApiResponseError({
        c,
        error: SCAN.errors.notFound,
      })
    }

    return c.body(null, 204)
  })

export default app
