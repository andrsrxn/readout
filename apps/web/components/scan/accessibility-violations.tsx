/** biome-ignore-all lint/suspicious/noArrayIndexKey: won't change */
'use client'

import { IconChevronDown, IconExternalLink } from '@andrsrxn/icons'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { capitalize } from '@/utils/strings'

const MAX_NODES_RENDERED_AMOUNT = 3

export interface AccessibilityNode {
  html?: string | null
  target: string[]
  failureSummary?: string | null
}

export interface AccessibilityViolation {
  id: string | null
  impact: string | null
  description: string | null
  help: string | null
  helpReferenceUrl?: string | null
  nodes: AccessibilityNode[]
}

const formatRuleTitle = (rule: string) =>
  rule
    .split('-')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')

function ViolationNodeRow({ node }: { node: AccessibilityNode }) {
  return (
    <div className='mb-2 grid w-full gap-2 border-b pb-5 last:mb-0 last:border-none last:pb-0'>
      {node.html ? (
        <code className='bg-muted block w-full border p-2 text-xs break-all'>{node.html}</code>
      ) : (
        <div className='flex flex-wrap gap-1.5'>
          {node.target.map(item => (
            <Badge variant='secondary' key={item} className='text-left'>
              {item}
            </Badge>
          ))}
        </div>
      )}
      {node.failureSummary && (
        <p className='text-muted-foreground max-w-4xl text-sm'>{node.failureSummary}</p>
      )}
    </div>
  )
}

function ViolationCard({ violation }: { violation: AccessibilityViolation }) {
  const [open, setOpen] = useState(false)

  const initialNodes = violation.nodes.slice(0, MAX_NODES_RENDERED_AMOUNT)
  const extraNodes = violation.nodes.slice(MAX_NODES_RENDERED_AMOUNT)

  return (
    <div className='bg-card border p-4'>
      <div className='flex items-center gap-2'>
        {violation.id && (
          <span className='text-base font-medium'>{formatRuleTitle(violation.id)}</span>
        )}
        <Badge
          variant={
            violation.impact === 'critical' || violation.impact === 'serious'
              ? 'destructive'
              : 'secondary'
          }>
          {capitalize({ value: violation.impact })}
        </Badge>
      </div>

      <p className='text-muted-foreground mt-2 text-sm'>{violation.description}</p>

      <div className='mt-4 flex flex-wrap items-center gap-2'>
        <p className='flex items-center gap-2 text-sm'>
          <span className='bg-primary size-1.5 shrink-0 rounded-full' />
          {violation.help}.
        </p>
        {violation.helpReferenceUrl && (
          <a
            className='flex items-center gap-1 text-sm font-medium hover:underline'
            target='_blank'
            rel='noopener noreferrer'
            href={violation.helpReferenceUrl}>
            Reference <IconExternalLink className='size-4' />
          </a>
        )}
      </div>

      {violation.nodes.length > 0 && (
        <div className='mt-4 flex flex-col'>
          <div className='flex flex-wrap gap-4'>
            {initialNodes.map((node, idx) => (
              <ViolationNodeRow
                key={`${violation.id}-initial-${idx}-${node.target.join('|')}`}
                node={node}
              />
            ))}
          </div>

          {extraNodes.length > 0 && (
            <Collapsible open={open} onOpenChange={setOpen} className='relative grid'>
              <CollapsibleContent className='flex flex-wrap gap-4 pt-2'>
                {extraNodes.map((node, idx) => (
                  <ViolationNodeRow
                    key={`${violation.id}-extra-${idx + MAX_NODES_RENDERED_AMOUNT}-${node.target.join('|')}`}
                    node={node}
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
                {open
                  ? 'Show less'
                  : `Show all (${violation.nodes.length - MAX_NODES_RENDERED_AMOUNT})`}
                <IconChevronDown
                  aria-hidden='true'
                  className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
              </CollapsibleTrigger>
            </Collapsible>
          )}
        </div>
      )}
    </div>
  )
}

export function AccessibilityViolationsList({
  violations,
}: {
  violations: AccessibilityViolation[]
}) {
  if (violations.length === 0) {
    return null
  }

  return (
    <div className='grid gap-4'>
      {violations.map((violation, i) => (
        <ViolationCard key={`${violation.id}-${i}`} violation={violation} />
      ))}
    </div>
  )
}
