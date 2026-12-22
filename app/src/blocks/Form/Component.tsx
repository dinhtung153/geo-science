'use client'
import type { FormFieldBlock, Form as FormType } from '@payloadcms/plugin-form-builder/types'

import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import RichText from '@/components/RichText'
import { Button } from '@/components/ui/button'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

import { fields } from './fields'
import { getClientSideURL } from '@/utilities/getURL'
import { useLocale } from '@/i18n/useLocale'

const messages = {
  vi: {
    sending: 'Đang gửi...',
    failed: 'Chưa gửi được yêu cầu. Kiểm tra kết nối mạng rồi gửi lại, hoặc gọi hotline.',
    aboutItem: 'Tôi cần báo giá cho: ',
    aboutService: 'Tôi cần tư vấn về: ',
    sendAnother: 'Gửi yêu cầu khác',
    requiredNote: 'Các trường có dấu * là bắt buộc.',
    fixErrors: 'Vui lòng kiểm tra lại các trường được đánh dấu.',
  },
  en: {
    sending: 'Sending...',
    failed: 'The request was not sent. Check your connection and try again, or call our hotline.',
    aboutItem: 'I would like a quote for: ',
    aboutService: 'I would like advice on: ',
    sendAnother: 'Send another request',
    requiredNote: 'Fields marked * are required.',
    fixErrors: 'Please check the highlighted fields.',
  },
}

/** Form fields under 100% width sit side by side from the md breakpoint */
const widthClass = (width?: number | string | null) => {
  const w = Number(width)
  if (!w || w >= 100) return 'w-full'
  if (w <= 34) return 'w-full md:w-[calc(33.333%-0.667rem)]'
  return 'w-full md:w-[calc(50%-0.5rem)]'
}

export type FormBlockType = {
  blockName?: string
  blockType?: 'formBlock'
  enableIntro: boolean
  form: FormType
  introContent?: DefaultTypedEditorState
  /** Render without the page container, e.g. inside the contact block */
  embedded?: boolean
}

export const FormBlock: React.FC<
  {
    id?: string
  } & FormBlockType
> = (props) => {
  const {
    enableIntro,
    form: formFromProps,
    form: { id: formID, confirmationMessage, confirmationType, redirect, submitButtonLabel } = {},
    introContent,
    embedded,
  } = props
  const m = messages[useLocale()]

  const formMethods = useForm({
    defaultValues: formFromProps.fields,
  })
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = formMethods

  // "Request a quote" links pass ?product= or ?service=: prefill the message field with it
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const product = params.get('product')
    const service = params.get('service')
    const item = product || service
    const hasMessage = formFromProps.fields?.some((f) => 'name' in f && f.name === 'message')
    if (item && hasMessage) setValue('message' as never, `${product ? m.aboutItem : m.aboutService}${item}` as never)
    // Pre-select the matching subject: the 2nd option is the quotation, the 1st the advice request
    const subject = formFromProps.fields?.find((f) => 'name' in f && f.name === 'subject')
    const options = subject && 'options' in subject ? subject.options : undefined
    if (item && options?.length) setValue('subject' as never, (product ? options[1] ?? options[0] : options[0]).value as never)
  }, [formFromProps.fields, m.aboutItem, m.aboutService, setValue])

  const [isLoading, setIsLoading] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState<boolean>()
  const [error, setError] = useState<{ message: string; status?: string } | undefined>()
  const router = useRouter()

  const onSubmit = useCallback(
    (data: FormFieldBlock[]) => {
      let loadingTimerID: ReturnType<typeof setTimeout>
      const submitForm = async () => {
        setError(undefined)

        const dataToSend = Object.entries(data).map(([name, value]) => ({
          field: name,
          value,
        }))

        setIsLoading(true)
        loadingTimerID = setTimeout(() => {}, 0)

        try {
          const req = await fetch(`${getClientSideURL()}/api/form-submissions`, {
            body: JSON.stringify({
              form: formID,
              submissionData: dataToSend,
            }),
            headers: {
              'Content-Type': 'application/json',
            },
            method: 'POST',
          })

          const res = await req.json()

          clearTimeout(loadingTimerID)

          if (req.status >= 400) {
            setIsLoading(false)

            setError({
              message: res.errors?.[0]?.message || m.failed,
              status: res.status,
            })

            return
          }

          setIsLoading(false)
          setHasSubmitted(true)

          if (confirmationType === 'redirect' && redirect) {
            const { url } = redirect

            const redirectUrl = url

            if (redirectUrl) router.push(redirectUrl)
          }
        } catch (err) {
          console.warn(err)
          setIsLoading(false)
          setError({
            message: m.failed,
          })
        }
      }

      void submitForm()
    },
    [router, formID, redirect, confirmationType, m.failed],
  )

  const errorCount = Object.keys(errors).length

  return (
    <div className={embedded ? '' : 'container lg:max-w-[48rem]'}>
      {enableIntro && introContent && !hasSubmitted && (
        <RichText className="mb-8 lg:mb-12" data={introContent} enableGutter={false} />
      )}
      <div className={embedded ? '' : 'rounded-sm border border-border bg-card p-4 lg:p-6'}>
        <FormProvider {...formMethods}>
          <div aria-live="polite" role="status">
            {hasSubmitted && confirmationType === 'message' && (
              <div className="flex flex-col items-start gap-4 rounded-sm border border-[#2e7d5b]/30 bg-success p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#2e7d5b] text-white">
                  <CheckCircle2 aria-hidden className="size-6" />
                </span>
                <RichText className="[&_h3]:text-xl [&_h3]:font-bold" data={confirmationMessage} enableGutter={false} />
                <button
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-sm border border-input bg-card px-4 text-sm font-semibold text-heading hover:border-primary hover:text-primary"
                  onClick={() => {
                    formMethods.reset()
                    setHasSubmitted(false)
                  }}
                  type="button"
                >
                  {m.sendAnother}
                </button>
              </div>
            )}
          </div>
          {error && (
            <div className="mb-5 flex gap-3 rounded-sm border border-destructive/30 bg-error p-4 text-sm text-heading" role="alert">
              <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive" />
              <p>{error.message}</p>
            </div>
          )}
          {!hasSubmitted && (
            <form id={formID} noValidate onSubmit={handleSubmit(onSubmit)}>
              {errorCount > 0 && (
                <p className="mb-5 flex gap-2 rounded-sm border border-destructive/30 bg-error p-3 text-sm font-medium text-heading" role="alert">
                  <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
                  {m.fixErrors}
                </p>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-5">
                {formFromProps &&
                  formFromProps.fields &&
                  formFromProps.fields?.map((field, index) => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const Field: React.FC<any> = fields?.[field.blockType as keyof typeof fields]
                    if (Field) {
                      return (
                        <div className={widthClass('width' in field ? field.width : undefined)} key={index}>
                          <Field
                            form={formFromProps}
                            {...field}
                            {...formMethods}
                            control={control}
                            errors={errors}
                            register={register}
                          />
                        </div>
                      )
                    }
                    return null
                  })}
              </div>

              <div className="mt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">{m.requiredNote}</p>
                <Button
                  aria-busy={isLoading}
                  className="h-12 min-w-44 px-7 text-base"
                  disabled={isLoading}
                  form={formID}
                  type="submit"
                  variant="default"
                >
                  {isLoading ? (
                    <>
                      <Loader2 aria-hidden className="size-5 animate-spin" />
                      {m.sending}
                    </>
                  ) : (
                    submitButtonLabel
                  )}
                </Button>
              </div>
            </form>
          )}
        </FormProvider>
      </div>
    </div>
  )
}
