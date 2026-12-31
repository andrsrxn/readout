'use client'

import {
  IconAbTest,
  IconAd,
  IconAnalytics,
  IconBuild,
  IconCloud,
  IconCode,
  IconCookie,
  IconCreditCard,
  IconHeadset,
  IconLayout,
  IconMap,
  IconPlayCircle,
  IconServer,
  IconShoppingCart,
  IconTag,
  IconTemplate,
  IconTerminalSquare,
  IconTextSize,
} from '@andrsrxn/icons'
import type { Icon } from '@andrsrxn/icons/types'
import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { TECH_ICONS } from '@/constants/tech-icons'

// One icon + label per category (keys match your techStack response)
const TECH_CATEGORIES: Record<string, { label: string; icon: Icon }> = {
  cms: { label: 'CMS', icon: IconBuild },
  frameworksAndLibraries: { label: 'Frameworks and libraries', icon: IconCode },
  uiFrameworks: { label: 'UI frameworks', icon: IconLayout },
  hostingAndCdn: { label: 'Hosting and CDN', icon: IconCloud },
  webServers: { label: 'Web servers', icon: IconServer },
  abTesting: { label: 'A/B testing', icon: IconAbTest },
  languagesAndRuntimes: { label: 'Languages and runtimes', icon: IconTerminalSquare },
  analytics: { label: 'Analytics', icon: IconAnalytics },
  tagManagers: { label: 'Tag managers', icon: IconTag },
  advertising: { label: 'Advertising', icon: IconAd },
  consentManagers: { label: 'Consent managers', icon: IconCookie },
  ecommerce: { label: 'Ecommerce', icon: IconShoppingCart },
  payments: { label: 'Payments', icon: IconCreditCard },
  chatAndSupport: { label: 'Chat and support', icon: IconHeadset },
  fontProviders: { label: 'Font providers', icon: IconTextSize },
  maps: { label: 'Maps', icon: IconMap },
  videoPlayers: { label: 'Video players', icon: IconPlayCircle },
}

export function TechStackSection({ techStack }: { techStack: Record<string, string[]> }) {
  const [showAllCategories, setShowAllCategories] = useState(false)

  const entries = Object.entries(TECH_CATEGORIES).map(([key, meta]) => ({
    key,
    ...meta,
    techs: techStack[key] ?? [],
  }))

  const totalCategories = entries.length
  const visibleEntries = showAllCategories
    ? entries
    : entries.filter(entry => entry.techs.length > 0)

  return (
    <div className='grid gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <label className='flex cursor-pointer items-center gap-2 text-sm select-none'>
          <Checkbox
            checked={showAllCategories}
            onCheckedChange={e => setShowAllCategories(e)}
            className='bg-card border'
          />
          <span>
            Show all categories <span className='text-muted-foreground'>({totalCategories})</span>
          </span>
        </label>
      </div>

      {visibleEntries.length === 0 ? (
        <p className='text-muted-foreground text-sm'>No technologies detected.</p>
      ) : (
        <div className='grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] content-start'>
          {visibleEntries.map(({ key, label, icon: CategoryIcon, techs }) => (
            <div
              key={key}
              className='hover:bg-card group grid min-h-32 content-start gap-2 border p-4 transition ease-in-out hover:scale-103'>
              <h3 className='flex gap-3 text-xl font-semibold'>
                <CategoryIcon className='text-muted-foreground mt-1 size-5' />
                {label}
              </h3>

              {techs.length === 0 ? (
                <p className='text-muted-foreground text-sm'>
                  <span aria-hidden='true'>—</span>
                  <span className='sr-only'>None detected</span>
                </p>
              ) : (
                <ul className='flex flex-wrap gap-2'>
                  {techs.map(name => {
                    const path = TECH_ICONS[name]

                    return (
                      <li
                        key={name}
                        className='bg-card group-hover:bg-muted flex min-w-0 items-center gap-2 border px-2.5 py-1.5 text-sm transition-colors'>
                        {path ? (
                          <svg
                            viewBox='0 0 24 24'
                            fill='currentColor'
                            aria-hidden='true'
                            className='text-primary size-6 shrink-0'>
                            <path d={path} />
                          </svg>
                        ) : (
                          <IconTemplate className='text-muted-foreground size-4' />
                        )}
                        <span className='truncate font-medium'>{name}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
