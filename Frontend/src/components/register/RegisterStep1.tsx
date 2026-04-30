import { Link } from "react-router-dom"
import { Eye, EyeOff, UserPlus, User, Briefcase } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type Role = "customer" | "professional"

interface Props {
  firstName: string
  lastName: string
  email: string
  password: string
  showPassword: boolean
  role: Role
  loading: boolean
  errorMessage: string | null
  errors: string[]
  onFirstNameChange: (v: string) => void
  onLastNameChange: (v: string) => void
  onEmailChange: (v: string) => void
  onPasswordChange: (v: string) => void
  onTogglePassword: () => void
  onRoleChange: (r: Role) => void
  onSubmit: (e: React.FormEvent) => void
}

export default function RegisterStep1({
  firstName, lastName, email, password, showPassword,
  role, loading, errorMessage, errors,
  onFirstNameChange, onLastNameChange, onEmailChange,
  onPasswordChange, onTogglePassword, onRoleChange, onSubmit
}: Props) {
  return (
    <>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Create account</h2>
        <p className="text-muted-foreground mt-2">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {(["customer", "professional"] as Role[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onRoleChange(r)}
            className={cn(
              "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200",
              role === r
                ? "border-primary bg-primary/5 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-primary/40"
            )}
          >
            {r === "customer" ? <User className="w-6 h-6" /> : <Briefcase className="w-6 h-6" />}
            <div className="text-center">
              <p className="font-semibold text-sm capitalize">
                {r === "customer" ? "Customer" : "Professional"}
              </p>
              <p className="text-xs opacity-70 mt-0.5">
                {r === "customer" ? "Find professionals" : "Offer services"}
              </p>
            </div>
          </button>
        ))}
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {errorMessage}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" placeholder="John" value={firstName}
              onChange={(e) => onFirstNameChange(e.target.value)} required autoComplete="given-name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" placeholder="Smith" value={lastName}
              onChange={(e) => onLastNameChange(e.target.value)} required autoComplete="family-name" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@example.com" value={email}
            onChange={(e) => onEmailChange(e.target.value)} required autoComplete="email" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 characters"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
              autoComplete="new-password"
              className="pr-11"
            />
            <button type="button" onClick={onTogglePassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4].map((level) => (
              <div key={level} className={cn(
                "h-1 flex-1 rounded-full bg-muted",
                password.length > 0 && level === 1 && "bg-red-500",
                password.length >= 8 && level <= 3 && "bg-blue-500",
                password.length >= 12 && level <= 4 && "bg-primary"
              )} />
            ))}
          </div>

          {errors.map((item) => (
            <p key={item} className="text-xs text-destructive">{item}</p>
          ))}
        </div>

        <Button type="submit" disabled={loading} className="w-full h-11 mt-2">
          {loading ? "Creating account..." : <><UserPlus className="w-4 h-4 mr-2" />Create account</>}
        </Button>
      </form>
    </>
  )
}