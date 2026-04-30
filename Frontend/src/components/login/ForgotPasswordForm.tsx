import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Shield, Eye, EyeOff, KeyRound, Mail, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import * as authApi from "@/api/auth"
import { getErrorMessage } from "@/lib/error-messages"

export default function ForgotPasswordForm() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [otpStep, setOtpStep] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  const validatePassword = (value: string) => {
    const nextErrors: string[] = []
    if (value.length < 8) nextErrors.push("Password must be at least 8 characters long.")
    if (!/[A-Z]/.test(value)) nextErrors.push("Password must contain at least one uppercase letter.")
    if (!/[a-z]/.test(value)) nextErrors.push("Password must contain at least one lowercase letter.")
    if (!/\d/.test(value)) nextErrors.push("Password must contain at least one number.")
    if (!/[!@#$%^&*(),.?\":{}|<>_\-\\/[\]+=`~;']/.test(value)) nextErrors.push("Password must contain at least one special character.")
    setErrors(nextErrors)
    return nextErrors
  }

  const startCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const response = await authApi.requestPasswordResetOtp({ email: email.trim() })
      setOtpStep(true)
      setSuccessMessage(response.message)
      startCooldown()
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "We couldn't start the password reset process. Please try again."))
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    if (validatePassword(password).length > 0) {
      setLoading(false)
      return
    }

    try {
      const response = await authApi.resetPassword({
        email: email.trim(),
        code: otp.trim(),
        password,
      })
      navigate("/login", {
        replace: true,
        state: { message: response.message },
      })
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "We couldn't reset your password. Please try again."))
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0) return
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const response = await authApi.requestPasswordResetOtp({ email: email.trim() })
      setSuccessMessage(response.message)
      startCooldown()
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "We couldn't resend the code. Please try again."))
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-foreground">
            Local<span className="text-primary">Pro</span>
          </span>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground tracking-tight">
            {otpStep ? "Reset password" : "Forgot password"}
          </h2>
          <p className="text-muted-foreground mt-2">
            {otpStep
              ? "Enter the code from your email and choose a new password."
              : "We'll email you a one-time code so you can set a new password."}
          </p>
          <p className="text-muted-foreground mt-2">
            Remembered it?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Back to sign in</Link>
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-sm text-foreground">
            {successMessage}
          </div>
        )}

        {!otpStep ? (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-muted/50 border-border/50 focus:bg-background pl-11"
                />
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl"
            >
              <span className="flex items-center gap-2">
                <KeyRound className="w-4 h-4" />
                {loading ? "Sending code..." : "Send reset code"}
              </span>
            </Button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="resetEmail" className="text-sm font-medium">Email address</Label>
              <Input
                id="resetEmail"
                type="email"
                value={email}
                readOnly
                className="h-11 rounded-xl bg-muted/50 border-border/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="otp" className="text-sm font-medium">Verification code</Label>
              <Input
                id="otp"
                inputMode="numeric"
                placeholder="Enter the 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                maxLength={6}
                className="h-11 rounded-xl bg-muted/50 border-border/50 focus:bg-background"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium">New password</Label>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0}
                  className="text-xs text-primary hover:underline disabled:text-muted-foreground disabled:no-underline"
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Choose a stronger password"
                  value={password}
                  autoComplete="new-password"
                  onChange={(e) => {
                    setPassword(e.target.value)
                    validatePassword(e.target.value)
                  }}
                  required
                  className="h-11 rounded-xl bg-muted/50 border-border/50 focus:bg-background pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm text-muted-foreground space-y-1">
                {errors.map((error) => (
                  <p key={error}>{error}</p>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOtpStep(false)
                  setOtp("")
                  setPassword("")
                  setErrors([])
                  setErrorMessage(null)
                  setSuccessMessage(null)
                }}
                className="h-11 flex-1 rounded-xl"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Change email
                </span>
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="h-11 flex-1 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl"
              >
                {loading ? "Resetting..." : "Reset password"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
