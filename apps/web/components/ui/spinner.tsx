import { IconSpinner } from '@andrsrxn/icons'
import { cn } from 'cn'
import type { ComponentProps } from 'react'

function Spinner({ className, ...props }: ComponentProps<'svg'>) {
  return (
    <IconSpinner
      data-slot='spinner'
      role='status'
      aria-label='Loading'
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
