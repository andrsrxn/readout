'use client'

import { IconChevronDown, IconZip } from '@andrsrxn/icons'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { formatBytes } from '@/utils/bytes'

const MAX_RESOURCE_RENDERED_AMOUNT = 3

interface LargestResource {
  name: string
  transferSize: number | null
}

function ResourceRow({ resource }: { resource: LargestResource }) {
  const { name, transferSize } = resource

  return (
    <div className='bg-card relative flex flex-wrap justify-between gap-2 border p-4 transition-colors duration-300'>
      <span className='line-clamp-2 grid gap-2 font-medium'>{name}</span>

      <div className='flex shrink-0 flex-wrap items-center gap-4'>
        <Tooltip>
          <TooltipTrigger>
            <span className='flex items-center gap-2 tabular-nums'>
              <IconZip className='text-muted-foreground size-4' />
              {transferSize !== null && transferSize > 0
                ? formatBytes({ bytes: transferSize })
                : '—'}
            </span>
          </TooltipTrigger>
          <TooltipContent>Transferred Size (wire + headers)</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

export function LargestResourcesList({ resources }: { resources: LargestResource[] }) {
  const [open, setOpen] = useState(false)

  const initialResources = resources.slice(0, MAX_RESOURCE_RENDERED_AMOUNT)
  const extraResources = resources.slice(MAX_RESOURCE_RENDERED_AMOUNT)

  return (
    <div className='mt-4 grid'>
      {initialResources.map(resource => (
        <ResourceRow key={resource.name} resource={resource} />
      ))}

      {extraResources.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen} className='relative grid'>
          <CollapsibleContent className='grid'>
            {extraResources.map(resource => (
              <ResourceRow key={resource.name} resource={resource} />
            ))}
          </CollapsibleContent>

          <CollapsibleTrigger
            render={
              <Button
                type='button'
                variant='secondary'
                className='sticky bottom-4 mt-4 w-fit gap-1.5 justify-self-center print:hidden'
              />
            }>
            {open ? 'Show less' : `Show all (${resources.length - MAX_RESOURCE_RENDERED_AMOUNT})`}
            <IconChevronDown
              aria-hidden='true'
              className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </CollapsibleTrigger>
        </Collapsible>
      )}
    </div>
  )
}
