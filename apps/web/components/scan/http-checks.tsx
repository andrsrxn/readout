/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: allowed */
/** biome-ignore-all lint/complexity/noExcessiveCognitiveComplexity: allowed */

import {
  IconArrowRight,
  IconArrowUpRight,
  IconBrackets,
  IconCheckCircle,
  IconFile,
  IconFileCode,
  IconFileCss,
  IconHelp,
  IconImage,
  IconInfo,
  IconMovie,
  IconText,
  IconWarningTriangle,
  IconXCircle,
} from '@andrsrxn/icons'
import type { Icon } from '@andrsrxn/icons/types'
import { MAX_ERROR_ENTRIES, type ResourceType, type ScanReport } from '@readout/constants/scan'
import { cn } from 'cn'
import { CheckerCard } from '@/components/scan/checker-card'
import { LargestResourcesList } from '@/components/scan/largest-resources'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatBytes } from '@/utils/bytes'
import { capitalize } from '@/utils/strings'

const RESOURCES_ICON: Record<ResourceType, Icon> = {
  document: IconFile,
  stylesheet: IconFileCss,
  font: IconText,
  image: IconImage,
  script: IconFileCode,
  media: IconMovie,
  fetch: IconArrowUpRight,
  manifest: IconBrackets,
}

export const HttpChecks = ({ httpData }: { httpData: ScanReport['http'] }) => {
  return (
    <div className='grid'>
      {httpData.isSubdomain && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Subdomain Page
            </>
          }

          description={
            'Consider using the root domain in order to build more authority for the website.'
          }
        />
      )}
      {httpData.normalizedUrl !== httpData.finalUrl && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> URL Changed
            </>
          }

          description='The entered URL changed during the scan. Ensure that there are no redirect loops to other versions of the same domain.'>
          <div className='flex max-w-full flex-wrap items-center gap-2 truncate leading-none'>
            <Badge variant='secondary'>{httpData.normalizedUrl}</Badge>{' '}
            <IconArrowRight className='size-4' />
            <Badge variant='secondary'>{httpData.finalUrl}</Badge>
          </div>
        </CheckerCard>
      )}

      <CheckerCard
        title={
          httpData.isCompressed ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Compression Enabled
            </>
          ) : (
            <>
              <IconXCircle className='size-4 text-red-500' /> No Compression
            </>
          )
        }
        value={<Badge variant='secondary'>{httpData.contentEncoding}</Badge>}
        description={
          !httpData.isCompressed &&
          'Make sure that your server is compressing resources with gzip, brotli, or deflate to speed up the load time of the page.'
        }
      />
      <CheckerCard
        title={
          httpData.isCached ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Cache Enabled
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Cache Policy
            </>
          )
        }
        value={
          <Badge variant='secondary' className=''>
            {httpData.cacheControl}
          </Badge>
        }
        description={
          !httpData.isCached &&
          "If this is a static page or if its content doesn't change often, consider adding a cache policy to your server."
        }
      />
      <CheckerCard
        title={
          <>
            <IconInfo className='text-muted-foreground size-4' /> Resources Breakdown
          </>
        }
        value={
          <div className='flex items-center gap-3'>
            {httpData.partyBreakdown.firstParty > 0 ? (
              <Badge variant='secondary' className='font-medium'>
                First Party:{' '}
                <span className='text-muted-foreground'>{httpData.partyBreakdown.firstParty}</span>
              </Badge>
            ) : null}

            {httpData.partyBreakdown.thirdParty > 0 ? (
              <Badge variant='secondary' className='font-medium'>
                Third Party:{' '}
                <span className='text-muted-foreground'>{httpData.partyBreakdown.thirdParty}</span>
              </Badge>
            ) : null}
          </div>
        }
        description='All resources found grouped by its type.'>
        <div className='mt-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))]'>
          {httpData.resourceBreakdown.map(resource => {
            const Icon = RESOURCES_ICON[resource.type] ?? IconHelp
            const type = resource.type === 'document' ? 'HTML Document' : resource.type

            return (
              <div
                key={type}
                className='bg-card relative grid shrink-0 gap-2 border p-4 transition hover:scale-102 hover:shadow-lg'>
                <span className='grid gap-2 font-medium'>
                  {<Icon className='text-muted-foreground' />}{' '}
                  {capitalize({
                    value: resource.count === 1 ? type : type === 'media' ? type : `${type}s`,
                  })}
                </span>
                <Badge variant='secondary' className='absolute top-4 right-4 px-1'>
                  {resource.count}
                </Badge>
                <span className='text-muted-foreground'>
                  {resource.transferredBytes !== null && resource.transferredBytes > 0
                    ? `${formatBytes({ bytes: resource.transferredBytes })} in total`
                    : '—'}
                </span>
              </div>
            )
          })}
        </div>
      </CheckerCard>

      <CheckerCard
        title={
          <>
            <IconWarningTriangle className='size-4 text-amber-500' /> Largest Resources
          </>
        }
        description='Resources that are taking more space in the page. (Capped at 15)'>
        <LargestResourcesList resources={httpData.largestResources} />
      </CheckerCard>

      {httpData.failedRequests.length > 0 ? (
        <CheckerCard
          title={
            <>
              <IconXCircle className='size-4 text-red-500' /> Failed Request
            </>
          }
          description={`Resources that failed to load. ${httpData.failedRequests.length === MAX_ERROR_ENTRIES ? `(Capped at ${MAX_ERROR_ENTRIES})` : ''}`.trim()}>
          <div className='mt-4 grid'>
            {httpData.failedRequests.map(request => (
              <div
                key={request.url}
                className='bg-card relative flex flex-wrap justify-between gap-2 border p-4 transition-colors duration-300'>
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='line-clamp-2 font-medium'>{request.url}</span>
                  <Badge variant='destructive'>{request.error}</Badge>
                </div>

                <Tooltip>
                  <TooltipTrigger>
                    <Badge className='shrink-0' variant='secondary'>
                      {request.method}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>Request Method</TooltipContent>
                </Tooltip>
              </div>
            ))}
          </div>
        </CheckerCard>
      ) : null}
      {httpData.httpErrors.length > 0 ? (
        <CheckerCard
          title={
            <>
              <IconXCircle className='size-4 text-red-500' /> HTTP Errors
            </>
          }
          description={`Resources that loaded but with HTTP errors. ${httpData.httpErrors.length === MAX_ERROR_ENTRIES ? `(Capped at ${MAX_ERROR_ENTRIES}` : ''}`.trim()}>
          <div className='mt-4 grid'>
            {httpData.httpErrors.map(request => (
              <div
                key={request.url}
                className='bg-card relative flex flex-wrap justify-between gap-2 border p-4 transition-colors duration-300'>
                <div className='flex flex-col gap-2'>
                  <span className='line-clamp-2 font-medium'>{request.url}</span>
                  <p className='text-muted-foreground text-sm'>{request.error}</p>
                </div>

                <Tooltip>
                  <TooltipTrigger>
                    <div>
                      <Badge className='shrink-0' variant='secondary'>
                        {request.method}
                      </Badge>
                      <Badge className='shrink-0' variant='destructive'>
                        {request.status}
                      </Badge>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>Request Method and Status Code</TooltipContent>
                </Tooltip>
              </div>
            ))}
          </div>
        </CheckerCard>
      ) : null}
      {httpData.pageErrors.length > 0 ? (
        <CheckerCard
          title={
            <>
              <IconXCircle className='size-4 text-red-500' /> Page Errors
            </>
          }
          description={`Errors that occured during the page load. ${httpData.pageErrors.length === MAX_ERROR_ENTRIES ? `(Capped at ${MAX_ERROR_ENTRIES})` : ''}`.trim()}>
          <div className='mt-4 grid'>
            {httpData.pageErrors
              .filter(request => request.message)
              .map((request, index) => (
                <div
                  key={request.url ?? index}
                  className='bg-card relative flex flex-wrap justify-between gap-2 border p-4 transition-colors duration-300'>
                  <div className='grid gap-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                      {request.url ? (
                        <span className='line-clamp-2 font-medium'>{request.url}</span>
                      ) : null}

                      {request.resourceType ? (
                        <Badge className='shrink-0' variant='destructive'>
                          {capitalize({ value: request.resourceType })}
                        </Badge>
                      ) : null}
                    </div>
                    {request.message ? (
                      <p
                        className={cn(
                          request.url ? 'text-muted-foreground text-sm' : 'font-medium'
                        )}>
                        {request.message}
                      </p>
                    ) : null}
                  </div>

                  {request.method ? (
                    <Tooltip>
                      <TooltipTrigger>
                        <div>
                          <Badge className='shrink-0' variant='secondary'>
                            {request.method}
                          </Badge>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Request Method</TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
              ))}
          </div>
        </CheckerCard>
      ) : null}
    </div>
  )
}
