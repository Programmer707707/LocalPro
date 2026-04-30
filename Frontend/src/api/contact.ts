import client from "@/api/client"

export interface ContactMessageInput {
  full_name: string
  message: string
}

export const submitContactMessage = async (data: ContactMessageInput): Promise<void> => {
  await client.post("/contact", data)
}
