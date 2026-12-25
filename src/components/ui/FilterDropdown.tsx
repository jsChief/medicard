import { Select, type SelectOption } from "@/components/ui/Select"
import { cn } from "@/lib/utils"

interface FilterDropdownProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  label?: string
  className?: string
  /** Kept for backwards compatibility; maps to the compact control height. */
  size?: "sm" | "md" | "lg"
  compact?: boolean
}

/**
 * @deprecated Use `Select` directly. Kept so any old import still renders the
 * same Radix/shadcn option picker as every other filter in the app.
 */
export function FilterDropdown({
  value,
  onChange,
  options,
  label,
  className,
  size,
  compact = false,
}: FilterDropdownProps) {
  const isCompact = compact || size === "sm"

  return (
    <Select
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      compact={isCompact}
      className={cn(isCompact ? "w-auto" : "w-full", className)}
    />
  )
}
