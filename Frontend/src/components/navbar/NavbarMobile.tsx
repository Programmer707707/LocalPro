import { useNavigate } from "react-router-dom"
import { Search, Heart, LogOut, User, Eye, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ThemeToggle"
import { CATEGORY_ICONS } from "@/lib/category-icons"
import { getCategoryLabel } from "@/lib/category-utils"
import type { Category, User as UserType } from "@/types"

interface Props {
  user: UserType | null
  categories: Category[]
  isHomePage: boolean
  isContactPage: boolean
  isSearchPage: boolean
  onClose: () => void
  onLogout: () => void
}

export default function NavbarMobile({
  user, categories, isHomePage, isContactPage, isSearchPage, onClose, onLogout
}: Props) {
  const navigate = useNavigate()

  const go = (path: string) => {
    onClose()
    navigate(path)
  }

  return (
    <div className="fixed inset-0 z-40 bg-white dark:bg-[hsl(222_47%_11%)] md:hidden">
      <div className="mx-auto max-w-7xl h-full overflow-y-auto overscroll-contain px-4 pb-4 pt-[88px] space-y-5 sm:px-6 lg:px-8">

        <div className="px-2">
          <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-foreground">Theme</p>
              <p className="text-xs text-muted-foreground">Tap once to switch light and dark mode</p>
            </div>
            <ThemeToggle mode="direct" />
          </div>
        </div>

        {!isHomePage && (
          <div className="px-2">
            <Button type="button" variant="ghost" onClick={() => go("/")}
              className="w-full h-11 rounded-2xl font-semibold">Home</Button>
          </div>
        )}

        {!isContactPage && (
          <div className="px-2">
            <Button type="button" variant="ghost" onClick={() => go("/contact")}
              className="w-full h-11 rounded-2xl font-semibold">Contact Us</Button>
          </div>
        )}

        {!isSearchPage && (
          <div className="px-2">
            <Button type="button" onClick={() => go("/search")}
              className="w-full h-11 rounded-2xl bg-primary text-white font-semibold shadow-md shadow-primary/20">
              <Search className="mr-2 h-4 w-4" />Search Professionals
            </Button>
          </div>
        )}

        {!isSearchPage && (
          <div className="px-2">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-3 mb-3">
              Top Categories
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
              {categories.map((cat) => (
                <button key={cat.id} onClick={() => go(`/search?category_slug=${cat.slug}`)}
                  className="flex items-center gap-3 px-3 py-3 rounded-xl bg-muted/30 hover:bg-primary/10 text-sm text-foreground transition-all text-left">
                  <span className="text-lg">{CATEGORY_ICONS[cat.slug] ?? "🔹"}</span>
                  <span className="font-semibold line-clamp-1">{getCategoryLabel(cat)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-2 pt-4 border-t border-border/50">
          {user ? (
            <div className="grid gap-2">
              {user.role === "customer" ? (
                <>
                  <Button variant="ghost" className="justify-start h-12 rounded-xl px-4" onClick={() => go("/favorites")}>
                    <Heart className="mr-3 h-5 w-5 text-muted-foreground" />Favorites
                  </Button>
                  <Button variant="ghost" className="justify-start h-12 rounded-xl px-4" onClick={() => go("/profile")}>
                    <User className="mr-3 h-5 w-5 text-muted-foreground" />My Profile
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" className="justify-start h-12 rounded-xl px-4" onClick={() => go(`/professionals/${user.id}`)}>
                    <Eye className="mr-3 h-5 w-5 text-muted-foreground" />View Profile
                  </Button>
                  <Button variant="ghost" className="justify-start h-12 rounded-xl px-4" onClick={() => go("/profile/edit")}>
                    <User className="mr-3 h-5 w-5 text-muted-foreground" />Edit Profile
                  </Button>
                  <Button variant="ghost" className="justify-start h-12 rounded-xl px-4" onClick={() => go("/portfolio")}>
                    <ImageIcon className="mr-3 h-5 w-5 text-muted-foreground" />Portfolio
                  </Button>
                </>
              )}
              <Button variant="ghost"
                className="justify-start h-12 rounded-xl px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={onLogout}>
                <LogOut className="mr-3 h-5 w-5" />Logout
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-12 rounded-2xl font-bold" onClick={() => go("/login")}>Login</Button>
              <Button className="h-12 rounded-2xl bg-primary text-white font-bold" onClick={() => go("/register")}>Join Now</Button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}