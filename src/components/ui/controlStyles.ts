/**
 * Shared sizing for every text field, search box and option picker.
 *
 * Keeping these classes in one place is what guarantees a search input and the
 * select beside it are always the same height. `compact` is the toolbar/filter
 * height (40px on desktop, 44px on touch); the default is the 48px data-entry
 * height described in DESIGN.md.
 */
export const controlBase =
  "w-full rounded-lg border border-border bg-surface text-base text-text placeholder:text-text-muted transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:bg-bg sm:text-sm"

export const controlSize = (compact = false) =>
  compact
    ? "min-h-11 px-3 py-2 sm:h-10 sm:min-h-0 sm:px-3 sm:py-0"
    : "min-h-12 px-4 py-3 sm:py-2.5"

export const controlError =
  "border-danger focus:border-danger focus:ring-danger/20"
