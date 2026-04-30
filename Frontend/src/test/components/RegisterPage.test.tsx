import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, beforeEach } from "vitest"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import RegisterPage from "@/pages/RegisterPage"
import type { RegisterIn, RegisterVerifyIn } from "@/types"

const mockNavigate = vi.fn()
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockRequestRegisterOtp = vi.fn()
const mockVerifyRegisterOtp = vi.fn()
vi.mock("@/api/auth", () => ({
  requestRegisterOtp: (data: RegisterIn) => mockRequestRegisterOtp(data),
  verifyRegisterOtp: (data: RegisterVerifyIn) => mockVerifyRegisterOtp(data),
}))

let queryClient: QueryClient

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>{children}</BrowserRouter>
  </QueryClientProvider>
)

describe("RegisterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false, gcTime: 0 },
        mutations: { retry: false, gcTime: 0 },
      },
    })
  })

  it("renders registration form correctly", () => {
    render(<RegisterPage />, { wrapper })
    expect(screen.getByPlaceholderText(/John/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /create account/i })).toBeInTheDocument()
  })

  it("navigates to correct location after successful registration", async () => {
    const user = userEvent.setup()
    mockRequestRegisterOtp.mockResolvedValueOnce({})
    mockVerifyRegisterOtp.mockResolvedValueOnce({ access_token: "token" })
    
    render(<RegisterPage />, { wrapper })
    
    await user.type(screen.getByPlaceholderText(/John/i), "John")
    await user.type(screen.getByPlaceholderText(/Smith/i), "Doe")
    await user.type(screen.getByPlaceholderText(/you@example.com/i), "john@test.com")
    await user.type(screen.getByPlaceholderText(/Min 8 characters/i), "Password123!")
    
    const submitBtn = screen.getByRole("button", { name: /create account/i })
    await user.click(submitBtn)

    await user.type(screen.getByLabelText(/verification code/i), "123456")
    await user.click(screen.getByRole("button", { name: /verify & create account/i }))
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/login")
    }, { timeout: 2000 })
  })

  it("handles registration failure", async () => {
    const user = userEvent.setup()
    mockRequestRegisterOtp.mockRejectedValue({
      response: { data: { detail: "email_already_used" } }
    })

    render(<RegisterPage />, { wrapper })
    
    await user.type(screen.getByPlaceholderText(/John/i), "John")
    await user.type(screen.getByPlaceholderText(/Smith/i), "Doe")
    await user.type(screen.getByPlaceholderText(/you@example.com/i), "error@test.com")
    await user.type(screen.getByPlaceholderText(/Min 8 characters/i), "Password123!")
    
    await user.click(screen.getByRole("button", { name: /create account/i }))
    
    await waitFor(() => {
      expect(screen.getByText(/email.*already registered/i)).toBeInTheDocument()
    })
  })
})
