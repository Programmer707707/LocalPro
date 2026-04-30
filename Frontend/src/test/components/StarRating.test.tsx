import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import StarRating from "@/components/StarRating"

describe("StarRating", () => {
  it("renders correct number of stars and metadata", () => {
    render(<StarRating rating={4.5} maxStars={5} showValue reviewCount={120} />)
    
    const stars = screen.getAllByRole("button")
    expect(stars).toHaveLength(5)
    expect(screen.getByText("4.5")).toBeInTheDocument()
    expect(screen.getByText(/120/)).toBeInTheDocument()
  })
})
