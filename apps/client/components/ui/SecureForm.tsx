'use client'

import React, { useState } from 'react'
import { useForm, FieldValues, UseFormProps, UseFormReturn, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ZodSchema } from 'zod'
import { Form, Button } from 'antd'
import { toast } from 'react-toastify'
import { sanitizeObject, apiRateLimiter } from '@/lib/validations'
import LoadingSpinner from './LoadingSpinner'
import ErrorAlert from './ErrorAlert'

interface SecureFormProps<T extends FieldValues> {
  schema: ZodSchema<T>
  onSubmit: (data: T) => Promise<void>
  children: (methods: UseFormReturn<T, any, T>) => React.ReactNode
  defaultValues?: UseFormProps<T>['defaultValues']
  className?: string
  submitButtonText?: string
  submitButtonLoadingText?: string
  showSuccessToast?: boolean
  successMessage?: string
  rateLimitKey?: string
  rateLimitMaxRequests?: number
  rateLimitWindowMs?: number
  resetOnSuccess?: boolean
  resetOnError?: boolean
  disabled?: boolean
}

export default function SecureForm<T extends FieldValues>({
  schema,
  onSubmit,
  children,
  defaultValues,
  className = '',
  submitButtonText = 'Submit',
  submitButtonLoadingText = 'Submitting...',
  showSuccessToast = true,
  successMessage = 'Operation completed successfully',
  rateLimitKey,
  rateLimitMaxRequests = 10,
  rateLimitWindowMs = 60000,
  resetOnSuccess = false,
  resetOnError = false,
  disabled = false,
}: SecureFormProps<T>) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const methods = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onChange',
  })

  const { handleSubmit, reset, formState: { errors, isValid } } = methods

  const handleFormSubmit: SubmitHandler<T> = async (data) => {
    try {
      setError('')
      setIsSubmitting(true)

      // Rate limiting check if key is provided
      if (rateLimitKey) {
        if (!apiRateLimiter.canMakeRequest(rateLimitKey)) {
          const resetTime = apiRateLimiter.getResetTime(rateLimitKey)
          const waitTime = Math.ceil((resetTime - Date.now()) / 1000 / 60)
          throw new Error(`Too many requests. Please try again in ${waitTime} minutes.`)
        }
      }

      // Sanitize input data
      const sanitizedData = sanitizeObject(data)
      
      // Validate data again on client side
      const validationResult = schema.safeParse(sanitizedData)
      if (!validationResult.success) {
        const errorMessages = validationResult.error.errors.map(err => err.message).join(', ')
        throw new Error(`Validation failed: ${errorMessages}`)
      }

      // Call the submit handler
      await onSubmit(sanitizedData as T)
      
      // Handle success
      if (showSuccessToast) {
        toast.success(successMessage)
      }
      
      if (resetOnSuccess) {
        reset()
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred'
      setError(errorMessage)
      toast.error(errorMessage)
      
      if (resetOnError) {
        reset()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasErrors = Object.keys(errors).length > 0
  const canSubmit = isValid && !isSubmitting && !disabled

  return (
    <Form
      layout="vertical"
      onFinish={handleSubmit(handleFormSubmit)}
      className={className}
      disabled={disabled}
    >
      {children(methods)}
      
      {error && (
        <ErrorAlert message={error} className="mb-4" />
      )}
      
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={isSubmitting}
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-2"
          size="large"
        >
          {isSubmitting && <LoadingSpinner size="sm" />}
          {isSubmitting ? submitButtonLoadingText : submitButtonText}
        </Button>
      </Form.Item>
    </Form>
  )
}

// Specialized form components
export function LoginForm({
  onSubmit,
  className,
}: {
  onSubmit: (data: any) => Promise<void>
  className?: string
}) {
  return (
    <SecureForm
      schema={require('@/lib/validations').loginSchema}
      onSubmit={onSubmit}
      className={className}
      submitButtonText="Sign In"
      submitButtonLoadingText="Signing in..."
      rateLimitKey="login"
      rateLimitMaxRequests={5}
      rateLimitWindowMs={300000} // 5 minutes
      resetOnError={true}
      successMessage="Login successful!"
    >
      {({ register, formState: { errors } }) => (
        <>
          <Form.Item
            label="Email"
            validateStatus={errors.email ? 'error' : ''}
            help={typeof errors.email?.message === 'string' ? errors.email?.message : undefined}
          >
            <input
              {...register('email')}
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            label="Password"
            validateStatus={errors.password ? 'error' : ''}
            help={typeof errors.password?.message === 'string' ? errors.password?.message : undefined}
          >
            <input
              {...register('password')}
              type="password"
              placeholder="Enter your password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
        </>
      )}
    </SecureForm>
  )
}

export function RegisterForm({
  onSubmit,
  className,
}: {
  onSubmit: (data: any) => Promise<void>
  className?: string
}) {
  return (
    <SecureForm
      schema={require('@/lib/validations').registerSchema}
      onSubmit={onSubmit}
      className={className}
      submitButtonText="Create Account"
      submitButtonLoadingText="Creating account..."
      rateLimitKey="register"
      rateLimitMaxRequests={3}
      rateLimitWindowMs={300000} // 5 minutes
      resetOnError={true}
      successMessage="Registration successful! Welcome aboard!"
    >
      {({ register, formState: { errors } }) => (
        <>
          <Form.Item
            label="Full Name"
            validateStatus={errors.fullName ? 'error' : ''}
            help={typeof errors.fullName?.message === 'string' ? errors.fullName?.message : undefined}
          >
            <input
              {...register('fullName')}
              type="text"
              placeholder="Enter your full name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            label="Email"
            validateStatus={errors.email ? 'error' : ''}
            help={typeof errors.email?.message === 'string' ? errors.email?.message : undefined}
          >
            <input
              {...register('email')}
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            label="Username"
            validateStatus={errors.username ? 'error' : ''}
            help={typeof errors.username?.message === 'string' ? errors.username?.message : undefined}
          >
            <input
              {...register('username')}
              type="text"
              placeholder="Enter your username"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            label="Password"
            validateStatus={errors.password ? 'error' : ''}
            help={typeof errors.password?.message === 'string' ? errors.password?.message : undefined}
          >
            <input
              {...register('password')}
              type="password"
              placeholder="Enter your password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            label="Confirm Password"
            validateStatus={errors.confirmPassword ? 'error' : ''}
            help={typeof errors.confirmPassword?.message === 'string' ? errors.confirmPassword?.message : undefined}
          >
            <input
              {...register('confirmPassword')}
              type="password"
              placeholder="Confirm your password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </Form.Item>
          
          <Form.Item
            validateStatus={errors.terms ? 'error' : ''}
            help={typeof errors.terms?.message === 'string' ? errors.terms?.message : undefined}
          >
            <label className="flex items-center gap-2">
              <input
                {...register('terms')}
                type="checkbox"
                className="rounded"
              />
              <span className="text-sm">I agree to the terms and conditions</span>
            </label>
          </Form.Item>
        </>
      )}
    </SecureForm>
  )
}