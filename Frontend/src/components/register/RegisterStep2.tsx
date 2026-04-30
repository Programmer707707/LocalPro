import { KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Props {
  email: string
  otp: string
  loading: boolean
  errorMessage: string | null
  resendCooldown: number
  onOtpChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
  onBack: () => void
  onResend: () => void
}

export default function RegisterStep2({
  email, otp, loading, errorMessage, resendCooldown,
  onOtpChange, onSubmit, onBack, onResend
}: Props) {
  return (
    <>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground tracking-tight">Check your email</h2>
        <p className="text-muted-foreground mt-2">
          We sent a verification code to{" "}
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {errorMessage}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="otp" className="text-sm font-medium">Verification code</Label>
          <Input
            id="otp"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, ""))}
            required
            autoFocus
            className="h-11 rounded-xl bg-muted/50 border-border/50 focus:bg-background text-center text-xl tracking-widest"
          />
        </div>

        <Button type="submit" disabled={loading}
          className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-medium rounded-xl">
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Verifying...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Verify & Create Account
            </div>
          )}
        </Button>

        <div className="flex items-center justify-between text-sm">
          <button type="button" onClick={onBack}
            className="text-muted-foreground hover:text-foreground transition-colors">
            Back
          </button>
          <button type="button" onClick={onResend}
            disabled={resendCooldown > 0 || loading}
            className="text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed">
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
          </button>
        </div>
      </form>
    </>
  )
}