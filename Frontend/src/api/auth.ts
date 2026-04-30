import client from "@/api/client"
import type {
  LoginIn,
  RegisterIn,
  TokenOut,
  User,
  RegisterVerifyIn,
  ForgotPasswordRequestIn,
  ResetPasswordIn,
} from "@/types"

export const requestRegisterOtp = async (data: RegisterIn): Promise<{ message: string }> => {
  const response = await client.post<{ message: string }>("/auth/register/request-otp", data)
  return response.data
}

export const verifyRegisterOtp = async (data: RegisterVerifyIn): Promise<TokenOut> => {
  const response = await client.post<TokenOut>("/auth/register/verify-otp", data)
  return response.data
}

export const login = async (data: LoginIn): Promise<TokenOut> => {
  const response = await client.post<TokenOut>("/auth/login", data)
  return response.data
}

export const requestPasswordResetOtp = async (
  data: ForgotPasswordRequestIn
): Promise<{ message: string }> => {
  const response = await client.post<{ message: string }>("/auth/forgot-password/request-otp", data)
  return response.data
}

export const resetPassword = async (data: ResetPasswordIn): Promise<{ message: string }> => {
  const response = await client.post<{ message: string }>("/auth/forgot-password/reset", data)
  return response.data
}

export const logout = async (): Promise<void> => {
  await client.post("/auth/logout")
}

export const getMe = async (): Promise<User> => {
  const response = await client.get<User>("/users/me")
  return response.data
}
