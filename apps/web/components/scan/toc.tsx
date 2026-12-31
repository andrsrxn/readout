/** biome-ignore-all lint/a11y/useValidAnchor: needs to go to href */
'use client'

import { IconArrowRight, IconTextQuote } from '@andrsrxn/icons'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

export const TOC = () => {
  const [open, setOpen] = useState(false)

  const close = () => setOpen(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <DialogTrigger
              className='fixed right-6 bottom-6 z-20'
              aria-label='Table of contents'
              render={<Button size='icon-lg' />}>
              <IconTextQuote />
            </DialogTrigger>
          }
        />
        <TooltipContent>Table of Content</TooltipContent>
      </Tooltip>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Table of contents</DialogTitle>
          <DialogDescription className='sr-only'>
            Links to each section of the report.
          </DialogDescription>
        </DialogHeader>
        <div>
          <ul className='grid'>
            <li>
              <a
                onClick={close}
                href='#overview'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Overview{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#http'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                HTTP{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#metadata'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Metadata{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#public-files'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Public Files{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#tech-stack'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Tech Stack{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#style'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Style{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#content'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Content{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#accessibility'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Accessibility{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#security'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Security{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
            <li>
              <a
                onClick={close}
                href='#infrastructure'
                className='hover:bg-primary/10 focus-visible:bg-primary/10 group hover:text-primary focus-visible:text-primary flex items-center justify-between gap-1 p-2 font-medium'>
                Infrastructure{' '}
                <IconArrowRight className='group-hover:text-primary text-muted-foreground size-4' />
              </a>
            </li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}
