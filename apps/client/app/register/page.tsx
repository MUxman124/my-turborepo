'use client'

import { useState, useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Image from 'next/image'
import { Input, Form, Checkbox, Button } from 'antd'
import { UserOutlined, MailOutlined, LockOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { registerSchema, type RegisterFormData, sanitizeObject, authRateLimiter } from '@/lib/validations'
import { toast } from 'react-toastify'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ErrorAlert from '@/components/ui/ErrorAlert'

export default function SignupPage() {
  const { register: registerUser, loading, user, isInitialized } = useAuth()
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
      terms: false,
    },
  })

  // Redirect on mount if already logged in
  useEffect(() => {
    if (isInitialized && user) {
      router.replace('/admin/dashboard')
    }
  }, [isInitialized, router])

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError('')
      setIsSubmitting(true)

      // Rate limiting check
      const clientId = `register_${data.email}`
      if (!authRateLimiter.canMakeRequest(clientId)) {
        const resetTime = authRateLimiter.getResetTime(clientId)
        const waitTime = Math.ceil((resetTime - Date.now()) / 1000 / 60)
        throw new Error(`Too many registration attempts. Please try again in ${waitTime} minutes.`)
      }

      // Sanitize input data
      const sanitizedData = sanitizeObject(data)
      
      // Validate data again on client side
      const validationResult = registerSchema.safeParse(sanitizedData)
      if (!validationResult.success) {
        throw new Error('Invalid form data. Please check your inputs.')
      }

      await registerUser(
        sanitizedData.fullName,
        sanitizedData.email,
        sanitizedData.username,
        sanitizedData.password
      )
      
      // Clear form on successful registration
      reset()
      toast.success('Registration successful! Welcome aboard!')
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed'
      setError(errorMessage)
      toast.error(errorMessage)
      
      // Clear password fields on error for security
      reset({
        ...data,
        password: '',
        confirmPassword: '',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="font-[sans-serif]">
      <div className="min-h-screen flex fle-col items-center justify-center py-6 px-4">
        <div className="grid md:grid-cols-2 items-center gap-4 max-w-6xl w-full">
          <div className="border border-gray-300 rounded-lg p-6 max-w-md shadow-[0_2px_22px_-4px_rgba(93,96,127,0.2)] max-md:mx-auto">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="mb-8">
                <h3 className="text-gray-800 text-3xl font-extrabold">Sign up</h3>
                <p className="text-gray-500 text-sm mt-4 leading-relaxed">
                  Create your account and join our community. Start your journey today.
                </p>
              </div>

              <Form.Item 
                validateStatus={errors.fullName ? "error" : ""} 
                help={errors.fullName?.message}
              >
                <Controller
                  name="fullName"
                  control={control}
                  render={({ field }) => (
                    <Input
                      size="large"
                      prefix={<UserOutlined />}
                      placeholder="Full Name"
                      {...field}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item 
                validateStatus={errors.email ? "error" : ""} 
                help={errors.email?.message}
              >
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      size="large"
                      prefix={<MailOutlined />}
                      placeholder="Email"
                      type="email"
                      {...field}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item 
                validateStatus={errors.username ? "error" : ""} 
                help={errors.username?.message}
              >
                <Controller
                  name="username"
                  control={control}
                  render={({ field }) => (
                    <Input
                      size="large"
                      prefix={<UserOutlined />}
                      placeholder="Username"
                      {...field}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item 
                validateStatus={errors.password ? "error" : ""} 
                help={errors.password?.message}
              >
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Input.Password
                      size="large"
                      prefix={<LockOutlined />}
                      placeholder="Password"
                      iconRender={visible => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)}
                      {...field}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item 
                validateStatus={errors.confirmPassword ? "error" : ""} 
                help={errors.confirmPassword?.message}
              >
                <Controller
                  name="confirmPassword"
                  control={control}
                  render={({ field }) => (
                    <Input.Password
                      size="large"
                      prefix={<LockOutlined />}
                      placeholder="Confirm Password"
                      iconRender={visible => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)}
                      {...field}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item 
                validateStatus={errors.terms ? "error" : ""} 
                help={errors.terms?.message}
              >
                <Controller
                  name="terms"
                  control={control}
                  render={({ field }) => (
                    <Checkbox 
                      checked={field.value}
                      onChange={e => field.onChange(e.target.checked)}
                    >
                      I accept the <a href="#" className="text-blue-600 hover:underline">terms and conditions</a>
                    </Checkbox>
                  )}
                />
              </Form.Item>

              {error && <ErrorAlert message={error} />}

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={isSubmitting || loading}
                  disabled={isSubmitting || loading}
                  className="w-full h-10"
                >
                  {(isSubmitting || loading) ? 'Creating account...' : 'Create Account'}
                </Button>
              </Form.Item>

              <p className="text-sm !mt-8 text-center text-gray-800">
                Already have an account?{' '}
                <a className="text-blue-600 font-semibold hover:underline ml-1 whitespace-nowrap">
                  Sign in here
                </a>
              </p>
            </form>
          </div>

          <div className="lg:h-[400px] md:h-[300px] max-md:mt-8">
            <Image
              src="https://readymadeui.com/login-image.webp"
              alt="Sign Up Image"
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
