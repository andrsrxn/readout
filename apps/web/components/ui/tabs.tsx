'use client'

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { type RefObject, useEffect, useRef } from 'react'

/**
 * Keeps the active tab centered inside its horizontally scrollable wrapper.
 * It watches `aria-selected`, so it works for controlled, uncontrolled and
 * keyboard-driven selection without touching the Tabs root.
 */
function useCenterActiveTab(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = ref.current
    if (!container) {
      return
    }

    const getActive = () =>
      container.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')

    const center = (behavior: ScrollBehavior) => {
      const tab = getActive()
      if (!tab) {
        return
      }
      const c = container.getBoundingClientRect()
      const t = tab.getBoundingClientRect()
      const left = container.scrollLeft + (t.left - c.left) - (c.width - t.width) / 2
      container.scrollTo({ left, behavior }) // the browser clamps at both ends
    }

    const smooth: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth'

    let last = getActive()
    center('auto') // initial position, no animation

    // Only re-center when the active tab actually changes, so manual scrolling isn't fought.
    const mutations = new MutationObserver(() => {
      const active = getActive()
      if (!active || active === last) {
        return
      }
      last = active
      center(smooth)
    })
    mutations.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-selected'],
    })

    // Container resized (rotation, layout shift): keep the active tab centered.
    const resize = new ResizeObserver(() => center('auto'))
    resize.observe(container)

    return () => {
      mutations.disconnect()
      resize.disconnect()
    }
  }, [ref])
}

function Tabs({ className, orientation = 'horizontal', ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot='tabs'
      data-orientation={orientation}
      className={cn('group/tabs flex gap-2 data-horizontal:flex-col', className)}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  'group/tabs-list inline-flex border w-fit items-center justify-center rounded-none p-1 text-muted-foreground group-data-horizontal/tabs:h-10 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none',
  {
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function TabsList({
  className,
  variant = 'default',
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  useCenterActiveTab(scrollerRef)

  return (
    <div ref={scrollerRef} className='scroll-fade-x [scrollbar-width:none] overflow-x-scroll'>
      <TabsPrimitive.List
        data-slot='tabs-list'
        data-variant={variant}
        className={cn(tabsListVariants({ variant }), className)}
        {...props}
      />
    </div>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot='tabs-trigger'
      className={cn(
        "text-foreground/60 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:text-muted-foreground dark:hover:text-foreground relative inline-flex h-[calc(100%-1px)] w-max shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-none border border-transparent px-2 py-0.5 text-sm font-medium whitespace-nowrap transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start group-data-vertical/tabs:py-[calc(--spacing(1.25))] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        'dark:group-data-[variant=line]/tabs-list:data-active:border-border group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent',
        'data-active:bg-background data-active:border-border data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground opacity-50 hover:opacity-100 data-active:opacity-100',
        'after:bg-foreground after:absolute after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100',
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot='tabs-content'
      className={cn('flex-1 text-sm/relaxed outline-none', className)}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants }
