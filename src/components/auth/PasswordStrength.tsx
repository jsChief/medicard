import { cn } from "@/lib/utils"

const labels = ["Very weak", "Weak", "Fair", "Strong", "Very strong"]

/** Strength is the count of satisfied requirements (0–5). */
export function PasswordStrength({ strength }: { strength: number }) {
  const clamped = Math.max(0, Math.min(5, strength))
  const barColor =
    clamped <= 1
      ? "bg-danger"
      : clamped <= 3
        ? "bg-warning"
        : clamped <= 4
          ? "bg-primary"
          : "bg-success"

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-200",
              index < clamped ? barColor : "bg-border",
            )}
          />
        ))}
      </div>
      <p className="text-xs text-text-muted">
        Password strength:{" "}
        <span className="font-semibold text-text">{labels[clamped - 1] ?? "Very weak"}</span>
      </p>
    </div>
  )
}
