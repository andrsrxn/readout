import { cn } from 'cn'
import { Favicon } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

export interface PinterestPreviewProps extends PreviewProps {
  /** Show the hover "Save" button. */
  showSave?: boolean
}

/** Pinterest grid pin: image at natural ratio, title and source. Pinterest needs an image (placeholder otherwise). */
export function PinterestPreview({ showSave = true, ...props }: PinterestPreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div className={cn('w-[236px] max-w-full zoom-140 font-sans', props.className)}>
      <div className='relative overflow-hidden rounded-[14px] bg-[#e9e9e9]'>
        {p.image ? (
          <img src={p.image} alt='' loading='lazy' className='block h-auto w-full' />
        ) : (
          <div className='grid aspect-[2/3] place-items-center px-4 text-center text-sm text-[#767676]'>
            {p.hostname}
          </div>
        )}
        {showSave && (
          <span className='absolute top-2 right-2 rounded-[16px] bg-[#e60023] px-4 py-2.5 text-base leading-4 font-semibold text-white'>
            Save
          </span>
        )}
      </div>
      <div className='px-1 pt-2'>
        <p className='text-foreground line-clamp-2 text-sm leading-[18px] font-semibold'>
          {p.title}
        </p>
        <div className='mt-1 flex items-center gap-1.5'>
          <Favicon src={p.favicon} className='h-5 w-5 rounded-full' />
          <span className='truncate text-xs leading-4 text-[#5f5f5f]'>{p.hostname}</span>
        </div>
      </div>
    </div>
  )
}
