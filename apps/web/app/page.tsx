import {
  IconCheckCircle,
  IconExternalLink,
  IconFileContent,
  IconImageScan,
  IconInfo,
  IconQueue,
  IconRanking,
  IconShare,
  IconTimeline,
  IconWarningDiamond,
} from '@andrsrxn/icons'
import { COMPANY } from '@readout/constants/company'
import { IMAGES } from '@readout/constants/media'
import { GradientASCII } from '@/components/animated/gradient'
import { UrlInput } from '@/components/shared/url-input'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export default function Home() {
  return (
    <main>
      <div className='relative flex h-dvh w-full flex-col items-center gap-4 overflow-hidden'>
        <div
          className='pointer-events-none absolute top-0 left-0 z-10 h-dvh w-full select-none'
          aria-hidden>
          <GradientASCII className='translate-y-45 rotate-180 lg:translate-y-55' />
        </div>
        <header>
          <div className='wrapper animate-in fade-in relative mt-[20%] flex w-full flex-col items-center justify-center gap-3 py-8 text-center duration-1000 ease-in-out lg:mt-[18%]'>
            <img
              src={IMAGES.brand.logo.black.svg}
              alt={`${COMPANY.name} logo`}
              className='w-32 md:w-40 xl:w-50 dark:hidden'
            />
            <img
              src={IMAGES.brand.logo.white.svg}
              alt={`${COMPANY.name} logo`}
              className='hidden w-32 md:w-40 xl:w-50 dark:block'
            />
            <h1 className='mt-4 text-3xl font-bold md:text-4xl xl:text-5xl'>{COMPANY.tagline}</h1>
            <p className='text-muted-foreground max-w-sm text-base text-pretty md:max-w-lg md:text-lg'>
              Enter a URL to {COMPANY.description}
            </p>
            <div className='wrapper mt-4 max-w-sm'>
              <UrlInput />
              <div className='mt-6 flex justify-center gap-2 px-4'>
                <IconInfo className='text-muted-foreground mt-0.5 size-3.5' />
                <p className='text-muted-foreground text-left text-xs text-pretty xl:text-sm'>
                  You get 2 free analysis per day. The result will be available for 24 hours.
                  <Dialog>
                    <DialogTrigger
                      render={
                        <Button variant={'link'} size={'xs'} className={'h-auto'}>
                          See all the features
                        </Button>
                      }
                    />
                    <DialogContent className={'sm:max-w-md'}>
                      <DialogHeader>
                        <DialogTitle>Features</DialogTitle>
                        <DialogDescription>
                          The scan process uses{' '}
                          <code className='bg-secondary px-1 py-px'>Playwright</code>,{' '}
                          <code className='bg-secondary px-1 py-px'>Chromium</code>,{' '}
                          <code className='bg-secondary px-1 py-px'>Axe</code>, and custom
                          validators for getting its data.
                        </DialogDescription>
                      </DialogHeader>
                      <div>
                        <ul className='[&_svg]:text-muted-foreground grid gap-3 text-pretty [&_li]:flex [&_li]:items-start [&_li]:gap-3 [&_svg]:size-5'>
                          <li>
                            <IconFileContent /> The scan respect robots.txt rules, it won't proceed
                            if the path is blocked.
                          </li>
                          <li>
                            <IconQueue />
                            If the queue is busy, your scan will start automatically when a slot is
                            available.
                          </li>
                          <li>
                            <IconTimeline />
                            Get real-time updates about the scan progress.
                          </li>
                          <li>
                            <IconShare />
                            Sharable results with unique links.
                          </li>
                          <li>
                            <IconExternalLink />
                            Recommendations and references for best practices.
                          </li>
                          <li>
                            <IconImageScan />
                            Real Open Graph and favicon previews for most website cards.
                          </li>
                          <li>
                            <IconWarningDiamond />
                            If the scan fails, you can try again after 2 hours.
                          </li>
                          <li>
                            <IconCheckCircle />
                            If the scan succeeds, the result will be available for 24 hours.
                          </li>
                          <li>
                            <IconRanking />
                            We don't provide any score or ranking, only the analysis, so you can do
                            the judgement.
                          </li>
                        </ul>
                        <p className='text-muted-foreground mt-6'>
                          Due to free limits, you can only make 2 scans per day.
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                </p>
              </div>
            </div>
          </div>
        </header>
      </div>
    </main>
  )
}
