'use client'

import { IconCheck, IconCopy, IconWarningCircle } from '@andrsrxn/icons'
import { cn } from 'cn'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCopyToClipboard } from 'react-use'
import { Button, type ButtonProps } from '@/components/ui/button'

type CopyStatus = 'idle' | 'copied' | 'error'

export interface ButtonCopyProps extends Omit<ButtonProps, 'value' | 'onClick' | 'children'> {
  /** Text to copy (or a lazy getter for large payloads like JSON reports). */
  value: string | (() => string)
  /** Accessible label for the idle state. */
  label?: string
  /** Accessible / visible label after a successful copy. */
  copiedLabel?: string
  /** Duration in ms before returning to idle. */
  resetDelayMs?: number
  /** Show text next to the icon (defaults to icon-only). */
  showLabel?: boolean
  onCopySuccess?: (value: string) => void
  onCopyError?: (error: unknown) => void
}

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
export function ButtonCopy({
  value,
  label = 'Copy to clipboard',
  copiedLabel = 'Copied',
  resetDelayMs = 1800,
  showLabel = false,
  className,
  variant = 'outline',
  size = 'icon',
  onCopySuccess,
  onCopyError,
  ...props
}: ButtonCopyProps) {
  const [, copyToClipboard] = useCopyToClipboard()
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearResetTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  useEffect(() => clearResetTimer, [clearResetTimer])

  const handleCopy = useCallback(() => {
    const text = typeof value === 'function' ? value() : value
    clearResetTimer()

    try {
      copyToClipboard(text)

      // react-use's hook does not expose async rejection reliably, so verify
      // when available and fall back to a brief error state if denied.
      const verifyWrite = async () => {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
        }
        setStatus('copied')
        onCopySuccess?.(text)
      }

      verifyWrite()
        .catch((err: unknown) => {
          setStatus('error')
          onCopyError?.(err)
        })
        .finally(() => {
          timeoutRef.current = setTimeout(() => {
            setStatus('idle')
          }, resetDelayMs)
        })
    } catch (err) {
      setStatus('error')
      onCopyError?.(err)
      timeoutRef.current = setTimeout(() => {
        setStatus('idle')
      }, resetDelayMs)
    }
  }, [clearResetTimer, copyToClipboard, onCopyError, onCopySuccess, resetDelayMs, value])

  const ariaLabel =
    status === 'copied' ? copiedLabel : status === 'error' ? 'Failed to copy' : label

  const effectiveSize = showLabel && size === 'icon' ? 'sm' : size

  return (
    <Button
      type='button'
      variant={variant}
      size={effectiveSize}
      aria-label={ariaLabel}
      aria-pressed={status === 'copied'}
      data-state={status}
      onClick={handleCopy}
      className={cn(
        'group relative overflow-hidden transition-colors duration-150',
        'active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100',
        status === 'copied' && 'text-emerald-600! dark:text-emerald-400!',
        status === 'error' && 'text-destructive',
        className
      )}
      {...props}>
      <span className='relative inline-flex size-4 shrink-0 items-center justify-center'>
        <IconCopy
          aria-hidden='true'
          className={cn(
            'absolute size-4 transition-[transform,opacity] duration-200 ease-out',
            'motion-reduce:transition-none',
            status === 'idle' ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          )}
        />
        <IconCheck
          aria-hidden='true'
          className={cn(
            'absolute size-4 transition-[transform,opacity] duration-200 ease-out',
            'motion-reduce:transition-none',
            status === 'copied' ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          )}
        />
        <IconWarningCircle
          aria-hidden='true'
          className={cn(
            'absolute size-4 transition-[transform,opacity] duration-200 ease-out',
            'motion-reduce:transition-none',
            status === 'error' ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          )}
        />
      </span>

      {showLabel && (
        <span className='min-w-17 text-left tabular-nums'>
          {status === 'copied' ? copiedLabel : status === 'error' ? 'Retry' : label}
        </span>
      )}

      {/* Polite live region outside visual swap so screen readers announce once */}
      <span className='sr-only' role='status' aria-live='polite'>
        {status === 'copied'
          ? `${copiedLabel} to clipboard`
          : status === 'error'
            ? 'Could not copy to clipboard'
            : ''}
      </span>
    </Button>
  )
}
