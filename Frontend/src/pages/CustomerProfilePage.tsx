import { useEffect, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import LoadingSpinner from "@/components/LoadingSpinner"
import { getCustomerProfile, updateCustomerProfile, getImageKitAuth, updateUser, deleteMyAccount } from "@/api/profile"
import { useAuth } from "@/context/AuthContext"
import { toast } from "sonner"
import type { City } from "@/types"
import { getErrorMessage } from "@/lib/error-messages"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import CustomerHeader from "@/components/customer-profile/CustomerHeader"
import CustomerPhoto from "@/components/customer-profile/CustomerPhoto"
import CustomerPersonalInfo from "@/components/customer-profile/CustomerPersonalInfo"
import CustomerAccountInfo from "@/components/customer-profile/CustomerAccountInfo"

export default function CustomerProfilePage() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [cityId, setCityId] = useState<number | null>(null)
  const [cityName, setCityName] = useState("")
  const cityRequired = cityId === null
  const [phone, setPhone] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const { data: profile, isLoading } = useQuery({
    queryKey: ["customer-profile"],
    queryFn: getCustomerProfile,
  })

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name ?? "")
      setLastName(user.last_name ?? "")
    }
  }, [user])

  useEffect(() => {
    if (profile) {
      setCityId(profile.city_id ?? null)
      setCityName(profile.city_name ?? profile.city ?? "")
      setPhone(profile.phone ?? "")
    }
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: updateCustomerProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customer-profile"] })
      queryClient.invalidateQueries({ queryKey: ["me"] })
    }
  })

  const handleSave = async () => {
    if (!cityId) {
      toast.error("Please select a city before saving.")
      return
    }
    try {
      await Promise.all([
        updateMutation.mutateAsync({ city_id: cityId, phone }),
        updateUser({ first_name: firstName, last_name: lastName })
      ])
      setIsEditing(false)
      toast.success("Profile updated successfully!")
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleCancel = () => {
    setFirstName(user?.first_name ?? "")
    setLastName(user?.last_name ?? "")
    setCityId(profile?.city_id ?? null)
    setCityName(profile?.city_name ?? profile?.city ?? "")
    setPhone(profile?.phone ?? "")
    setIsEditing(false)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const auth = await getImageKitAuth()
      const formData = new FormData()
      formData.append("file", file)
      formData.append("publicKey", auth.publicKey)
      formData.append("signature", auth.signature)
      formData.append("expire", String(auth.expire))
      formData.append("token", auth.token)
      formData.append("fileName", `customer_${user?.id}`)

      const res = await fetch(import.meta.env.VITE_IMAGEKIT_UPLOAD_URL, { method: "POST", body: formData })
      const data = await res.json()

      if (data.url) {
        await updateCustomerProfile({ profile_image_url: data.url })
        queryClient.invalidateQueries({ queryKey: ["customer-profile"] })
        toast.success("Profile photo updated.")
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setUploadingImage(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      await deleteMyAccount()
      toast.success("Account deleted successfully.")
      await logout()
    } catch (error) {
      toast.error(getErrorMessage(error))
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  if (isLoading) return (
    <div className="flex min-h-screen items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  )

  const displayName = [firstName, lastName].map((name) => name.trim()).filter(Boolean).join(" ")
  const initials = [firstName, lastName]
    .map((name) => name.trim()[0])
    .filter((value): value is string => Boolean(value))
    .join("")
    .toUpperCase() || (user?.email?.trim()[0]?.toUpperCase() ?? "?")

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <CustomerHeader role={user?.role} />
        <div className="space-y-6">
          {cityRequired && (
            <div className="rounded-xl border border-yellow-200 bg-yellow-50 text-yellow-800 text-sm px-4 py-3">Please select a city before saving.</div>
          )}
          <CustomerPhoto
            profileImageUrl={profile?.profile_image_url}
            fullName={displayName || user?.email || ""}
            initials={initials}
            uploadingImage={uploadingImage}
            onImageUpload={handleImageUpload}
          />
          <CustomerPersonalInfo
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            firstName={firstName}
            setFirstName={setFirstName}
            lastName={lastName}
            setLastName={setLastName}
            cityId={cityId}
            cityName={cityName}
            setCity={(city: City | null) => {
              setCityId(city?.id ?? null)
              setCityName(city?.display_name ?? "")
            }}
            phone={phone}
            setPhone={setPhone}
            onSave={handleSave}
            onCancel={handleCancel}
            isPending={updateMutation.isPending}
            cityRequired={cityRequired && isEditing}
          />
          <CustomerAccountInfo email={user?.email} role={user?.role} />

          <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-destructive mb-1">Danger Zone</h2>
            <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
            {!showDeleteConfirm ? (
              <Button
                variant="outline"
                className="border-destructive/50 text-destructive hover:bg-destructive hover:text-white gap-2 rounded-xl"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 className="w-4 h-4" />Delete Account</Button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-destructive font-medium">Are you sure? This cannot be undone.</p>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="rounded-xl"
                >
                  {deleting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Deleting...</div>
                  ) : "Yes, delete my account"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={deleting}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded-xl"
                >Cancel</Button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
