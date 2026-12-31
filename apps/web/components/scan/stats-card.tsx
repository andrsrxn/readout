import { IconInfo } from '@andrsrxn/icons'
import type { ReactNode } from 'react'
import type { JSX } from 'react/jsx-runtime'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export const StatsCard = ({
  title,
  value,
  description,
}: {
  title: string
  value: string | JSX.Element | ReactNode
  description?: string | JSX.Element | ReactNode
}) => {
  return (
    <div className='hover:bg-card flex flex-col gap-2 border p-4 transition hover:scale-102 hover:shadow-lg'>
      <span className='text-muted-foreground inline-flex items-center gap-1 text-sm font-medium'>
        {title}
        {description && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button size='icon-sm' variant='ghost' className='print:hidden'>
                  <IconInfo />
                </Button>
              }
            />
            <TooltipContent>{description}</TooltipContent>
          </Tooltip>
        )}
      </span>
      <span className='line-clamp-1 text-3xl font-bold tabular-nums'>{value}</span>
    </div>
  )
}
