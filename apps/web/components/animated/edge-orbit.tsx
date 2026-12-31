'use client'
import { Ascii, type AsciiProps } from 'ascii.rest/react'
// biome-ignore lint/performance/noNamespaceImport: necessary
import * as edgeOrbit from '@/components/ascii/pieces/edge-orbit'

export const EdgeOrbit = ({ className, ...props }: Omit<AsciiProps, 'piece'>) => {
  return <Ascii className={`aspect-video ${className}`} piece={edgeOrbit} {...props} />
}
