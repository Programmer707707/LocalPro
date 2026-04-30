import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react"
import type { ReactNode } from "react"
import type { User, LoginIn } from "@/types"
import * as authApi from "@/api/auth"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (data: LoginIn) => Promise<User>
  logout: () => Promise<void>
  setAuthUser: (user: User | null) => void
  refreshUser: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async (): Promise<User | null> => {
    const token = localStorage.getItem("token")
    if (!token) {
      setUser(null)
      return null
    }

    try {
      const userData = await authApi.getMe()
      setUser(userData)
      return userData
    } catch {
      localStorage.removeItem("token")
      setUser(null)
      return null
    }
  }

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [])

  const login = async (data: LoginIn): Promise<User> => {
    const tokenData = await authApi.login(data)
    localStorage.setItem("token", tokenData.access_token)

    const userData = await authApi.getMe()
    setUser(userData)
    return userData
  }

  const logout = async (): Promise<void> => {
    try {
      await authApi.logout()
    } catch (error) {
      console.log("Logout failed: ", error);
    } finally {
      localStorage.removeItem("token")
      setUser(null)
      window.location.href = "/login"
    }
  }

  const setAuthUser = (nextUser: User | null) => {
    setUser(nextUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        setAuthUser,
        refreshUser,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  )
}

function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return context
}

export { useAuth }
