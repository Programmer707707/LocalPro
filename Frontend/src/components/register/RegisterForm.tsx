import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Shield } from "lucide-react"
import * as authApi from "@/api/auth"
import { getErrorMessage } from "@/lib/error-messages"
import RegisterStep1 from "./RegisterStep1"
import RegisterStep2 from "./RegisterStep2"

type Role = "customer" | "professional"

export default function RegisterForm() {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<Role>("customer")
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [otpStep, setOtpStep] = useState(false)
  const [otp, setOtp] = useState("")
  const [resendCooldown, setResendCooldown] = useState(0)

  const validatePassword = (pass: string) => {
    const newErrors: string[] = []
    if (pass.length < 8) newErrors.push("Password must be at least 8 characters long.")
    if (!/[A-Z]/.test(pass)) newErrors.push("Password must contain at least one uppercase letter.")
    if (!/[a-z]/.test(pass)) newErrors.push("Password must contain at least one lowercase letter.")
    if (!/\d/.test(pass)) newErrors.push("Password must contain at least one number.")
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pass)) newErrors.push("Password must contain at least one special character.")
    setErrors(newErrors)
    return newErrors
  }

  const startCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const registerPayload = {
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    email: email.trim(),
    password,
    role,
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    if (validatePassword(password).length > 0) return
    setLoading(true)
    try {
      await authApi.requestRegisterOtp(registerPayload)
      setOtpStep(true)
      startCooldown()
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "Registration failed. Please try again."))
    } finally {
      setLoading(false)
    }
  }

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setLoading(true)
    try {
      await authApi.verifyRegisterOtp({ ...registerPayload, code: otp.trim() })
      navigate("/login")
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "Invalid verification code. Please try again."))
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0) return
    setErrorMessage(null)
    try {
      await authApi.requestRegisterOtp(registerPayload)
      startCooldown()
    } catch (err: unknown) {
      setErrorMessage(getErrorMessage(err, "Failed to resend the code. Please try again."))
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

        {!otpStep ? (
          <RegisterStep1
            firstName={firstName}
            lastName={lastName}
            email={email}
            password={password}
            showPassword={showPassword}
            role={role}
            loading={loading}
            errorMessage={errorMessage}
            errors={errors}
            onFirstNameChange={setFirstName}
            onLastNameChange={setLastName}
            onEmailChange={setEmail}
            onPasswordChange={(v) => { setPassword(v); validatePassword(v) }}
            onTogglePassword={() => setShowPassword(!showPassword)}
            onRoleChange={setRole}
            onSubmit={handleSubmit}
          />
        ) : (
          <RegisterStep2
            email={email}
            otp={otp}
            loading={loading}
            errorMessage={errorMessage}
            resendCooldown={resendCooldown}
            onOtpChange={setOtp}
            onSubmit={handleOtpSubmit}
            onBack={() => { setOtpStep(false); setOtp(""); setErrorMessage(null) }}
            onResend={handleResend}
          />
        )}

      </div>
    </div>
  )
}