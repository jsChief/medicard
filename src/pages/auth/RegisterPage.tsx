import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Mail, Lock, Building2, ArrowRight, Info, UserPlus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { AuthInput } from "@/components/auth/AuthInput"
import { PasswordStrength } from "@/components/auth/PasswordStrength"
import { toast } from "@/components/ui/toast-store"
import { useAuth } from "@/context/AuthContext"
import { cn } from "@/lib/utils"
import { describeError } from "@/lib/errors"
import { hasPendingInvite } from "@/lib/database"

const registerSchema = z
  .object({
    // "create" provisions a new hospital; "join" expects an invitation to an
    // existing one. Tracked as a form value so the schema can require the
    // hospital name only when creating.
    mode: z.enum(["create", "join"]),
    firstName: z
      .string()
      .min(1, "First name is required")
      .min(2, "First name must be at least 2 characters"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .min(2, "Last name must be at least 2 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Invalid email address"),
    hospitalName: z.string(),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(
        /[A-Z]/,
        "Password must contain at least one uppercase letter",
      )
      .regex(
        /[a-z]/,
        "Password must contain at least one lowercase letter",
      )
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character",
      ),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.mode !== "create") return
    const hospitalName = data.hospitalName.trim()
    if (hospitalName.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["hospitalName"],
        message: "Hospital name must be at least 3 characters",
      })
    } else if (hospitalName.includes("@")) {
      // Guard against browser/password-manager autofill dropping the login
      // email into this field, which would otherwise name the whole tenant
      // after an email address.
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["hospitalName"],
        message: "Enter your hospital's name, not an email address",
      })
    }
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

type RegisterFormData = z.infer<typeof registerSchema>

const MODES = [
  { value: "create", label: "New organization", icon: Building2 },
  { value: "join", label: "Join a team", icon: UserPlus },
] as const

