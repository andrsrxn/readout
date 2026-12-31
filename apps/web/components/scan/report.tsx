/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: allowed */
/** biome-ignore-all lint/style/noMagicNumbers: allowed */
import {
  IconArrowLeft,
  IconCheckCircle,
  IconExternalLink,
  IconLink,
  IconSpinner,
  IconXCircle,
} from '@andrsrxn/icons'
import { COMPANY } from '@readout/constants/company'
import { IMAGES } from '@readout/constants/media'
import type { Scan } from '@readout/constants/scan'
import { cn } from 'cn'
import { format } from 'date-fns'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { AccessibilityChecks } from '@/components/scan/accessibility-checks'
import { Content } from '@/components/scan/content-checks'
import { HttpChecks } from '@/components/scan/http-checks'
import { InfrastructureChecks } from '@/components/scan/infrastructure-checks'
import { MetadataChecks } from '@/components/scan/metadata-checks'
import { FaviconPreview } from '@/components/scan/preview/favicon'
import { OpenGraphLists } from '@/components/scan/preview/open-graphs'
import { PublicFiles } from '@/components/scan/public-files-checks'
import { SecurityChecks } from '@/components/scan/security-checks'
import { ShareList } from '@/components/scan/share'
import { StatsCard } from '@/components/scan/stats-card'
import { StyleSection } from '@/components/scan/style-checks'
import { TechStackSection } from '@/components/scan/tech-stack'
import { TOC } from '@/components/scan/toc'
import { ButtonCopy } from '@/components/shared/button-copy'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatBytes } from '@/utils/bytes'
import { formatRelativeTime } from '@/utils/dates'
import { capitalize } from '@/utils/strings'
import { formatDuration } from '@/utils/time'

const SectionTitle = ({
  className,
  title,
  href,
  ...props
}: { title: string; href: string; className?: string } & ComponentProps<'h2'>) => {
  return (
    <h2
      className={cn(
        'group relative flex items-center gap-3 text-3xl font-bold lg:text-4xl',
        className
      )}
      {...props}>
      <a
        className='text-muted-foreground hover:text-foreground absolute top-2 -left-8 inline-flex w-max items-center opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100'
        href={`#${href}`}>
        <IconLink className='size-6' />
      </a>{' '}
      {title}
    </h2>
  )
}

