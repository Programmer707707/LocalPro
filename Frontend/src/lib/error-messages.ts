interface ErrorResponseDetail {
  detail?: string | string[] | { message?: string }
}

interface ErrorWithResponse {
  response?: {
    data?: ErrorResponseDetail
  }
}

const ERROR_MESSAGE_MAP: Record<string, string> = {
  invalid_token: "Your session has expired. Please log in again.",
  user_not_found: "User not found.",
  forbidden: "You do not have permission to perform this action.",
  account_disabled: "Your account is disabled.",
  email_already_used: "This email is already registered.",
  failed_to_send_email: "We couldn't send the email. Please try again.",
  invalid_or_expired_otp: "The code you entered is invalid or has expired.",
  invalid_credentials: "Invalid email or password.",
  weak_password: "Please choose a stronger password.",
  professional_profile_not_found: "Professional profile not found.",
  city_required_to_create_profile: "Please select a city to create your profile.",
  invalid_city_id: "Please select a valid city.",
  city_required: "Please select a city.",
  portfolio_limit_reached: "You can only upload up to 3 images.",
  profile_not_found: "Profile not found.",
  already_in_favorites: "This professional is already in your favorites.",
  cannot_favorite_yourself: "You cannot favorite yourself.",
  professional_not_found: "Professional not found.",
  not_in_favorites: "This professional is not in your favorites.",
  cannot_report_yourself: "You cannot report yourself.",
  already_reported: "You have already submitted a report.",
  review_not_found: "Review not found.",
  cannot_report_your_own_review: "You cannot report your own review.",
  cannot_review_yourself: "You cannot review yourself.",
  category_already_exists: "This category already exists.",
  review_already_exists: "You have already reviewed this professional.",
  already_reviewed: "You have already reviewed this professional.",
  only_customers_can_review: "Only customers can leave reviews.",
  failed_to_delete_account: "Failed to delete account. Please try again.",
  failed_to_send_contact_message: "We couldn't send your message. Please try again.",
}

const ERROR_FRIENDLY_MAP: Record<string, string> = {
  "Professional not found": "Professional not found.",
  "Review already exists": "You have already reviewed this professional.",
  "Only customers can review": "Only customers can leave reviews.",
}

const normalizeDetail = (detail: string) =>
  detail
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")

export const getErrorMessage = (
  error: unknown,
  fallbackMessage = "Something went wrong. Please try again."
): string => {
  const detail = (error as ErrorWithResponse)?.response?.data?.detail

  if (typeof detail === "string") {
    return (
      ERROR_MESSAGE_MAP[detail] ||
      ERROR_FRIENDLY_MAP[detail] ||
      ERROR_MESSAGE_MAP[normalizeDetail(detail)] ||
      fallbackMessage
    )
  }

  if (Array.isArray(detail)) {
    return "Please check your inputs and try again."
  }

  if (detail && typeof detail === "object" && "message" in detail) {
    const message = String(detail.message)
    return (
      ERROR_MESSAGE_MAP[message] ||
      ERROR_FRIENDLY_MAP[message] ||
      ERROR_MESSAGE_MAP[normalizeDetail(message)] ||
      fallbackMessage
    )
  }

  return fallbackMessage
}
