'use client'

import React from 'react'
import { FieldError } from 'react-hook-form'

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: FieldError | string
  icon?: React.ReactNode
  onIconClick?: () => void
  helperText?: string
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, icon, onIconClick, helperText, className = '', id, ...props }, ref) => {
    const errorMessage = typeof error === 'string' ? error : error?.message
    const fieldId = id || `field-${label.toLowerCase().replace(/\s+/g, '-')}`
    const errorId = `${fieldId}-error`
    const helperId = `${fieldId}-helper`
    
    return (
      <div className="mb-4">
        <label 
          htmlFor={fieldId}
          className="text-gray-800 text-sm mb-2 block font-medium"
        >
          {label}
        </label>
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={fieldId}
            aria-describedby={`${errorMessage ? errorId : ''} ${helperText ? helperId : ''}`.trim()}
            aria-invalid={!!errorMessage}
            className={`w-full text-sm text-gray-800 border px-4 py-3 rounded-lg outline-none transition-colors focus:ring-2 focus:ring-opacity-50 ${
              errorMessage 
                ? 'border-red-300 focus:border-red-500 focus:ring-red-200 bg-red-50' 
                : 'border-gray-300 focus:border-blue-600 focus:ring-blue-200 bg-white'
            } ${className}`}
            {...props}
          />
          {icon && (
            <button
              type="button"
              onClick={onIconClick}
              disabled={!onIconClick}
              aria-label={onIconClick ? 'Toggle visibility' : undefined}
              className={`absolute right-4 ${
                onIconClick 
                  ? 'cursor-pointer hover:opacity-70 focus:opacity-70 focus:outline-none' 
                  : 'pointer-events-none'
              }`}
            >
              {icon}
            </button>
          )}
        </div>
        {errorMessage && (
          <p id={errorId} className="text-red-500 text-xs mt-1" role="alert">
            {errorMessage}
          </p>
        )}
        {helperText && !errorMessage && (
          <p id={helperId} className="text-gray-500 text-xs mt-1">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

FormField.displayName = 'FormField'

export default FormField