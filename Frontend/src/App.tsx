import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner"
import type { ReactNode } from "react";
import HomePage from "@/pages/HomePage"
import LoginPage from "@/pages/LoginPage"
import ForgotPasswordPage from "@/pages/ForgotPasswordPage"
import RegisterPage from "@/pages/RegisterPage"
import SearchPage from "@/pages/SearchPage"
import ProfessionalProfilePage from "@/pages/ProfessionalProfilePage"
import CustomerProfilePage from "@/pages/CustomerProfilePage"
import FavoritesPage from "@/pages/FavoritesPage"
import PortfolioPage from "@/pages/PortfolioPage"
import ProfessionalProfileEdit from "@/pages/ProfessionalProfileEdit"
import ContactPage from "@/pages/ContactPage"
import Navbar from "./components/Navbar";
import NotFoundPage from "./pages/NotFoundPage";

const queryClient = new QueryClient()

function ProtectedRoute({children}: {children: ReactNode}){
  const {user} = useAuth()
  if(!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function ProfessionalRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) return null

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== "professional") {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function AppRoutes() {

  return (
    <>
      <Navbar/>
      <Routes>
        <Route path="/" element={<HomePage/>} />
        <Route path="/login" element={<LoginPage/>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage/>} />
        <Route path="/register" element={<RegisterPage/>} />
        <Route path="/contact" element={<ProtectedRoute><ContactPage/></ProtectedRoute>}/>
        <Route path="/search" element={<ProtectedRoute><SearchPage/></ProtectedRoute>}/>
        <Route path="/professionals/:id" element={<ProtectedRoute><ProfessionalProfilePage/></ProtectedRoute>} />

        <Route path="/profile" element={<ProtectedRoute><CustomerProfilePage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
        <Route path="/portfolio" element={<ProfessionalRoute><PortfolioPage /></ProfessionalRoute>} />
        <Route path="/profile/edit" element={<ProfessionalRoute><ProfessionalProfileEdit /></ProfessionalRoute>} />

        <Route path="*" element={<NotFoundPage/>} />
      </Routes>
    </>
  )
}

export default function App(){
  return (
    <ThemeProvider defaultTheme="light" storageKey="localpro-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <Toaster position="bottom-right" />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
