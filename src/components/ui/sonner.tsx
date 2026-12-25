import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-[18px]" />,
        info: <InfoIcon className="size-[18px]" />,
        warning: <TriangleAlertIcon className="size-[18px]" />,
        error: <OctagonXIcon className="size-[18px]" />,
        loading: <Loader2Icon className="size-[18px] animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:rounded-2xl group-[.toaster]:border group-[.toaster]:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.16),0_2px_8px_-4px_rgba(15,23,42,0.08)] group-[.toaster]:py-3.5 group-[.toaster]:px-4 group-[.toaster]:text-[13px] group-[.toaster]:gap-3 group-[.toaster]:backdrop-blur-[2px]",
          title: "group-[.toast]:font-semibold group-[.toast]:text-[13px] group-[.toast]:tracking-[-0.01em]",
          description: "group-[.toast]:text-[12px] group-[.toast]:leading-relaxed group-[.toast]:opacity-90",
          closeButton:
            "group-[.toast]:!border-border/60 group-[.toast]:!bg-surface group-[.toast]:!text-text-muted group-[.toast]:hover:!text-text group-[.toast]:hover:!border-border group-[.toast]:!rounded-full group-[.toast]:!shadow-sm",
          actionButton:
            "group-[.toast]:!bg-primary group-[.toast]:!text-white group-[.toast]:!rounded-lg group-[.toast]:!font-medium",
          cancelButton:
            "group-[.toast]:!bg-bg group-[.toast]:!text-text-muted group-[.toast]:!rounded-lg",
          success:
            "group-[.toaster]:!bg-[color-mix(in_srgb,var(--color-success)_10%,var(--color-surface))] group-[.toaster]:!text-[var(--color-text)] group-[.toaster]:!border-[color-mix(in_srgb,var(--color-success)_28%,var(--color-border))] [&_[data-icon]]:!text-[var(--color-success)]",
          error:
            "group-[.toaster]:!bg-[color-mix(in_srgb,var(--color-danger)_9%,var(--color-surface))] group-[.toaster]:!text-[var(--color-text)] group-[.toaster]:!border-[color-mix(in_srgb,var(--color-danger)_26%,var(--color-border))] [&_[data-icon]]:!text-[var(--color-danger)]",
          warning:
            "group-[.toaster]:!bg-[color-mix(in_srgb,var(--color-warning)_12%,var(--color-surface))] group-[.toaster]:!text-[var(--color-text)] group-[.toaster]:!border-[color-mix(in_srgb,var(--color-warning)_30%,var(--color-border))] [&_[data-icon]]:!text-[var(--color-warning)]",
          info:
            "group-[.toaster]:!bg-[color-mix(in_srgb,var(--color-primary)_10%,var(--color-surface))] group-[.toaster]:!text-[var(--color-text)] group-[.toaster]:!border-[color-mix(in_srgb,var(--color-primary)_28%,var(--color-border))] [&_[data-icon]]:!text-[var(--color-primary)]",
          loading:
            "group-[.toaster]:!bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-surface))] group-[.toaster]:!text-[var(--color-text)] group-[.toaster]:!border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] [&_[data-icon]]:!text-[var(--color-primary)]",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "16px",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
