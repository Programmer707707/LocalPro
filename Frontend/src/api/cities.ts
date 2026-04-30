import client from "@/api/client"
import type { City } from "@/types"

export const getCities = async (query?: string): Promise<City[]> => {
  const response = await client.get<City[]>("/cities/", {
    params: query ? { q: query } : undefined,
  })
  return response.data
}
