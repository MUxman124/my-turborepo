'use client'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
import FormField from '@/components/ui/FormField'
import ErrorAlert from '@/components/ui/ErrorAlert'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { loginSchema, type LoginFormData, sanitizeObject, authRateLimiter } from '@/lib/validations'
import { toast } from 'react-toastify'

export default function LoginPage() {
  const { login, loading, user, isInitialized } = useAuth()
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  // Redirect on mount if already logged in
  useEffect(() => {
    if (isInitialized && user) {
      router.replace('/admin/dashboard')
    }
  }, [isInitialized, user, router])

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError('')
      setIsSubmitting(true)

      // Rate limiting check
      const clientId = `login_${data.email}`
      if (!authRateLimiter.canMakeRequest(clientId)) {
        const resetTime = authRateLimiter.getResetTime(clientId)
        const waitTime = Math.ceil((resetTime - Date.now()) / 1000 / 60)
        throw new Error(`Too many login attempts. Please try again in ${waitTime} minutes.`)
      }

      // Sanitize input data
      const sanitizedData = sanitizeObject(data)
      
      // Validate data again on client side
      const validationResult = loginSchema.safeParse(sanitizedData)
      if (!validationResult.success) {
        throw new Error('Invalid form data. Please check your inputs.')
      }

      await login(sanitizedData.email, sanitizedData.password)
      
      // Clear form on successful login
      reset()
      toast.success('Login successful!')
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed'
      setError(errorMessage)
      toast.error(errorMessage)
      
      // Clear password field on error for security
      reset({ email: data.email, password: '', rememberMe: data.rememberMe })
    } finally {
      setIsSubmitting(false)
    }
  }

  const userIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="#bbb" stroke="#bbb" className="w-[18px] h-[18px]" viewBox="0 0 24 24">
      <circle cx="10" cy="7" r="6" data-original="#000000"></circle>
      <path d="M14 15H6a5 5 0 0 0-5 5 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 5 5 0 0 0-5-5zm8-4h-2.59l.3-.29a1 1 0 0 0-1.42-1.42l-2 2a1 1 0 0 0 0 1.42l2 2a1 1 0 0 0 1.42 0 1 1 0 0 0 0-1.42l-.3-.29H22a1 1 0 0 0 0-2z" data-original="#000000"></path>
    </svg>
  )

  const passwordIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="#bbb" stroke="#bbb" className="w-[18px] h-[18px]" viewBox="0 0 128 128">
      <path d="M64 104C22.127 104 1.367 67.496.504 65.943a4 4 0 0 1 0-3.887C1.367 60.504 22.127 24 64 24s62.633 36.504 63.496 38.057a4 4 0 0 1 0 3.887C126.633 67.496 105.873 104 64 104zM8.707 63.994C13.465 71.205 32.146 96 64 96c31.955 0 50.553-24.775 55.293-31.994C114.535 56.795 95.854 32 64 32 32.045 32 13.447 56.775 8.707 63.994zM64 88c-13.234 0-24-10.766-24-24s10.766-24 24-24 24 10.766 24 24-10.766 24-24 24zm0-40c-8.822 0-16 7.178-16 16s7.178 16 16 16 16-7.178 16-16-7.178-16-16-16z" />
    </svg>
  )

  return (
    <div className="font-[sans-serif] min-h-screen bg-gray-50">
      <div className="min-h-screen flex items-center justify-center py-6 px-4">
        <div className="grid lg:grid-cols-2 items-center gap-8 max-w-6xl w-full">
          <div className="border border-gray-300 rounded-lg p-6 w-full max-w-md mx-auto bg-white shadow-[0_2px_22px_-4px_rgba(93,96,127,0.2)]">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="mb-8">
                <h3 className="text-gray-800 text-3xl font-extrabold">Sign in</h3>
                <p className="text-gray-500 text-sm mt-4 leading-relaxed">
                  Sign in to your account and explore a world of possibilities. Your journey begins here.
                </p>
              </div>

              <FormField
                label="Email"
                placeholder="Enter email"
                type="email"
                {...register('email')}
                error={errors.email}
                icon={userIcon}
              />

              <FormField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                {...register('password')}
                error={errors.password}
                icon={passwordIcon}
                onIconClick={() => setShowPassword(!showPassword)}
              />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center">
                  <input
                    {...register('rememberMe')}
                    type="checkbox"
                    className="h-4 w-4 shrink-0 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-3 block text-sm text-gray-800">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" onClick={(e) => e.preventDefault()} className="text-blue-600 hover:underline font-semibold">
                    Forgot your password?
                  </a>
                </div>
              </div>

              <ErrorAlert message={error} className="mt-4" />

              <div className="!mt-8">
                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="w-full shadow-xl py-3 px-4 text-sm tracking-wide rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {(isSubmitting || loading) && (
                    <LoadingSpinner size="sm" className="!gap-0" />
                  )}
                  {isSubmitting || loading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>

              <p className="text-sm !mt-8 text-center text-gray-800">
                Don't have an account{' '}
                <a href="#" onClick={(e) => e.preventDefault()} className="text-blue-600 font-semibold hover:underline ml-1 whitespace-nowrap">
                  Register here
                </a>
              </p>
            </form>
          </div>
          
          <div className="lg:h-[400px] md:h-[300px] max-md:mt-8">
            <Image
              src="https://readymadeui.com/login-image.webp"
              alt="Dining Experience"
              width={800}
              height={400}
              className="w-full h-full max-md:w-4/5 mx-auto block object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  )
}