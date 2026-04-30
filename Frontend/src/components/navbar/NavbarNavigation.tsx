import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Search, ChevronDown, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ThemeToggle"
import NavbarUserMenu from "./NavbarUserMenu"
import { CATEGORY_ICONS } from "@/lib/category-icons"
import { getCategoryLabel, getCategorySuggestions } from "@/lib/category-utils"
import type { Category, User } from "@/types"

interface Props {
  user: User | null
  categories: Category[]
  profileImageUrl?: string | null
  initials: string
  isHomePage: boolean
  isContactPage: boolean
  isSearchPage: boolean
  onLogout: () => void
}

export default function NavbarNavigation({
  user, categories, profileImageUrl, initials,
  isHomePage, isContactPage, isSearchPage, onLogout
}: Props) {
  const navigate = useNavigate()
  const [categoriesOpen, setCategoriesOpen] = useState(false)

  return (
    <>
      <nav className="hidden md:flex items-center gap-4 flex-1 justify-center">
        {!isHomePage && (
          <Button variant="ghost" onClick={() => navigate("/")}
            className="rounded-full px-4 font-medium text-foreground/80 hover:text-foreground">
            Home
          </Button>
        )}

        {!isContactPage && user && (
          <Button variant="ghost" onClick={() => navigate("/contact")}
            className="rounded-full px-4 font-medium text-foreground/80 hover:text-foreground">
            Contact Us
          </Button>
        )}

        {!isSearchPage && (
          <div className="relative">
            <Button
              variant="ghost"
              className={`flex items-center gap-1.5 font-medium rounded-full px-4 transition-colors ${categoriesOpen ? "bg-accent text-foreground" : "text-foreground/80 hover:text-foreground"}`}
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              onBlur={() => setTimeout(() => setCategoriesOpen(false), 200)}
            >
              Categories
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${categoriesOpen ? "rotate-180" : ""}`} />
            </Button>

            {categoriesOpen && (
              <div className="absolute top-full left-0 mt-2 w-80 bg-popover border border-border rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-3 border-b border-border/50 bg-muted/30">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">Browse Services</p>
                </div>
                <div className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin">
                  {categories.map((cat) => {
                    const suggestions = getCategorySuggestions(cat, 2)
                    return (
                      <button
                        key={cat.id}
                        onClick={() => { navigate(`/search?category_slug=${cat.slug}`); setCategoriesOpen(false) }}
                        className="w-full flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-accent text-sm text-foreground transition-all text-left group"
                      >
                        <span className="text-xl shrink-0 bg-background w-10 h-10 flex items-center justify-center rounded-lg border border-border/50 shadow-sm group-hover:border-primary/30 transition-colors">
                          {CATEGORY_ICONS[cat.slug] ?? "🔹"}
                        </span>
                        <div className="flex flex-col">
                          <p className="font-semibold leading-tight group-hover:text-primary transition-colors">
                            {getCategoryLabel(cat)}
                          </p>
                          {suggestions.length > 0 && (
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {suggestions.join(", ")}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {!isSearchPage && (
          <Button variant="outline" onClick={() => navigate("/search")}
            className="flex items-center gap-2 rounded-full px-6 font-semibold text-primary border-primary hover:bg-primary/5 shadow-sm transition-all active:scale-95">
            <Search className="h-4 w-4" />
            <span>Search professionals</span>
          </Button>
        )}
      </nav>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 mr-2">
          <ThemeToggle />
        </div>

        {user ? (
          <>
            <Button variant="ghost" size="sm"
              className="hidden lg:flex items-center gap-1.5 text-foreground/80 hover:text-foreground hover:bg-primary/5 rounded-full px-4"
              onClick={() => navigate("/favorites")}>
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">Favorites</span>
            </Button>
            <NavbarUserMenu
              user={user}
              profileImageUrl={profileImageUrl}
              initials={initials}
              onLogout={onLogout}
            />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/login")}
              className="hidden sm:flex font-semibold text-foreground/80 hover:text-foreground rounded-full px-5">
              Login
            </Button>
            <Button size="sm" onClick={() => navigate("/register")}
              className="bg-primary hover:bg-primary/90 text-white font-bold rounded-full px-6 shadow-md shadow-primary/20 transition-all active:scale-95">
              Join
            </Button>
          </div>
        )}
      </div>
    </>
  )
}