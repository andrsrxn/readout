import { Mona_Sans, Roboto_Mono } from 'next/font/google'

export const fontSans = Mona_Sans({
  variable: '--font-mona-sans',
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
  preload: true,
  style: 'normal',
})

export const fontMono = Roboto_Mono({
  variable: '--font-roboto-mono',
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
  preload: true,
  style: 'normal',
})
