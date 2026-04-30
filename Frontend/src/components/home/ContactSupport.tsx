import { Mail } from "lucide-react"

export default function ContactSupport() {
  return (
    <section className="pb-16 px-4 mt-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-3xl border border-border/60 bg-gradient-to-br from-card via-card to-primary/5 px-6 py-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary/80">
                    Support
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    For extra inquiries and questions, you can also contact the LocalPro team directly.
                  </p>
                </div>
              </div>

              <a
                href="mailto:localpro.support@gmail.com"
                className="inline-flex items-center justify-center rounded-2xl border border-primary/20 bg-background px-4 py-3 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-primary/5"
              >
                localpro.support@gmail.com
              </a>
            </div>
          </div>
        </div>
      </section>
  )
}