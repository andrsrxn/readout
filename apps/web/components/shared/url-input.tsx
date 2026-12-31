'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { SCAN } from '@readout/constants/scan'
import { type WebsiteUrlInput, websiteUrlSchema } from '@readout/schemas/url'
import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { toast } from '@/components/ui/toast'
import { createScan } from '@/mutations/scan'

export const UrlInput = () => {
  const [pending, setPending] = useState(false)
  const router = useRouter()
  const form = useForm<WebsiteUrlInput>({
    resolver: zodResolver(websiteUrlSchema),
    defaultValues: {
      url: '',
    },
  })

  async function onSubmit(input: WebsiteUrlInput) {
    try {
      setPending(true)

      const { data, error } = await createScan(input.url)

      if (error) {
        setPending(false)

        toast.add({
          title: error.message,
          description: error.details,
          type: 'error',
        })
        return
      }

      if (data) {
        if (data.existing) {
          router.push(`/${data.id}`)
          return
        }
        router.push(`/${data.id}/events`)
      }
    } catch {
      setPending(false)

      toast.add({
        title: SCAN.errors.internalError.message,
        type: 'error',
      })
    }
  }

  return (
    <form id='form-url' onSubmit={form.handleSubmit(onSubmit)}>
      <Controller
        name='url'
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor='input-url' className='sr-only'>
              Website URL
            </FieldLabel>
            <InputGroup className='shadow-md'>
              <InputGroupInput
                id='input-url'
                value={field.value}
                onChange={field.onChange}
                autoComplete='off'
                placeholder='https://github.com'
              />
              <InputGroupAddon align='inline-end'>
                <InputGroupButton
                  variant='secondary'
                  size='sm'
                  disabled={pending}
                  type='submit'
                  className={cn(
                    !field.value.trim() && 'pointer-events-none invisible opacity-0 select-none'
                  )}>
                  {pending ? 'Scanning...' : 'Scan'}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </form>
  )
}