function EyeToggle({ show, onToggle, disabled }: { show: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text active:bg-bg disabled:cursor-not-allowed"
      onClick={onToggle}
      disabled={disabled}
      aria-label={show ? "Hide password" : "Show password"}
    >
      {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
    </button>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      mode: "create",
      firstName: "",
      lastName: "",
      email: "",
      hospitalName: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  })

  const mode = useWatch({ control, name: "mode" }) ?? "create"
  const password = useWatch({ control, name: "password" })

  const selectMode = (next: RegisterFormData["mode"]) => {
    setValue("mode", next, { shouldValidate: false })
  }

  const calculateStrength = (pwd: string) => {
    let strength = 0
    if (pwd.length >= 8) strength++
    if (/[A-Z]/.test(pwd)) strength++
    if (/[a-z]/.test(pwd)) strength++
    if (/[0-9]/.test(pwd)) strength++
    if (/[^A-Za-z0-9]/.test(pwd)) strength++
    return strength
  }

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    try {
      if (data.mode === "join") {
        // Checked before signUp because GoTrue masks trigger failures as a
        // generic "Database error saving new user"; this way the user gets a
        // useful message instead.
        const invited = await hasPendingInvite(data.email)
        if (!invited) {
          toast({
            title: "No invitation found",
            description:
              'Ask your hospital administrator to invite this email address, or choose "New organization" to set up your own.',
            variant: "error",
          })
          return
        }
      }

      await registerUser({
        email: data.email,
        password: data.password,
        name: `${data.firstName} ${data.lastName}`,
        intent: data.mode,
        hospitalName: data.mode === "create" ? data.hospitalName : "",
      })
      toast({
        title: "Account created!",
        description: "Please check your email to verify your account.",
        variant: "success",
      })
      navigate("/verify-email", { state: { email: data.email } })
    } catch (error) {
      const message = describeError(error, "create your account")
      toast({
        title: "Registration failed",
        description: message,
        variant: "error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="-mx-4 -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-surface px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 shadow-[0_-18px_40px_-24px_rgba(15,23,42,0.45)] sm:px-7 lg:mx-0 lg:mt-0 lg:flex-none lg:rounded-2xl lg:border lg:border-border/60 lg:px-7 lg:pt-7 lg:shadow-xl lg:shadow-primary/5">
      <div className="space-y-1.5">
        <h1 className="text-[1.65rem] font-semibold leading-tight tracking-[-0.02em] text-text">
          Create your account
        </h1>
        <p className="text-[15px] leading-relaxed text-text-muted">
          {mode === "join"
            ? "Join your hospital's workspace on CardEase."
            : "Set up your hospital's workspace in a couple of minutes."}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {/* Create-vs-join selector */}
        <div
          className="grid grid-cols-2 gap-1 rounded-xl border border-border/70 bg-bg p-1"
          role="group"
          aria-label="Account type"
        >
          {MODES.map((option) => {
            const Icon = option.icon
            const active = mode === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => selectMode(option.value)}
                disabled={isLoading}
                aria-pressed={active}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors disabled:cursor-not-allowed",
                  active
                    ? "bg-surface text-text shadow-sm ring-1 ring-border/70"
                    : "text-text-muted hover:text-text",
                )}
              >
                <Icon className={cn("size-4", active ? "text-primary" : "text-text-muted")} aria-hidden="true" />
                {option.label}
              </button>
            )
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <AuthInput
            id="firstName"
            label="First name"
            placeholder="John"
            autoComplete="given-name"
            error={errors.firstName?.message}
            disabled={isLoading}
            {...register("firstName")}
          />
          <AuthInput
            id="lastName"
            label="Last name"
            placeholder="Doe"
            autoComplete="family-name"
            error={errors.lastName?.message}
            disabled={isLoading}
            {...register("lastName")}
          />
        </div>

        <AuthInput
          id="email"
          label={mode === "join" ? "Invited email" : "Work email"}
          type="email"
          placeholder="you@hospital.com"
          autoComplete="email"
          inputMode="email"
          icon={Mail}
          error={errors.email?.message}
          disabled={isLoading}
          {...register("email")}
        />

        {mode === "join" ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/15 bg-primary/[0.06] p-3.5 text-[13px] leading-relaxed text-text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Use the exact email your administrator invited. We&rsquo;ll add you to their hospital
              with the role they chose.
            </span>
          </div>
        ) : (
          <AuthInput
            id="hospitalName"
            label="Hospital / organization name"
            placeholder="City General Hospital"
            autoComplete="organization"
            icon={Building2}
            error={errors.hospitalName?.message}
            disabled={isLoading}
            {...register("hospitalName")}
          />
        )}

        <div className="space-y-2">
          <AuthInput
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="new-password"
            icon={Lock}
            error={errors.password?.message}
            disabled={isLoading}
            rightSlot={<EyeToggle show={showPassword} onToggle={() => setShowPassword(!showPassword)} disabled={isLoading} />}
            {...register("password")}
            onChange={(e) => {
              register("password").onChange(e)
              setPasswordStrength(calculateStrength(e.target.value))
            }}
          />
          {password ? (
            <PasswordStrength strength={passwordStrength} />
          ) : (
            <p className="text-xs leading-relaxed text-text-muted">
              Use 8+ characters with upper and lower case, a number, and a symbol.
            </p>
          )}
        </div>

        <AuthInput
          id="confirmPassword"
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
          autoComplete="new-password"
          icon={Lock}
          error={errors.confirmPassword?.message}
          disabled={isLoading}
          rightSlot={<EyeToggle show={showPassword} onToggle={() => setShowPassword(!showPassword)} disabled={isLoading} />}
          {...register("confirmPassword")}
        />

        <div className="flex items-start gap-3 pt-1">
          <input
            type="checkbox"
            id="terms"
            className="mt-0.5 size-[18px] shrink-0 rounded-[5px] border-border accent-primary"
            {...register("terms")}
          />
          <label htmlFor="terms" className="text-[13px] leading-relaxed text-text-muted">
            I agree to the{" "}
            <Link to="/terms" className="font-medium text-primary underline decoration-border underline-offset-2 transition-colors hover:text-primary-hover">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-medium text-primary underline decoration-border underline-offset-2 transition-colors hover:text-primary-hover">
              Privacy Policy
            </Link>
            , and understand my data is processed in accordance with HIPAA/GDPR.
          </label>
        </div>
        {errors.terms && (
          <p className="text-[13px] text-danger" role="alert">
            {errors.terms.message}
          </p>
        )}

        <Button
          type="submit"
          className="w-full gap-2 shadow-lg shadow-primary/20 active:translate-y-px"
          size="lg"
          isLoading={isLoading}
        >
          {!isLoading && <ArrowRight className="size-4" />}
          {mode === "join" ? "Join team" : "Create account"}
        </Button>
      </form>

      <div className="mt-auto pt-8 text-center">
        <p className="text-sm text-text-muted">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
