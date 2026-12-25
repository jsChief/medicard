import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { AuthInput } from "@/components/auth/AuthInput"
import { toast } from "@/components/ui/toast-store"
import { useAuth } from "@/context/AuthContext"
import { describeError } from "@/lib/errors"

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(1, "Password is required").min(8, "Password must be at least 8 characters"),
  rememberMe: z.boolean().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      await login(data.email, data.password, data.rememberMe)
      toast({
        title: "Welcome back!",
        description: "You have been signed in successfully.",
        variant: "success",
      })
      navigate("/dashboard")
    } catch (error) {
      const message = describeError(error, "sign in")
      toast({
        title: "Sign in failed",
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
          Welcome back
        </h1>
        <p className="text-[15px] leading-relaxed text-text-muted">
          Sign in to your CardEase workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <AuthInput
          id="email"
          label="Email address"
          type="email"
          placeholder="you@hospital.com"
          autoComplete="email"
          inputMode="email"
          icon={Mail}
          error={errors.email?.message}
          disabled={isLoading}
          {...register("email")}
        />

        <AuthInput
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="••••••••"
          autoComplete="current-password"
          icon={Lock}
          error={errors.password?.message}
          disabled={isLoading}
          rightSlot={
            <button
              type="button"
              className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted transition-colors hover:text-text active:bg-bg disabled:cursor-not-allowed"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoading}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          }
          {...register("password")}
        />

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label className="-mx-1 flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-1">
            <input
              type="checkbox"
              className="size-[18px] rounded-[5px] border-border accent-primary"
              {...register("rememberMe")}
            />
            <span className="text-sm text-text-muted">Remember me</span>
          </label>
          <Link
            to="/forgot-password"
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full gap-2 shadow-lg shadow-primary/20 active:translate-y-px"
          size="lg"
          isLoading={isLoading}
        >
          {!isLoading && <ArrowRight className="size-4" />}
          Sign in
        </Button>
      </form>

      <p className="pt-8 text-center text-sm text-text-muted">
        New to CardEase?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary transition-colors hover:text-primary-hover"
        >
          Create an account
        </Link>
      </p>

      <div className="mt-auto pt-10">
        <p className="mx-auto max-w-[19rem] text-center text-xs leading-relaxed text-text-muted">
          By continuing, you agree to our{" "}
          <Link to="/terms" className="underline decoration-border underline-offset-2 transition-colors hover:text-text">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" className="underline decoration-border underline-offset-2 transition-colors hover:text-text">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
