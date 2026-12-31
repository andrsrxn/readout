/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: allowed */

import type { ScanReport } from '@readout/constants/scan'
import { IconBluesky } from '@/components/icons/bluesky'
import { IconDiscord } from '@/components/icons/discord'
import { IconFacebook } from '@/components/icons/facebook'
import { IconGoogle } from '@/components/icons/google'
import { IconIMessage } from '@/components/icons/imessage'
import { IconInstagram } from '@/components/icons/instagram'
import { IconLinkedIn } from '@/components/icons/linked-in'
import { IconPinterest } from '@/components/icons/pinterest'
import { IconSlack } from '@/components/icons/slack'
import { IconTelegram } from '@/components/icons/telegram'
import { IconTwitter } from '@/components/icons/twitter'
import { IconWhatsApp } from '@/components/icons/whatsapp'
import { BlueskyPreview } from '@/components/scan/preview/bluesky'
import { DiscordPreview } from '@/components/scan/preview/discord'
import { FacebookPreview } from '@/components/scan/preview/facebook'
import { PreviewCell } from '@/components/scan/preview/favicon'
import { GoogleSearchPreview } from '@/components/scan/preview/google'
import { IMessagePreview } from '@/components/scan/preview/imessage'
import { InstagramDmPreview } from '@/components/scan/preview/instagram'
import { LinkedInPreview } from '@/components/scan/preview/linked-in'
import { PinterestPreview } from '@/components/scan/preview/pinterest'
import { SlackPreview } from '@/components/scan/preview/slack'
import { TelegramPreview } from '@/components/scan/preview/telegram'
import { TwitterPreview } from '@/components/scan/preview/twitter'
import { WhatsAppPreview } from '@/components/scan/preview/whatsapp'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const OpenGraphLists = ({
  url,
  metadataData,
}: {
  url: string
  metadataData: ScanReport['metadata']
}) => {
  const shared = {
    basic: metadataData.basic,
    openGraph: metadataData.openGraph,
    twitter: metadataData.twitter,
    icons: metadataData.icons,
  } as const

  return (
    <Tabs defaultValue='Facebook' className='gap-6'>
      <TabsList className='w-max gap-4'>
        <TabsTrigger aria-label='Facebook' value='Facebook'>
          <IconFacebook className='size-5.5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Twitter' value='Twitter'>
          <IconTwitter className='size-4.5 fill-black dark:fill-white' />
        </TabsTrigger>
        <TabsTrigger aria-label='LinkedIn' value='LinkedIn'>
          <IconLinkedIn className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='WhatsApp' value='WhatsApp'>
          <IconWhatsApp className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Google' value='Google'>
          <IconGoogle className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Slack' value='Slack'>
          <IconSlack className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Discord' value='Discord'>
          <IconDiscord className='size-6' />
        </TabsTrigger>
        <TabsTrigger aria-label='Pinterest' value='Pinterest'>
          <IconPinterest className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Instagram' value='Instagram'>
          <IconInstagram className='size-5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Telegram' value='Telegram'>
          <IconTelegram className='size-5.5' />
        </TabsTrigger>
        <TabsTrigger aria-label='iMessage' value='iMessage'>
          <IconIMessage className='size-5.5' />
        </TabsTrigger>
        <TabsTrigger aria-label='Bluesky' value='Bluesky'>
          <IconBluesky className='size-5' />
        </TabsTrigger>
      </TabsList>

      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Facebook'>
        <PreviewCell>
          <FacebookPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Instagram'>
        <PreviewCell>
          <InstagramDmPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
            sent
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='WhatsApp'>
        <PreviewCell>
          <WhatsAppPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='LinkedIn'>
        <PreviewCell>
          <LinkedInPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Discord'>
        <PreviewCell>
          <DiscordPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Pinterest'>
        <PreviewCell>
          <PinterestPreview metadata={shared} url={url} />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Slack'>
        <PreviewCell>
          <SlackPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Twitter'>
        <PreviewCell>
          <TwitterPreview
            card={metadataData.twitter.card ?? 'summary_large_image'}
            metadata={shared}
            url={url}
            video={
              metadataData.twitter.playerUrl
                ? {
                    url: metadataData.twitter.playerUrl,
                    height: metadataData.twitter.playerHeight,
                    width: metadataData.twitter.playerWidth,
                  }
                : null
            }
          />
        </PreviewCell>
      </TabsContent>

      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Google'>
        <PreviewCell>
          <GoogleSearchPreview metadata={shared} url={url} />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='iMessage'>
        <PreviewCell>
          <IMessagePreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Telegram'>
        <PreviewCell>
          <TelegramPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
      <TabsContent
        className='animate-in fade-in slide-in-from-bottom-10 flex w-full justify-start duration-300 ease-in-out'
        value='Bluesky'>
        <PreviewCell>
          <BlueskyPreview
            metadata={shared}
            url={url}
            video={
              metadataData.openGraph.videoUrl ? { url: metadataData.openGraph.videoUrl } : null
            }
          />
        </PreviewCell>
      </TabsContent>
    </Tabs>
  )
}
