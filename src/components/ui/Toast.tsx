"use client"

import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { X, CheckCircle, AlertCircle, AlertTriangle, Info, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ToastContext,
  registerToastState,
  type ToastOptions,
  type ToastState,
  type ToastVariant,
} from "./toast-store"

const RadixToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 z-100 flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-105",
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

type ToastProps = React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & {
  variant?: ToastVariant
  title?: string
  description?: string
  action?: React.ReactNode
  onClose?: () => void
}

const Toast = React.forwardRef<React.ElementRef<typeof ToastPrimitives.Root>, ToastProps>(
  ({ className, variant = "default", title, description, action, onClose, ...props }, ref) => {
    const icons = {
      default: null,
      success: CheckCircle,
      error: AlertCircle,
      warning: AlertTriangle,
      info: Info,
      loading: Loader2,
    }

    const iconColors = {
      default: "text-text-muted",
      success: "text-success",
      error: "text-danger",
      warning: "text-warning",
      info: "text-primary",
      loading: "text-primary animate-spin",
    }

    const toneClasses = {
      default: "border-border bg-surface text-text",
      success:
        "border-success/25 bg-[color-mix(in_srgb,var(--color-success)_10%,var(--color-surface))] text-text",
      error:
        "border-danger/25 bg-[color-mix(in_srgb,var(--color-danger)_9%,var(--color-surface))] text-text",
      warning:
        "border-warning/30 bg-[color-mix(in_srgb,var(--color-warning)_12%,var(--color-surface))] text-text",
      info:
        "border-primary/25 bg-[color-mix(in_srgb,var(--color-primary)_10%,var(--color-surface))] text-text",
      loading:
        "border-primary/20 bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-surface))] text-text",
    }

    const Icon = icons[variant]

    return (
      <ToastPrimitives.Root
        ref={ref}
        className={cn(
          "group pointer-events-auto relative flex w-full items-start justify-between gap-3 overflow-hidden rounded-2xl border p-4 pr-10 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.16),0_2px_8px_-4px_rgba(15,23,42,0.08)] backdrop-blur-[2px] transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-(--radix-toast-swipe-end-x) data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
          toneClasses[variant],
          className
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {Icon && (
            <div className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center", iconColors[variant])}>
              <Icon className="h-[18px] w-[18px]" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            {title && (
              <div className="text-[13px] font-semibold tracking-[-0.01em] text-text">{title}</div>
            )}
            {description && (
              <div className="mt-1 text-[12px] leading-relaxed text-text-muted">{description}</div>
            )}
          </div>
          {action && <div className="ml-2 shrink-0 self-center">{action}</div>}
        </div>
        <ToastPrimitives.Close
          className={cn(
            "absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-border/60 bg-surface/80 text-text-muted/70 opacity-100 transition-colors hover:border-border hover:text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          )}
          onClick={onClose}
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </ToastPrimitives.Close>
      </ToastPrimitives.Root>
    )
  }
)
Toast.displayName = ToastPrimitives.Root.displayName

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn("inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-surface transition-colors hover:bg-bg focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50", className)}
    {...props}
  />
))
ToastAction.displayName = ToastPrimitives.Action.displayName

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn("absolute right-2 top-2 rounded-md p-1 text-text-muted/50 opacity-0 transition-opacity hover:text-text-muted focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100", className)}
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Array<ToastOptions & { id: string }>>([])

  const addToast = React.useCallback((options: ToastOptions) => {
    const id = Math.random().toString(36).substring(2, 9)
    const newToast = { ...options, id }
    setToasts((prev) => [...prev, newToast])

    if (options.duration !== 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, options.duration ?? 5000)
    }

    return id
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const dismissAll = React.useCallback(() => {
    setToasts([])
  }, [])

  // Register the current toast state for global access after render.
  React.useEffect(() => {
    const state: ToastState = {
      toasts,
      addToast,
      dismiss,
      dismissAll,
    }
    registerToastState(state)
    return () => registerToastState(null)
  }, [toasts, addToast, dismiss, dismissAll])

  const value = React.useMemo(() => ({ 
    toasts, 
    addToast, 
    dismiss, 
    dismissAll 
  }), [toasts, addToast, dismiss, dismissAll])

  return (
    <RadixToastProvider>
      <ToastContext.Provider value={value}>
        {children}
        <ToastViewport>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              variant={toast.variant}
              title={toast.title}
              description={toast.description}
              action={toast.action}
              onClose={() => dismiss(toast.id)}
            />
          ))}
        </ToastViewport>
      </ToastContext.Provider>
    </RadixToastProvider>
  )
}

export { Toast, ToastAction, ToastClose, ToastViewport }