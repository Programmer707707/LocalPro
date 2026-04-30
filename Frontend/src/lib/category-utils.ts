type CategoryLike = {
  slug?: string
  name: string
  suggestions?: string[]
}

export function getCategoryLabel(category: CategoryLike): string {
  return category.name
}

export function getCategorySuggestions(category: CategoryLike,limit?: number): string[] {
  const suggestions = category.suggestions ?? []
  return typeof limit === "number" ? suggestions.slice(0, limit) : suggestions
}
