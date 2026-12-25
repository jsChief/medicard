import type { InputHTMLAttributes, ReactNode, ComponentType } from "react"
import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  icon?: ComponentType<{ className?: string }>
  rightSlot?: ReactNode
}

export function AuthInput({ id, label, error, icon: Icon, rightSlot, className, ...props }: AuthInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-text">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2",
              error ? "text-danger" : "text-text-muted",
            )}
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={cn(
            "min-h-12 w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-text transition-colors duration-150",
            "placeholder:text-text-muted",
            "focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40",
            "disabled:cursor-not-allowed disabled:bg-bg disabled:opacity-70",
            "lg:text-sm",
            Icon && "pl-11",
            rightSlot && "pr-12",
            error && "border-danger focus:border-danger focus:ring-danger/30",
            className,
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        {rightSlot}
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug text-danger"
          role="alert"
        >
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
