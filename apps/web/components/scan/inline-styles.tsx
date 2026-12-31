/** biome-ignore-all lint/suspicious/noArrayIndexKey: won't change */
'use client'

import { IconChevronDown } from '@andrsrxn/icons'
import { useState } from 'react'
import { ButtonCopy } from '@/components/shared/button-copy'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

const REGEX_WHITESPACE = /\s+/u
const MAX_INLINE_STYLES_RENDERED_AMOUNT = 6

export interface InlineStyleTarget {
  tag: string
  id: string | null
  class: string | null
  dataSlot: string | null
}

export interface InlineStyleEntry {
  value: string
  target: InlineStyleTarget
}

function InlineStyleCard({ entry, index }: { entry: InlineStyleEntry; index: number }) {
  const { tag, id, class: className, dataSlot } = entry.target
  const selectorHint = [
    tag,
    id ? `#${id}` : null,
    className ? `.${className.trim().split(REGEX_WHITESPACE).join('.')}` : null,
  ]
    .filter(Boolean)
    .join('')

  return (
    <div
      key={`${selectorHint}-${index}`}
      className='bg-card relative flex flex-col gap-4 border p-4 text-sm'>
      <div className='flex items-center justify-between gap-2'>
        <code className='max-w-[90%] truncate font-mono text-xs font-medium'>{selectorHint}</code>
        {dataSlot && <Badge variant='secondary'>slot={dataSlot}</Badge>}
      </div>
      <code className='bg-muted line-clamp-2 px-2 py-1 font-mono text-xs break-all'>
        {entry.value}
      </code>
      <ButtonCopy value={selectorHint} className='absolute top-2 right-4' />
    </div>
  )
}

export function InlineStylesList({ styles }: { styles: InlineStyleEntry[] }) {
  const [open, setOpen] = useState(false)

  if (styles.length === 0) {
    return null
  }

  const initialStyles = styles.slice(0, MAX_INLINE_STYLES_RENDERED_AMOUNT)
  const extraStyles = styles.slice(MAX_INLINE_STYLES_RENDERED_AMOUNT)

  return (
    <div className='mt-2 flex flex-col gap-2'>
      <div className='grid gap-2 sm:grid-cols-2'>
        {initialStyles.map((entry, idx) => (
          <InlineStyleCard
            key={`initial-${entry.target.tag}-${entry.target.id ?? ''}-${idx}`}
            entry={entry}
            index={idx}
          />
        ))}
      </div>

      {extraStyles.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen} className='relative grid'>
          <CollapsibleContent className='grid gap-2 pt-2 sm:grid-cols-2'>
            {extraStyles.map((entry, idx) => (
              <InlineStyleCard
                key={`extra-${entry.target.tag}-${entry.target.id ?? ''}-${idx + MAX_INLINE_STYLES_RENDERED_AMOUNT}`}
                entry={entry}
                index={idx + MAX_INLINE_STYLES_RENDERED_AMOUNT}
              />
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
            {open ? 'Show less' : `Show all (${styles.length - MAX_INLINE_STYLES_RENDERED_AMOUNT})`}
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
