'use client'

import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'solid'
  gradient?: string
  hover?: boolean
  glow?: boolean
}

export function GlassCard({ 
  className, 
  variant = 'default', 
  gradient,
  hover = false,
  glow = false,
  children,
  ...props 
}: GlassCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden',
        variant === 'default' && 'bg-white/5 backdrop-blur-xl border border-white/10',
        variant === 'elevated' && 'bg-white/10 backdrop-blur-2xl border border-white/20 shadow-xl',
        variant === 'solid' && 'bg-card/80 backdrop-blur-xl border border-border',
        hover && 'transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02] cursor-pointer',
        glow && 'shadow-lg shadow-primary/20',
        className
      )}
      {...props}
    >
      {gradient && (
        <div className={cn('absolute inset-0 bg-gradient-to-br opacity-50 -z-10', gradient)} />
      )}
      {children}
    </div>
  )
}

export function GlassButton({
  className,
  children,
  variant = 'default',
  size = 'default',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'primary' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}) {
  return (
    <button
      className={cn(
        'relative inline-flex items-center justify-center font-medium transition-all duration-200',
        'rounded-xl backdrop-blur-xl border',
        variant === 'default' && 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-foreground',
        variant === 'primary' && 'bg-primary/80 border-primary/50 hover:bg-primary text-primary-foreground shadow-lg shadow-primary/25',
        variant === 'ghost' && 'bg-transparent border-transparent hover:bg-white/5 text-foreground',
        size === 'default' && 'h-10 px-4 py-2 text-sm',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'lg' && 'h-12 px-6 text-base',
        size === 'icon' && 'h-10 w-10',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function GlassInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'flex h-10 w-full rounded-xl bg-white/5 backdrop-blur-xl border border-white/10',
        'px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground',
        'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50',
        'transition-all duration-200',
        className
      )}
      {...props}
    />
  )
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function GlassTextarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex min-h-[80px] w-full rounded-xl bg-white/5 backdrop-blur-xl border border-white/10',
          'px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground',
          'focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50',
          'transition-all duration-200 resize-none',
          className
        )}
        {...props}
      />
    )
  }
)

export function GlassBadge({
  className,
  variant = 'default',
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'outline' | 'success' | 'warning' | 'error' | 'info'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium backdrop-blur-xl border',
        variant === 'default' && 'bg-white/10 border-white/20 text-foreground',
        variant === 'outline' && 'bg-transparent border-white/20 text-muted-foreground',
        variant === 'success' && 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300',
        variant === 'warning' && 'bg-amber-500/20 border-amber-500/30 text-amber-300',
        variant === 'error' && 'bg-red-500/20 border-red-500/30 text-red-300',
        variant === 'info' && 'bg-blue-500/20 border-blue-500/30 text-blue-300',
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export function GlassProgress({
  value,
  className,
  showLabel = false,
}: {
  value: number
  className?: string
  showLabel?: boolean
}) {
  return (
    <div className={cn('relative', className)}>
      <div className="h-2 w-full rounded-full bg-white/10 backdrop-blur-xl overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      {showLabel && (
        <span className="absolute right-0 -top-6 text-xs text-muted-foreground">
          {value}%
        </span>
      )}
    </div>
  )
}
