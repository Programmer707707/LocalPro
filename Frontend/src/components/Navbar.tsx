import { useState, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { Shield, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"
import { useQuery } from "@tanstack/react-query"
import { getCategories } from "@/api/categories"
import { getCustomerProfile, getProfessionalProfile } from "@/api/profile"
import type { Category } from "@/types"
import NavbarNavigation from "./navbar/NavbarNavigation"
import NavbarMobile from "./navbar/NavbarMobile"

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 1000 * 60 * 10,
  })

  const { data: customerProfile } = useQuery({
    queryKey: ["customer-profile"],
    queryFn: getCustomerProfile,
    enabled: !!user && user.role === "customer",
    staleTime: 1000 * 60 * 5,
  })

  const { data: professionalProfile } = useQuery({
    queryKey: ["professional-profile"],
    queryFn: getProfessionalProfile,
    enabled: !!user && user.role === "professional",
    staleTime: 1000 * 60 * 5,
  })

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const profileImageUrl = user?.role === "customer"
    ? customerProfile?.profile_image_url
    : professionalProfile?.profile_image_url

  const initials = user
    ? `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
    : ""

  const isHomePage = location.pathname === "/"
  const isContactPage = location.pathname === "/contact"
  const isSearchPage = location.pathname === "/search"

  const handleLogout = async () => {
    setMobileOpen(false)
    await logout()
  }

  return (
    <header className={`sticky top-0 z-50 isolate w-full border-b border-border/50 bg-white dark:bg-[hsl(222_47%_11%)] ${
      mobileOpen ? "shadow-md" : ""
    } transition-[padding,box-shadow] duration-300 ${scrolled ? "shadow-md py-1" : "py-2"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-[60] flex h-16 items-center justify-between gap-8 bg-white dark:bg-[hsl(222_47%_11%)]">

          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-foreground tracking-tight">
              Local<span className="text-primary">Pro</span>
            </span>
          </Link>

          <NavbarNavigation
            user={user}
            categories={categories}
            profileImageUrl={profileImageUrl}
            initials={initials}
            isHomePage={isHomePage}
            isContactPage={isContactPage}
            isSearchPage={isSearchPage}
            onLogout={handleLogout}
          />

          <Button variant="ghost" size="icon"
            className="relative z-[70] md:hidden rounded-full hover:bg-muted"
            onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {mobileOpen && (
          <NavbarMobile
            user={user}
            categories={categories}
            isHomePage={isHomePage}
            isContactPage={isContactPage}
            isSearchPage={isSearchPage}
            onClose={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />
        )}
      </div>
    </header>
  )
}