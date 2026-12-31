'use client'

import { IconPrinter } from '@andrsrxn/icons'
import type { Scan } from '@readout/constants/scan'
import { useTheme } from '@teispace/next-themes'
import { cn } from 'cn'
import { type ComponentProps, useEffect, useState } from 'react'
import { ButtonCopy } from '@/components/shared/button-copy'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'

export const ShareList = ({
  className,
  scan,
  ...props
}: { scan: Scan } & ComponentProps<'div'>) => {
  const [url, setUrl] = useState('')
  const { setTheme } = useTheme()

  useEffect(() => {
    setUrl(window.location.href)
  }, [])

  const handlePrint = () => {
    setTheme('light')
    window.print()
  }

  return (
    <div
      className={cn('flex w-full items-center justify-center print:hidden', className)}
      {...props}>
      <ButtonGroup>
        <ButtonCopy showLabel label='Copy URL' value={url} variant='secondary' size='default' />
        <ButtonCopy
          showLabel
          label='Copy JSON'
          value={JSON.stringify(scan, null, 0)}
          variant='secondary'
          size='default'
        />
        <Button variant='secondary' onClick={handlePrint}>
          <IconPrinter /> Print Page
        </Button>
      </ButtonGroup>
    </div>
  )
}
