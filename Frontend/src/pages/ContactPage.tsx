import { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Send } from "lucide-react"
import { toast } from "sonner"
import { submitContactMessage } from "@/api/contact"
import { useAuth } from "@/context/AuthContext"
import { getErrorMessage } from "@/lib/error-messages"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function ContactPage() {
  const { user } = useAuth()
  const derivedFullName = useMemo(
    () => `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim(),
    [user?.first_name, user?.last_name]
  )
  const [fullName, setFullName] = useState<string | null>(null)
  const [message, setMessage] = useState("")

  const mutation = useMutation({
    mutationFn: submitContactMessage,
    onSuccess: () => {
      toast.success("Your message has been sent to the admin.")
      setMessage("")
    },
    onError: (error) => {
      toast.error(getErrorMessage(error))
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const resolvedFullName = (fullName ?? derivedFullName).trim()
    await mutation.mutateAsync({
      full_name: resolvedFullName,
      message: message.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Contact Us</h1>
          <p className="text-muted-foreground mt-2">
            Send us a message if you need help with your account, want to report
            a platform issue, or have a question about LocalPro.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>

            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={fullName ?? derivedFullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your question or issue..."
                className="min-h-40 resize-none"
                required
              />
              <div className="flex justify-between text-xs text-muted-foreground px-1">
                <span className={message.trim().length > 1900 ? "text-destructive" : ""}>
                  {message.trim().length} / 2000
                </span>
                {message.trim().length < 10 && (
                  <span>Minimum 10 characters</span>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={
                mutation.isPending ||
                (fullName ?? derivedFullName).trim().length < 2 ||
                message.trim().length < 10
              }
              className="w-full"
            >
              {mutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  Send Message
                </div>
              )}
            </Button>

          </form>
        </div>

        <div className="mt-6 text-sm text-muted-foreground text-center">
          You can also reach us at{" "}
          <span className="font-medium text-foreground">localpro.support@gmail.com</span>
        </div>

      </div>
    </div>
  )
}