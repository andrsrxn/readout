'use client'

import { IconChevronDown } from '@andrsrxn/icons'
import { useState } from 'react'
import { ButtonCopy } from '@/components/shared/button-copy'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { formatRuleTitle } from '@/utils/strings'

const MAX_ITEMS_RENDERED_AMOUNT = 6

export interface MisusedElementItem {
  id: string | null
  tag: string
  dataSlot: string | null
  html: string | null
}

export interface StructuralHtmlCheckMeta {
  id: string
  description: string
}

export type MisusedEntry = [string, MisusedElementItem[]]

function MisusedElementCard({
  item,
  rule,
  index,
}: {
  item: MisusedElementItem
  rule: string
  index: number
}) {
  return (
    <div
      key={`${rule}-${item.tag}-${item.id ?? index}`}
      className='bg-card relative flex flex-col gap-1.5 border p-4 text-sm'>
      <div className='flex items-center gap-2 pr-8'>
        <code className='font-mono text-xs font-medium'>&lt;{item.tag}&gt;</code>
        {(item.id || item.dataSlot) && (
          <div className='text-muted-foreground flex flex-wrap gap-2 text-xs'>
            {item.id && <span>#{item.id}</span>}
            {item.dataSlot && <span>slot={item.dataSlot}</span>}
          </div>
        )}
      </div>

      <ButtonCopy
        value={item.html ?? item.id ?? item.tag}
        className='absolute top-2 right-4'
        size='icon-sm'
      />

      {item.html && (
        <div className='bg-muted mt-2 overflow-hidden rounded-sm p-2'>
          <code className='line-clamp-3 font-mono text-xs'>{item.html}</code>
        </div>
      )}
    </div>
  )
}

function MisusedRuleSection({
  rule,
  items,
  checks,
}: {
  rule: string
  items: MisusedElementItem[]
  checks: readonly StructuralHtmlCheckMeta[]
}) {
  const [open, setOpen] = useState(false)

  const check = checks.find(entry => entry.id === rule)
  const initialItems = items.slice(0, MAX_ITEMS_RENDERED_AMOUNT)
  const extraItems = items.slice(MAX_ITEMS_RENDERED_AMOUNT)

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex flex-col gap-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <span className='text-base font-medium'>{formatRuleTitle(rule)}</span>
          <Badge variant='secondary'>
            {items.length} {items.length === 1 ? 'element' : 'elements'}
          </Badge>
        </div>
        {check?.description && <p className='text-muted-foreground text-sm'>{check.description}</p>}
      </div>

      <div className='mt-2 grid gap-4 sm:grid-cols-2'>
        {initialItems.map((item, idx) => (
          <MisusedElementCard
            key={`${rule}-${item.tag}-${item.id ?? idx}`}
            item={item}
            rule={rule}
            index={idx}
          />
        ))}
      </div>

      {extraItems.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen} className='relative grid'>
          <CollapsibleContent className='grid gap-4 pt-4 sm:grid-cols-2'>
            {extraItems.map((item, idx) => (
              <MisusedElementCard
                key={`${rule}-${item.tag}-${item.id ?? idx + MAX_ITEMS_RENDERED_AMOUNT}`}
                item={item}
                rule={rule}
                index={idx + MAX_ITEMS_RENDERED_AMOUNT}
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
            {open ? 'Show less' : `Show all (${items.length - MAX_ITEMS_RENDERED_AMOUNT})`}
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

export function MisusedElementsList({
  entries,
  checks,
}: {
  entries: MisusedEntry[]
  checks: readonly StructuralHtmlCheckMeta[]
}) {
  if (entries.length === 0) {
    return null
  }

  return (
    <div className='mt-4 flex flex-col gap-4'>
      {entries.map(([rule, items]) => (
        <MisusedRuleSection key={rule} rule={rule} items={items} checks={checks} />
      ))}
    </div>
  )
}
