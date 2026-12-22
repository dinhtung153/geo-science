import type { TextField } from '@payloadcms/plugin-form-builder/types'
import type { FieldErrorsImpl, FieldValues, UseFormRegister } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import React from 'react'

import { Error } from '../Error'
import { Width } from '../Width'

export const Text: React.FC<
  TextField & {
    errors: Partial<FieldErrorsImpl>
    register: UseFormRegister<FieldValues>
  }
> = ({ name, defaultValue, errors, label, register, required, width }) => {
  return (
    <Width width={width}>
      <Label htmlFor={name}>
        {label}

        {required && (
          <span className="required">
            * <span className="sr-only">(required)</span>
          </span>
        )}
      </Label>
      <Input
        autoComplete={/phone/i.test(name) ? 'tel' : /name/i.test(name) ? 'name' : /company/i.test(name) ? 'organization' : undefined}
        defaultValue={defaultValue}
        id={name}
        inputMode={/phone/i.test(name) ? 'tel' : undefined}
        type={/phone/i.test(name) ? 'tel' : 'text'} aria-describedby={errors[name] ? `${name}-error` : undefined}
        aria-invalid={errors[name] ? true : undefined}
        {...register(name, { required, ...(/phone/i.test(name) ? { pattern: /^[+()\d\s.-]{8,20}$/ } : {}) })} />
      {errors[name] && <Error name={name} />}
    </Width>
  )
}
