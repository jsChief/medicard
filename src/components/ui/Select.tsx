"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { controlBase, controlError, controlSize } from "./controlStyles"

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  label?: string
  error?: string
  helperText?: string
  placeholder?: string
  options: SelectOption[]
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  required?: boolean
  /**
   * Toolbar/filter height (40px) so a select sits flush with the search input
   * beside it. Left off in data-entry forms to keep the 48px field height.
   */
  compact?: boolean
  id?: string
  name?: string
  /** Classes for the outer wrapper (label + control + messages). */
  className?: string
  /** Classes for the trigger itself, e.g. width overrides. */
  triggerClassName?: string
  contentClassName?: string
  "aria-label"?: string
}

/**
 * The single option picker for the app: a shadcn-style Radix Select, so every
 * "choose one" control opens the same styled list instead of the OS menu.
 */
const Select = React.forwardRef<
  React.ComponentRef<typeof SelectPrimitive.Trigger>,
  SelectProps
>(
  (
    {
      className,
      label,
      error,
      helperText,
      placeholder = "Select an option",
      options,
      id,
      value,
      onChange,
      disabled,
      required,
      compact = false,
      name,
      triggerClassName,
      contentClassName,
      "aria-label": ariaLabel,
    },
    ref,
  ) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, "-")
    const describedBy = error
      ? `${selectId}-error`
      : helperText
        ? `${selectId}-helper`
        : undefined

    return (
      <div className={cn("w-full", className)}>
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-text mb-1.5">
            {label}
            {required && <span className="text-danger ml-1">*</span>}
          </label>
        )}
        <SelectPrimitive.Root
          value={value ?? ""}
          onValueChange={(next) => onChange?.(next)}
          disabled={disabled}
          required={required}
          name={name}
        >
          <SelectPrimitive.Trigger
            ref={ref}
            id={selectId}
            aria-label={ariaLabel}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={describedBy}
            className={cn(
              "flex items-center justify-between gap-2 text-left",
              controlBase,
              controlSize(compact),
              compact ? "pr-8" : "pr-10",
              error && controlError,
              triggerClassName,
            )}
          >
            <span className="truncate">
              <SelectPrimitive.Value
                placeholder={<span className="text-text-muted">{placeholder}</span>}
              />
            </span>
            <SelectPrimitive.Icon asChild>
              <ChevronDown
                className={cn("shrink-0 text-text-muted", compact ? "h-3.5 w-3.5" : "h-4 w-4")}
              />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
          <SelectPrimitive.Portal>
            <SelectPrimitive.Content
              position="popper"
              sideOffset={4}
              className={cn(
                "relative z-50 max-h-96 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-border bg-surface text-text shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                contentClassName,
              )}
            >
              <SelectPrimitive.Viewport className="p-1">
                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="relative flex w-full cursor-default select-none items-center rounded-md py-2 pl-8 pr-3 text-sm outline-none transition-colors focus:bg-primary/10 focus:text-primary data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  >
                    <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
                      <SelectPrimitive.ItemIndicator>
                        <Check className="h-4 w-4" />
                      </SelectPrimitive.ItemIndicator>
                    </span>
                    <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
        {error && (
          <p id={`${selectId}-error`} className="mt-1.5 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${selectId}-helper`} className="mt-1.5 text-sm text-text-muted">
            {helperText}
          </p>
        )}
      </div>
    )
  },
)

Select.displayName = "Select"

export { Select }
