import { Outlet, Link } from "react-router-dom"
import { ShieldCheck, Lock, Users, Activity, ArrowRight } from "lucide-react"
import cardeaseLogo from "@/assets/cardease.png"
import { cn } from "@/lib/utils"

const features = [
  { icon: ShieldCheck, label: "HIPAA & GDPR compliant" },
  { icon: Lock, label: "End-to-end encryption" },
  { icon: Users, label: "Role-based access control" },
  { icon: Activity, label: "Real-time collaboration" },
]

function BrandMark({ className, imgClassName }: { className?: string; imgClassName?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label="CardEase home">
      <img
        src={cardeaseLogo}
        alt=""
        className={cn("size-11 rounded-xl object-contain", imgClassName)}
      />
      <span className="text-xl font-bold tracking-tight">CardEase</span>
    </Link>
  )
}

/**
 * Compact brand header for phones. Carries the identity and one honest trust
 * line; the page sheet rises over its lower edge so the form reads as the page
 * rather than as a card floating on a backdrop.
 */
function MobileMasthead() {
  return (
    <header className="relative overflow-hidden px-6 pb-16 pt-[calc(1.25rem+env(safe-area-inset-top))] lg:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-br from-[#115e59] via-[#0f766e] to-[#0c5f58]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.16)_1px,transparent_0)] bg-size-[22px_22px] opacity-60"
      />

      <div className="relative z-10 text-white">
        <BrandMark imgClassName="drop-shadow" />
        <p className="mt-6 max-w-[16rem] text-[15px] leading-snug text-white/90">
          The secure home for your hospital&rsquo;s patient cards.
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-medium tracking-wide text-white">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          HIPAA &amp; GDPR compliant
        </span>
      </div>
    </header>
  )
}

export function AuthLayout() {
  return (
    <div className="min-h-dvh bg-bg lg:flex">
      {/* Brand panel — desktop only */}
      <aside className="relative hidden overflow-hidden bg-secondary lg:flex lg:w-[46%] lg:flex-col lg:justify-between lg:p-12 xl:w-[44%]">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-linear-to-br from-secondary via-[#0d7d88] to-[#115e59]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-size-[26px_26px]" />
          <div className="absolute -left-28 -top-28 size-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-16 size-96 rounded-full bg-[#0f766e]/40 blur-3xl" />
          <div className="absolute right-24 top-1/3 size-40 rounded-full bg-white/10 blur-2xl" />
        </div>

        <div className="relative z-10 text-white">
          <BrandMark className="w-fit text-white" imgClassName="size-14 p-1" />
        </div>

        <div className="relative z-10 my-16 max-w-lg text-white">
          <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Secure patient card management,{" "}
            <span className="text-white/90">without the paperwork.</span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/80">
            Patient cards, check-ins, and audit trails in one secure workspace, so your team
            spends less time on paperwork and more on care.
          </p>

          <ul className="mt-8 space-y-3.5">
            {features.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-white/95">
                <span className="flex size-8 items-center justify-center rounded-full border border-white/25 bg-white/15">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="font-medium">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10">
          <p className="mt-6 flex items-center justify-between text-sm text-white/50">
            <span>© {new Date().getFullYear()} CardEase. All rights reserved.</span>
            <Link
              to="/about"
              className="flex items-center gap-1 text-white/80 transition-colors hover:text-white"
            >
              Learn more
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </aside>

      {/* Sign-in side */}
      <main className="relative flex min-h-dvh flex-1 flex-col bg-bg lg:items-center lg:justify-center lg:p-10">
        <MobileMasthead />

        <div className="relative z-10 flex flex-1 flex-col px-4 lg:w-full lg:max-w-md lg:flex-none lg:px-0">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
