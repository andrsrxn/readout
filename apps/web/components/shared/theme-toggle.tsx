'use client'

import { IconDarkMode } from '@andrsrxn/icons'
import { useTheme } from '@teispace/next-themes'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'

export const ThemeToggle = ({ className }: { className?: string }) => {
  const { setTheme } = useTheme()

  const handleClick = () => {
    setTheme(theme => (theme === 'dark' ? 'light' : 'dark'))
  }
  return (
    <Button
      variant='secondary'
      aria-label='Toggle app theme'
      title='Toggle app theme'
      size='icon-lg'
      className={cn(className, 'group')}
      onClick={handleClick}>
      <IconDarkMode className='transition-transform dark:rotate-180' />
    </Button>
  )
}
