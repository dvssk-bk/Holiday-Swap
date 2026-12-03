import type { ReactNode } from 'react'

interface FormFieldProps {
  label: string
  hint?: string
  required?: boolean
  htmlFor?: string
  children: ReactNode
  className?: string
  aside?: ReactNode
}

export default function FormField({
  label,
  hint,
  required,
  htmlFor,
  children,
  className,
  aside,
}: FormFieldProps) {
  return (
    <label className={`field${className ? ` ${className}` : ''}`} htmlFor={htmlFor}>
      <span className="field-label-row">
        <span className="field-label">
          {label}
          {required && <span className="field-required"> *</span>}
        </span>
        {aside}
      </span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
