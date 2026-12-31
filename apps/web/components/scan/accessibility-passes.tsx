'use client'

import { IconChevronDown } from '@andrsrxn/icons'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

const MAX_PASSES_RENDERED_AMOUNT = 6

export interface AccessibilityPass {
  id?: string | null
  description: string | null
}

const formatRuleTitle = (rule: string) =>
  rule
    .split('-')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')

function PassCard({ pass }: { pass: AccessibilityPass }) {
  return (
    <div className='bg-card flex flex-wrap items-center gap-2 border p-4'>
      <div className='flex items-center gap-2'>
        {pass.id && <span className='text-base font-medium'>{formatRuleTitle(pass.id)}:</span>}
      </div>
      <p className='text-muted-foreground text-sm'>{pass.description}</p>
    </div>
  )
}

export function AccessibilityPassesList({ passes }: { passes: AccessibilityPass[] }) {
  const [open, setOpen] = useState(false)

  if (passes.length === 0) {
    return null
  }

  const initialPasses = passes.slice(0, MAX_PASSES_RENDERED_AMOUNT)
  const extraPasses = passes.slice(MAX_PASSES_RENDERED_AMOUNT)

  return (
    <div className='grid'>
      {initialPasses.map((pass, i) => (
        <PassCard key={pass.id ?? `initial-${i}`} pass={pass} />
      ))}

      {extraPasses.length > 0 && (
        <Collapsible open={open} onOpenChange={setOpen} className='relative grid'>
          <CollapsibleContent className='grid'>
            {extraPasses.map((pass, i) => (
              <PassCard key={pass.id ?? `extra-${i + MAX_PASSES_RENDERED_AMOUNT}`} pass={pass} />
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
            {open ? 'Show less' : `Show all (${passes.length - MAX_PASSES_RENDERED_AMOUNT})`}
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
