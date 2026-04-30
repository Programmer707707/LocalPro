import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getCategories } from "@/api/categories"
import { getFavorites } from "@/api/favorites"
import { searchProfessionals } from "@/api/professionals"
import { useAuth } from "@/context/AuthContext"
import type { Category, City, Favorite, SearchResultsOut, SortOption } from "@/types"
import SearchTopBar from "@/components/search/SearchTopBar"
import SearchFiltersSidebar from "@/components/search/SearchFiltersSidebar"
import SearchResultsHeader from "@/components/search/SearchResultsHeader"
import SearchResultsGrid from "@/components/search/SearchResultsGrid"
import SearchPagination from "@/components/search/SearchPagination"

const PAGE_SIZE = 12

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [keyword, setKeyword] = useState(searchParams.get("keyword") ?? "")
  const [cityId, setCityId] = useState<number | null>(searchParams.get("city_id") ? Number(searchParams.get("city_id")) : null)
  const [cityName, setCityName] = useState(searchParams.get("city_name") ?? "")
  const [categorySlug, setCategorySlug] = useState(searchParams.get("category_slug") ?? "")
  const [minPrice, setMinPrice] = useState(searchParams.get("min_price") ?? "")
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max_price") ?? "")
  const [minRating, setMinRating] = useState(searchParams.get("min_rating") ?? "")
  const [sort, setSort] = useState<SortOption>((searchParams.get("sort") as SortOption) ?? "rating_desc")
  const [page, setPage] = useState(Number(searchParams.get("page") ?? 1))
  const [showFilters, setShowFilters] = useState(false)
  const [debouncedCityId, setDebouncedCityId] = useState(cityId)
  const [debouncedKeyword, setDebouncedKeyword] = useState(keyword)

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: getCategories,
    staleTime: 1000 * 60 * 10,
    placeholderData: (previousData) => previousData,
  })

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedCityId(cityId), 300)
    return () => clearTimeout(timer)
  }, [cityId])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword), 300)
    return () => clearTimeout(timer)
  }, [keyword])

  const queryParams = {
    keyword: debouncedKeyword || undefined,
    city_id: debouncedCityId ?? undefined,
    category_slug: categorySlug || undefined,
    min_price: minPrice ? Number(minPrice) : undefined,
    max_price: maxPrice ? Number(maxPrice) : undefined,
    min_rating: minRating ? Number(minRating) : undefined,
    sort: sort || undefined,
    page,
    page_size: PAGE_SIZE,
  }

  const { data: searchResults, isLoading, isFetching } = useQuery<SearchResultsOut>({
    queryKey: ["professionals", queryParams],
    queryFn: () => searchProfessionals(queryParams),
    staleTime: 1000 * 60 * 2,
  })

  const { data: favorites = [] } = useQuery<Favorite[]>({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    enabled: !!user,
    staleTime: 1000 * 60 * 2,
  })

  const professionals = searchResults?.items ?? []
  const totalCount = searchResults?.total_count ?? 0
  const favoriteIds = new Set(favorites.map((favorite) => favorite.professional_user_id))

  useEffect(() => {
    const params: Record<string, string> = {}
    if (debouncedKeyword) params.keyword = debouncedKeyword
    if (debouncedCityId) params.city_id = String(debouncedCityId)
    if (cityName) params.city_name = cityName
    if (categorySlug) params.category_slug = categorySlug
    if (minPrice) params.min_price = minPrice
    if (maxPrice) params.max_price = maxPrice
    if (minRating) params.min_rating = minRating
    if (sort) params.sort = sort
    if (page > 1) params.page = String(page)
    setSearchParams(params, {replace: true})
  }, [
    debouncedKeyword,
    debouncedCityId,
    cityName,
    categorySlug,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    setSearchParams,
  ])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
  }

  const handleClearFilters = () => {
    setKeyword("")
    setCityId(null)
    setCityName("")
    setCategorySlug("")
    setMinPrice("")
    setMaxPrice("")
    setMinRating("")
    setSort("rating_desc")
    setPage(1)
  }

  const handleCategoryClick = (slug: string) => {
    setCategorySlug(slug === categorySlug ? "" : slug)
    setPage(1)
  }

  const handleFavoriteChange = (professionalId: number, isFavorited: boolean) => {
    queryClient.setQueryData<Favorite[]>(["favorites"], (currentFavorites = []) => {
      if (isFavorited) {
        const alreadyExists = currentFavorites.some(
          (favorite) => favorite.professional_user_id === professionalId
        )
        if (alreadyExists) return currentFavorites

        return [
          ...currentFavorites,
          {
            professional_user_id: professionalId,
            professional: { first_name: "", last_name: "", email: "" },
            created_at: new Date().toISOString(),
          },
        ]
      }

      return currentFavorites.filter(
        (favorite) => favorite.professional_user_id !== professionalId
      )
    })
  }

  const activeFilterCount = [
    categorySlug,
    cityId,
    minPrice,
    maxPrice,
    minRating,
  ].filter(Boolean).length

  const selectedCategory = categories.find((c) => c.slug === categorySlug)

  return (
    <div className="min-h-screen bg-background">
      <SearchTopBar
        keyword={keyword}
        sort={sort}
        showFilters={showFilters}
        activeFilterCount={activeFilterCount}
        onKeywordChange={setKeyword}
        onSortChange={(value) => {
          setSort(value)
          setPage(1)
        }}
        onToggleFilters={() => setShowFilters(!showFilters)}
        onSubmit={handleSearch}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex gap-6">
          <SearchFiltersSidebar
            categories={categories}
            categorySlug={categorySlug}
            cityId={cityId}
            cityName={cityName}
            minPrice={minPrice}
            maxPrice={maxPrice}
            minRating={minRating}
            activeFilterCount={activeFilterCount}
            showFilters={showFilters}
            onClearFilters={handleClearFilters}
            onCategoryClick={handleCategoryClick}
            onCityChange={(city: City | null) => {
              setCityId(city?.id ?? null)
              setCityName(city?.display_name ?? "")
              setPage(1)
            }}
            onMinPriceChange={(value) => {
              setMinPrice(value)
              setPage(1)
            }}
            onMaxPriceChange={(value) => {
              setMaxPrice(value)
              setPage(1)
            }}
            onMinRatingChange={(value) => {
              setMinRating(value)
              setPage(1)
            }}
          />

          <div className="min-w-0 flex-1">
            <SearchResultsHeader
              selectedCategory={selectedCategory}
              categorySlug={categorySlug}
              cityName={cityName}
              minRating={minRating}
              resultCount={totalCount}
              isLoading={isLoading}
              onClearCategory={() => setCategorySlug("")}
              onClearCity={() => {
                setCityId(null)
                setCityName("")
              }}
              onClearRating={() => setMinRating("")}
            />

            <SearchResultsGrid
              professionals={professionals}
              isLoading={isLoading}
              isFetching={isFetching}
              pageSize={PAGE_SIZE}
              favoriteIds={favoriteIds}
              onFavoriteChange={handleFavoriteChange}
              onClearFilters={handleClearFilters}
            />

            <SearchPagination
              page={page}
              pageSize={PAGE_SIZE}
              totalCount={totalCount}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
