'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function Home() {
  const router = useRouter()
  const { isInitialized, isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isInitialized) return

    if (isAuthenticated) {
      router.replace('/admin/dashboard')
    } else {
      router.replace('/login')
    }
  }, [isInitialized, isAuthenticated, router])

  return null
}
