import { useQuery } from "@tanstack/react-query"
import { getCategories } from "@/api/categories"
import type { Category } from "@/types"
import Hero from "@/components/home/Hero"
import Categories from "@/components/home/Categories"
import HowItWorks from "@/components/home/HowItWorks"
import CTA from "@/components/home/CTA"
import { useAuth } from "@/context/AuthContext"
import ContactSupport from "@/components/home/ContactSupport"

export default function HomePage() {
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 1000 * 60 * 10,
})

  const {user} = useAuth()

  return (
    <div className="min-h-screen bg-background">
      <Hero/>

      <Categories categories={categories} />

      <HowItWorks />

      {!user && <CTA />}

      <ContactSupport/>
    </div>
  )
}
