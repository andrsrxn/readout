import type { ReactNode } from 'react'
import type { JSX } from 'react/jsx-runtime'

export const CheckerCard = ({
  title,
  value,
  description,
  children,
}: {
  title: string | JSX.Element | ReactNode
  value?: string | JSX.Element | ReactNode
  description?: string | JSX.Element | ReactNode
  children?: ReactNode
}) => {
  return (
    <div className='grid gap-2 border p-4'>
      <div className='flex flex-wrap justify-between gap-2'>
        <span className='inline-flex items-center gap-2 font-medium'>{title}</span>

        {value}
      </div>
      {description && (
        <p className='text-muted-foreground max-w-xl text-sm text-pretty xl:max-w-2xl'>
          {description}
        </p>
      )}
      {children}
    </div>
  )
}
