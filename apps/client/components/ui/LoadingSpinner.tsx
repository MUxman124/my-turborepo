'use client'

import React from 'react'
import { Spin } from 'antd'
import { LoadingOutlined } from '@ant-design/icons'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  fullScreen?: boolean
  text?: string
  overlay?: boolean
  spinning?: boolean
  children?: React.ReactNode
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  className = '', 
  fullScreen = false,
  text,
  overlay = false,
  spinning = true,
  children
}) => {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg', 
    lg: 'text-2xl'
  }

  const spinnerSizes = {
    sm: 16,
    md: 24,
    lg: 32
  }

  const antIcon = <LoadingOutlined style={{ fontSize: spinnerSizes[size] }} spin />

  // If children are provided, wrap them with Spin
  if (children) {
    return (
      <Spin 
        spinning={spinning} 
        indicator={antIcon}
        tip={text}
        size={size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'}
        className={className}
      >
        {children}
      </Spin>
    )
  }

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <Spin 
        indicator={antIcon} 
        size={size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'}
      />
      {text && (
        <p className={`text-gray-600 ${sizeClasses[size]} font-medium`}>{text}</p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50 backdrop-blur-sm">
        {spinner}
      </div>
    )
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
        {spinner}
      </div>
    )
  }

  return spinner
}

export default LoadingSpinner

// Additional loading components for specific use cases
export const TableLoading: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="animate-pulse">
        <div className="h-12 bg-gray-200 rounded-lg"></div>
      </div>
    ))}
  </div>
)

export const CardLoading: React.FC = () => (
  <div className="animate-pulse">
    <div className="bg-white rounded-lg shadow p-6">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
    </div>
  </div>
)

export const ButtonLoading: React.FC<{ children: React.ReactNode; loading?: boolean }> = ({ 
  children, 
  loading = false 
}) => (
  <>
    {loading && <LoadingOutlined className="mr-2" />}
    {children}
  </>
)