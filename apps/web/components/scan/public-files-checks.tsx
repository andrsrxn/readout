import {
  IconAd,
  IconBrackets,
  IconCheckCircle,
  IconDevicePhone,
  IconExternalLink,
  IconFile,
  IconKey,
  IconLink,
  IconRobot,
  IconRss,
  IconSearch,
  IconShieldLock,
  IconSparkles,
  IconTrafficCone,
  IconUsers,
  IconWarningTriangle,
} from '@andrsrxn/icons'
import type { Icon } from '@andrsrxn/icons/types'
import { PUBLIC_FILE_CANDIDATES, type ScanReport } from '@readout/constants/scan'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const PUBLIC_FILE_ICON: Record<(typeof PUBLIC_FILE_CANDIDATES)[number]['name'], Icon> = {
  Security: IconShieldLock,
  Robots: IconRobot,
  Manifest: IconBrackets,
  Assetlinks: IconLink,
  'Apple App Site Association': IconDevicePhone,
  Ads: IconAd,
  'App ads': IconAd,
  OpenSearch: IconSearch,
  LLMs: IconSparkles,
  Humans: IconUsers,
  Feed: IconRss,
  'Change Password': IconKey,
  'Traffic Advice': IconTrafficCone,
}

export const PublicFiles = ({
  publicFilesData,
}: {
  publicFilesData: ScanReport['publicFiles']
}) => {
  return (
    <div className='relative grid min-w-0 gap-x-6 gap-y-10 lg:grid-cols-2'>
      {(
        [
          { id: 1, title: 'Current Found', files: publicFilesData.existing },
          { id: 2, title: 'Missing but Recommended', files: publicFilesData.missing },
        ] as const
      ).map(({ id, title, files }) => (
        <div key={id} className={cn('flex flex-col gap-4')}>
          <h3 className='flex items-center gap-2 text-xl font-semibold'>
            {id === 1 ? (
              <IconCheckCircle className='size-5 text-emerald-500' />
            ) : (
              <IconWarningTriangle className='size-5 text-amber-500' />
            )}
            {title}
          </h3>

          <div className='flex h-max flex-col'>
            {files.map(name => {
              // match by name; unknown names still render (name only)
              const file = PUBLIC_FILE_CANDIDATES.find(candidate => candidate.name === name)
              const Icon = file ? PUBLIC_FILE_ICON[file.name] : IconFile

              return (
                <div key={name} className='bg-card flex items-start gap-2 border p-4'>
                  <Icon className='text-muted-foreground mt-0.5 size-5 shrink-0' />

                  <div className='grid min-w-0 flex-1 gap-0.5'>
                    <span className='inline-flex min-w-0 items-center gap-2 font-medium'>
                      {name} {id === 2 && <Badge variant='secondary'>{file?.paths[0]}</Badge>}
                    </span>

                    <div className='flex min-w-0 items-center justify-between gap-4'>
                      {file?.description && (
                        <span className='text-muted-foreground min-w-0 flex-1 text-sm'>
                          {file.description}
                        </span>
                      )}

                      {file?.reference && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <a
                                href={file.reference}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='text-muted-foreground hover:text-foreground flex min-w-0 shrink items-center gap-2 text-sm underline-offset-2 hover:underline'
                              />
                            }>
                            <span className='truncate'>{new URL(file.reference).hostname}</span>
                            <IconExternalLink className='size-4 shrink-0' />
                          </TooltipTrigger>
                          <TooltipContent>Reference Source</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
