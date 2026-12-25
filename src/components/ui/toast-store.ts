import * as React from "react"

export type ToastVariant = "default" | "success" | "error" | "warning" | "info" | "loading"

export interface ToastOptions {
  title?: string
  description?: string
  variant?: ToastVariant
  duration?: number
  action?: React.ReactNode
  onClose?: () => void
}

export interface ToastState {
  toasts: Array<ToastOptions & { id: string }>
  addToast: (options: ToastOptions) => string
  dismiss: (id: string) => void
  dismissAll: () => void
}

export const ToastContext = React.createContext<ToastState | null>(null)

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}

// Global toast state registry, so `toast()` works outside React components.
let globalToastState: ToastState | null = null

export function registerToastState(state: ToastState | null) {
  globalToastState = state
}

export function toast(options: ToastOptions): string {
  if (globalToastState) {
    return globalToastState.addToast(options)
  }
  // Fallback: log to the console if the toast system is not initialized
  console.warn("Toast system not initialized, falling back to console")
  console.log(`[${options.variant?.toUpperCase() || "INFO"}] ${options.title}: ${options.description}`)
  return ""
}

export function dismissToast(id: string) {
  if (globalToastState) {
    globalToastState.dismiss(id)
  }
}

export function dismissAllToasts() {
  if (globalToastState) {
    globalToastState.dismissAll()
  }
}
