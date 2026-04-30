import { useEffect, useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { getCities } from "@/api/cities"
import type { City } from "@/types"
import { ChevronDown, Search } from "lucide-react"

interface CitySelectProps {
  valueId?: number | null
  valueName?: string
  placeholder?: string
  disabled?: boolean
  onChange: (city: City | null) => void
}

export default function CitySelect({ valueId, valueName, placeholder, disabled, onChange }: CitySelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current) return
      if (!containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const debouncedQuery = useDebouncedValue(query, 200)
  const normalizedQuery = debouncedQuery.trim() || undefined
  const { data: items = [], isFetching: loading } = useQuery({
    queryKey: ["cities", normalizedQuery],
    queryFn: () => getCities(normalizedQuery),
    enabled: open,
  })

  const selectedLabel = useMemo(() => {
    if (!valueId) return ""
    const match = items.find((c) => c.id === valueId)
    return match?.display_name ?? valueName ?? ""
  }, [items, valueId, valueName])

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          if (disabled) return
          setQuery(selectedLabel || valueName || "")
          setOpen((prev) => !prev)
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between rounded-lg border border-border bg-background px-3 text-left text-sm transition-colors",
          "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        <span className={cn(selectedLabel ? "text-foreground" : "text-muted-foreground")}>
          {selectedLabel || placeholder || "Enter city..."}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className={cn(
          "absolute z-50 mt-2 w-full rounded-xl border border-border bg-popover shadow-lg",
          "max-h-64 overflow-auto"
        )}>
          <div className="sticky top-0 z-10 border-b border-border/60 bg-popover p-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  onChange(null)
                }}
                placeholder="Enter city..."
                className="h-9 pl-8 text-sm"
              />
            </div>
          </div>
          {loading && (
            <div className="px-3 py-2 text-sm text-muted-foreground">Loading...</div>
          )}
          {!loading && items.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground">No results</div>
          )}
          {!loading && items.map((city) => (
            <button
              key={city.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery(city.display_name)
                onChange(city)
                setOpen(false)
              }}
              className={cn(
                "w-full text-left px-3 py-2 text-sm hover:bg-accent",
                valueId === city.id && "bg-accent"
              )}
            >
              {city.display_name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
