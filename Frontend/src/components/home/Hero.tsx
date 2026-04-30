import { Search } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function Hero() {
  const navigate = useNavigate()

  const handleQuickSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const query = formData.get("q")
    if (query && String(query).trim()) {
      navigate(`/search?keyword=${query}`)
    } else {
      navigate("/search")
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-background pt-24 pb-32">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-20 -left-20 w-72 h-72 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl sm:text-7xl font-bold text-foreground tracking-tight mb-8">
            Find Trusted Local{" "}
            <span className="text-primary">Professionals</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-12">From home repair to legal consulting, we connect you with the best in your neighborhood. Verified, rated, and ready to help.</p>

          <form onSubmit={handleQuickSearch} className="group relative max-w-2xl mx-auto">
            <div className="relative flex items-center">
              <Search className="absolute left-5 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                name="q"
                type="text"
                placeholder="Search for services, cities, or professionals..."
                className="w-full h-16 pl-14 pr-32 bg-card border border-border shadow-2xl rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <button
                type="submit"
                className="absolute right-2 h-12 px-6 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all"
              >Search</button>
            </div>
          </form>

          <p className="mt-8 text-sm text-muted-foreground">
            Not sure what to search for?{" "}
            <button
              type="button"
              onClick={() => navigate("/search")}
              className="text-primary font-medium hover:underline"
            >Browse all services →</button>
          </p>
        </div>
      </div>
    </section>
  )
}