export const ScanReport = (
  { scan }: { scan: Scan }
  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
) => {
  const { report, createdAt, error, id, updatedAt, status } = scan

  const isFinished = status === 'failed' || status === 'completed'
  const isCompleted = status === 'completed' && report !== null
  const isFailed = status === 'failed' && error !== null

  const scanDuration = formatDuration({
    ms: new Date(updatedAt).getTime() - new Date(createdAt).getTime(),
  })

  if (!isFinished) {
    return (
      <section className='wrapper'>
        <div className='grid gap-8'>
          <div className='mx-auto flex h-dvh max-w-md flex-col items-center justify-center gap-4'>
            <div className='flex items-center justify-center gap-1'>
              <p className='text-sm'>
                ID: <span className='text-muted-foreground'>{id}</span>
              </p>
              <ButtonCopy size='icon-xs' variant='ghost' value={id} />
            </div>
            <div className='flex flex-col items-center justify-center gap-3 text-center'>
              <h1 className='flex items-center gap-3 text-4xl font-bold'>
                <IconSpinner className='size-[0.9em] animate-spin' /> Scan{' '}
                {status === 'pending' ? 'Waiting' : 'In Progress'}
              </h1>
              <p className='text-muted-foreground text-pretty'>
                Return in a few seconds to check the results.
              </p>

              <Button
                variant='link'
                nativeButton={false}
                render={
                  <Link href='/'>
                    <IconArrowLeft className='size-4' /> Go to homepage
                  </Link>
                }
              />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (isFailed) {
    return (
      <section className='wrapper'>
        <div className='grid gap-8'>
          <div className='mx-auto flex h-dvh max-w-md flex-col items-center justify-center gap-4'>
            <div className='flex items-center justify-center gap-1'>
              <p className='text-sm'>
                ID: <span className='text-muted-foreground'>{id}</span>
              </p>
              <ButtonCopy size='icon-xs' variant='ghost' value={id} />
            </div>
            <div className='flex flex-col items-center justify-center gap-3 text-center'>
              <h1 className='flex items-center gap-3 text-4xl font-bold'>
                <IconXCircle className='text-destructive size-[0.9em]' /> Scan Failed
              </h1>
              <p className='text-muted-foreground text-pretty'>
                {error}. You can try again after 2 hours.
              </p>

              <Button
                variant='link'
                nativeButton={false}
                render={
                  <Link href='/'>
                    <IconArrowLeft className='size-4' /> Go to homepage
                  </Link>
                }
              />
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (isCompleted) {
    const { finalUrl } = report.http

    return (
      <div className='wrapper relative grid max-w-6xl gap-20 pt-14 print:pt-8'>
        <section className='print:hidden'>
          <TOC />
        </section>

        <section className='grid gap-8' aria-label='Overview' id='overview'>
          <div className='mx-auto flex max-w-md flex-col items-center justify-center gap-6'>
            <div className='flex flex-col items-center justify-center gap-4 text-center'>
              <div className='flex items-center justify-center gap-1'>
                <p className='text-sm'>
                  <strong>ID</strong>: {id}
                </p>

                <ButtonCopy size='icon-xs' variant='ghost' className='print:hidden' value={id} />
              </div>
              <h1 className='flex items-center gap-3 text-4xl font-bold lg:text-5xl'>
                <IconCheckCircle className='size-[0.9em] text-emerald-500' /> Scan Completed
              </h1>

              <div className='flex items-center gap-3 text-sm xl:text-base'>
                <Button
                  variant='link'
                  className='text-foreground h-auto px-0 xl:text-base'
                  nativeButton={false}
                  render={
                    <Link
                      href={finalUrl}
                      target='_blank'
                      className='max-w-sm truncate'
                      rel='noopener noreferrer'>
                      {(report.metadata.icons.favicon || report.metadata.icons.appleTouch) && (
                        <img
                          crossOrigin='anonymous'
                          className='size-5 rounded-full'
                          src={
                            report.metadata.icons.favicon ?? report.metadata.icons.appleTouch ?? ''
                          }
                          alt='favicon'
                        />
                      )}
                      {finalUrl} <IconExternalLink className='size-4' />
                    </Link>
                  }
                />
                -
                <Tooltip>
                  <TooltipTrigger>{format(new Date(createdAt), 'PPP')}</TooltipTrigger>
                  <TooltipContent>{formatRelativeTime(createdAt)}</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>

          {/* Screenshot */}
          <div className='bg-muted animate-in fade-in slide-in-from-bottom-10 mx-auto aspect-video w-full max-w-xl border shadow-lg duration-1000 ease-in-out select-none xl:max-w-2xl'>
            <img
              crossOrigin='anonymous'
              src={report.screenshotUrl ?? undefined}
              alt='Website screenshot'
            />
          </div>

          <ShareList scan={scan} />

          {/* General stats */}
          <div className='mt-2 grid grid-cols-2 place-content-center-safe md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'>
            <StatsCard
              title='Scan Duration'
              value={scanDuration}
              description='Total duration of the scan, from the first request until the last check.'
            />

            <StatsCard
              title='Redirects'
              value={report.http.redirectChain.length}
              description='Total number of redirects to get the final response.'
            />

            <StatsCard
              title='TTFB'
              value={report.http.ttfbMs === null ? '—' : formatDuration({ ms: report.http.ttfbMs })}
              description={
                <p>
                  <strong>Time to First Byte</strong>: Wait time before the server starts sending
                  the document.
                </p>
              }
            />
            <StatsCard
              title='Document Size'

              value={formatBytes({
                bytes: report.http.transferSize ?? 0,
              })}
              description={<p>Total transferred bytes of the HTML document.</p>}
            />

            <StatsCard
              title='Total Transferred Size'
              value={formatBytes({ bytes: report.http.totalTransferredBytes })}
              description={<p>All resources bytes sent over the network (wire/compressed).</p>}
            />

            <StatsCard
              title='Total Requests'
              value={report.http.totalRequests}
              description={
                <p>
                  Amount of all the resources of the page.{' '}
                  {report.http.capturedRequestsCount === report.http.totalRequests ? null : (
                    <>
                      <strong>Requests Captured: </strong> {report.http.capturedRequestsCount}
                    </>
                  )}
                </p>
              }
            />
            <StatsCard
              title='Inline CSS Bytes'
              value={formatBytes({ bytes: report.http.inlineCssBytes })}
              description='Amount of bytes of inline CSS styles injected on the page.'
            />
            <StatsCard
              title='Inline JS Bytes'
              value={formatBytes({ bytes: report.http.inlineJsBytes })}
              description='Amount of bytes of inline JavaScript injected on the page.'
            />
            <StatsCard
              title='Failed Requests'
              value={report.http.failedRequests.length + report.http.httpErrors.length}
              description={
                <p>
                  Amount of resources that failed to load. <strong>Failed Requests: </strong>{' '}
                  {report.http.failedRequests.length} + <strong>HTTP Errors:</strong>{' '}
                  {report.http.httpErrors.length}
                </p>
              }
            />

            <StatsCard
              title='Page Errors'
              value={report.http.pageErrors.length}
              description='Amount of errors detected inside the page.'
            />
          </div>
        </section>

        <section className='grid gap-8 print:break-before-page print:pt-8' id='http'>
          <div className='grid gap-2'>
            <SectionTitle title='HTTP' href='http' />
            <p className='text-muted-foreground max-w-prose'>
              How this page responds over the network. Complement it with{' '}
              <a
                href='https://cruxvis.withgoogle.com/#/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                CrUXVis
                <IconExternalLink className='size-4' />
              </a>{' '}
              and
              <a
                href='https://pagespeed.web.dev/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                PageSpeed Insights
                <IconExternalLink className='size-4' />
              </a>{' '}
              for Core Web Vitals and other performance metrics.
            </p>
          </div>
          <HttpChecks httpData={report.http} />
        </section>

        <section className='grid gap-8 print:break-before-page print:pt-8' id='metadata'>
          <div className='grid gap-2'>
            <SectionTitle title='Metadata' href='metadata' />
            <p className='text-muted-foreground max-w-prose'>
              The tags in the page's head that describe it to search engines, browsers and social
              platforms. Complement it with{' '}
              <a
                href='https://pagespeed.web.dev/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                PageSpeed Insights
                <IconExternalLink className='size-4' />
              </a>{' '}
              for creating meta tags, structured data, open graphs, and more.
            </p>
          </div>
          <MetadataChecks metadataData={report.metadata} />

          <div className='mt-4 grid gap-2'>
            <h3 className='text-xl font-bold'>Favicon Preview</h3>
          </div>

          <FaviconPreview
            title={report.metadata.basic.title}
            url={finalUrl}
            icons={report.metadata.icons}
          />

          <div className='mt-4 grid gap-2'>
            <h3 className='text-xl font-bold'>Open Graph Preview</h3>
          </div>

          <OpenGraphLists metadataData={report.metadata} url={finalUrl} />
        </section>
        <section className='grid gap-8 print:break-before-page print:pt-8' id='public-files'>
          <div className='grid gap-2'>
            <SectionTitle title='Public Files' href='public-files' />
            <p className='text-muted-foreground max-w-prose text-pretty'>
              Standard files served at well-known URLs that crawlers, browsers, apps and services
              read automatically to understand how a site behaves.
            </p>
          </div>
          <PublicFiles publicFilesData={report.publicFiles} />
        </section>
        <section className='grid gap-8 print:break-before-page print:pt-8' id='tech-stack'>
          <div className='grid gap-2'>
            <SectionTitle title='Tech Stack' href='tech-stack' />
            <p className='text-muted-foreground max-w-prose'>
              The following technologies and frameworks were detected on the site. <br /> Complement
              it with{' '}
              <a
                href={'https://www.wappalyzer.com/'}
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                Wappalyzer <IconExternalLink className='size-4' />
              </a>{' '}
              for deeper insights.
            </p>
          </div>

          <TechStackSection techStack={report.techStack} />
        </section>
        <section id='style' className='print:break-before-page print:pt-8'>
          <div className='grid gap-2'>
            <SectionTitle title='Style' href='style' />
            <p className='text-muted-foreground max-w-prose'>
              The visual identity the page declares in CSS and its usage.
            </p>
          </div>
          <StyleSection className='mt-12' style={report.style} />
        </section>
        <section id='content' className='print:break-before-page print:pt-8'>
          <div className='grid gap-2'>
            <SectionTitle title='Content' href='content' />
            <p className='text-muted-foreground max-w-prose'>
              Quality checks on the page's content and structure to help readers, assistive
              technology and search engines understand the page. Complement it with{' '}
              <a
                href='https://search.google.com/search-console'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                Search Console
                <IconExternalLink className='size-4' />
              </a>{' '}
              for search engine optimization insights.
            </p>
          </div>
          <Content contentData={report.content} />
        </section>
        <section id='accessibility' className='print:break-before-page print:pt-8'>
          <div className='grid gap-2'>
            <SectionTitle title='Accessibility' href='accessibility' />
            <p className='text-muted-foreground max-w-prose'>
              It finds issues that make the page hard to use with a screen reader, a keyboard or low
              vision, grouped by impact. Complement it with{' '}
              <a
                href='https://www.accessibilitychecker.org/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                Accessibility Checker
                <IconExternalLink className='size-4' />
              </a>{' '}
              for legal compliance.
            </p>
          </div>
          <div className='mt-8 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))]'>
            <StatsCard
              description='Technology used to audit'
              title={'Engine'}
              value={report.accessibility.engine}
            />
            <StatsCard title={'Version'} value={report.accessibility.version} />
            <StatsCard
              title={'Status'}
              value={capitalize({ value: report.accessibility.status })}
            />
          </div>
          <AccessibilityChecks accessibilityData={report.accessibility} />
        </section>
        <section id='security' className='print:break-before-page print:pt-8'>
          <div className='grid gap-2'>
            <SectionTitle title='Security' href='security' />
            <p className='text-muted-foreground max-w-prose'>
              Security signals the page exposes to browsers from the HTTP response headers, HTML
              meta tags, JavaScript code, and the structure of the site. Complement it with{' '}
              <a
                href='https://developer.mozilla.org/en-US/observatory'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                MDN HTTP Observatory
                <IconExternalLink className='size-4' />
              </a>{' '}
              for a deeper analysis.
            </p>
          </div>
          <SecurityChecks securityData={report.security} />
        </section>
        <section id='infrastructure' className='print:break-before-page print:pt-8'>
          <div className='grid gap-2'>
            <SectionTitle title='Infrastructure' href='infrastructure' />
            <p className='text-muted-foreground max-w-prose'>
              Where and how the site is served. Complement it with{' '}
              <a
                href='https://web-check.xyz/check'
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-w-0 items-center gap-2 underline-offset-2 hover:underline'>
                Web Check
                <IconExternalLink className='size-4' />
              </a>{' '}
              for OSINT and security analysis.
            </p>
          </div>
          <InfrastructureChecks infrastructureData={report.infrastructure} />
        </section>

        <div className='-mt-8'>
          <p>
            If you found a bug or incorrect data, please{' '}
            <a
              className='text-primary inline-flex items-center gap-2 font-medium hover:underline'
              target='_blank'
              rel='noopener noreferrer'
              href={COMPANY.repo.issues}>
              open an issue on GitHub <IconExternalLink className='size-4' />
            </a>{' '}
            and we will fix it.
          </p>
        </div>
        <footer className='mt-12 mask-b-from-10% opacity-30 print:hidden'>
          <img
            src={IMAGES.brand.logo.black.svg}
            className='dark:hidden'
            alt={`${COMPANY.name} logo`}
          />
          <img
            src={IMAGES.brand.logo.white.svg}
            className='hidden dark:block'
            alt={`${COMPANY.name} logo`}
          />
        </footer>
      </div>
    )
  }
}
