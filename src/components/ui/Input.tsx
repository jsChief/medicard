import * as React from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { controlBase, controlError, controlSize } from "./controlStyles"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  /**
   * Tighter padding/text for toolbar and filter rows, where the control sits
   * inline beside buttons rather than in a labelled form field. Left off by
   * default so data-entry forms keep their comfortable target size.
   */
  compact?: boolean
  /** Adornment pinned to the right edge, e.g. a search spinner. */
  trailing?: React.ReactNode
}


const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, children, trailing, compact = false, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-")
    const hasPrefix = Boolean(children)

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-text mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {hasPrefix && (
            <span
              className={cn(
                "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center text-text-muted",
                compact ? "left-3" : "left-3.5",
              )}
            >
              {children}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              controlBase,
              controlSize(compact),
              error && controlError,
              // A prefix icon overlaps the text, so the left padding has to clear
              // it - the compact default of px-3 is too tight for that.
              hasPrefix && (compact ? "pl-9" : "pl-10"),
              trailing && (compact ? "pr-9" : "pr-10"),
              className
            )}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
            {...props}
          />
          {trailing && (
            <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-text-muted">
              {trailing}
            </span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-sm text-text-muted">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = "Input"

type SearchInputProps = Omit<InputProps, "children" | "type">

/**
 * One search field for the whole app. Every search box is this component, so
 * they cannot drift apart in height, icon placement or padding.
 */
const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, compact = true, placeholder = "Search...", ...props }, ref) => (
    <Input
      ref={ref}
      type="search"
      compact={compact}
      placeholder={placeholder}
      className={className}
      {...props}
    >
      <Search className="h-4 w-4" />
    </Input>
  )
)

SearchInput.displayName = "SearchInput"

export { Input, SearchInput }
