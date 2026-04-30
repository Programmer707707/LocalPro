import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Save, ArrowLeft, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import LoadingSpinner from "@/components/LoadingSpinner"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"
import { 
  getProfessionalProfile, updateProfessionalProfile, 
  updateProfessionalProfileImage, getImageKitAuth, updateUser,
  deleteMyAccount
} from "@/api/profile"
import { getCategories } from "@/api/categories"
import ProfilePhoto from "@/components/profile-edit/ProfilePhoto"
import BasicInfoFields from "@/components/profile-edit/BasicInfoFields"
import type { ProfessionalProfileFormData } from "@/components/profile-edit/BasicInfoFields"
import BioField from "@/components/profile-edit/BioField"
import CategorySelector from "@/components/profile-edit/CategorySelector"
import type { City, ProfessionalProfileUpdate } from "@/types"
import { getErrorMessage } from "@/lib/error-messages"

export default function ProfessionalProfileEdit() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState<ProfessionalProfileFormData>({
    firstName: "", lastName: "", city: "", phone: "",
    revolutTag: "", wiseTag: "", bio: "", serviceAreas: "",
    yearsExperience: 0, startingPrice: ""
  })
  const [cityId, setCityId] = useState<number | null>(null)
  const [cityName, setCityName] = useState("")
  const cityRequired = cityId === null
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([])
  const [uploadingImage, setUploadingImage] = useState(false)

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const updateState = <K extends keyof ProfessionalProfileFormData>(
    key: K,
    value: ProfessionalProfileFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }))

  const { data: profile, isLoading: loadingProfile } = useQuery({
    queryKey: ["professional-profile"],
    queryFn: getProfessionalProfile,
  })

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  })

  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: user?.first_name ?? "",
        lastName: user?.last_name ?? "",
        city: profile.city ?? "",
        phone: profile.phone ?? "",
        revolutTag: profile.revolut_tag ?? "",
        wiseTag: profile.wise_tag ?? "",
        bio: profile.bio ?? "",
        serviceAreas: profile.service_areas ?? "",
        yearsExperience: profile.years_experience ?? 0,
        startingPrice: profile.starting_price ? String(profile.starting_price) : ""
      })
      setCityId(profile.city_id ?? null)
      setCityName(profile.city_name ?? profile.city ?? "")
      setSelectedCategoryIds(profile.categories.map((category) => category.id))
    }
  }, [profile, user])

  const updateMutation = useMutation({
    mutationFn: (data: ProfessionalProfileUpdate) => updateProfessionalProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professional-profile"] })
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
        updateMutation.mutateAsync({
          city: formData.city,
          city_id: cityId,
          phone: formData.phone,
          bio: formData.bio,
          service_areas: formData.serviceAreas,
          years_experience: formData.yearsExperience,
          starting_price: formData.startingPrice ? Number(formData.startingPrice) : null,
          category_ids: selectedCategoryIds,
          revolut_tag: formData.revolutTag || null,
          wise_tag: formData.wiseTag || null,
        }),
        updateUser({ first_name: formData.firstName, last_name: formData.lastName }),
      ])
      toast.success("Profile Updated Successfully")
      navigate(`/professionals/${user?.id}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingImage(true)
    try {
      const auth = await getImageKitAuth()
      const fd = new FormData()
      fd.append("file", file)
      fd.append("fileName", `professional_${user?.id}`)
      fd.append("publicKey", auth.publicKey)
      fd.append("signature", auth.signature)
      fd.append("expire", String(auth.expire))
      fd.append("token", auth.token)

      const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body: fd })
      const data = await response.json()
      if (data.url) {
        await updateProfessionalProfileImage(data.url)
        queryClient.invalidateQueries({ queryKey: ["professional-profile"] })
        toast.success("Profile image updated!")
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

  if (loadingProfile) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8 gap-3">
          <button
            onClick={() => navigate(`/professionals/${user?.id}`)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />Back to Profile</button>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => navigate(`/professionals/${user?.id}`)}
              className="rounded-xl"
            >View Profile</Button>
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending || cityRequired}
              className="rounded-xl gap-2"
            >
              <Save className="w-4 h-4" />Save Changes</Button>
          </div>
        </div>

        {cityRequired && (
          <div className="rounded-xl border border-yellow-200 bg-yellow-50 text-yellow-800 text-sm px-4 py-3 mb-5">Please select a city before saving.</div>
        )}

        <div className="space-y-5">
          <ProfilePhoto
            profileImageUrl={profile?.profile_image_url}
            fullName={[formData.firstName, formData.lastName].map((name) => name.trim()).filter(Boolean).join(" ")}
            initials={
              [formData.firstName, formData.lastName]
                .map((name) => name.trim()[0])
                .filter((value): value is string => Boolean(value))
                .join("")
                .toUpperCase() || (user?.email?.trim()[0]?.toUpperCase() ?? "?")
            }
            uploadingImage={uploadingImage}
            onImageUpload={handleImageUpload}
          />
          <BasicInfoFields
            formData={formData}
            setFormData={updateState}
            cityId={cityId}
            cityName={cityName}
            onCityChange={(city: City | null) => {
              setCityId(city?.id ?? null)
              setCityName(city?.display_name ?? "")
              updateState("city", city?.display_name ?? "")
            }}
          />
          <BioField bio={formData.bio} onChange={(val) => updateState("bio", val)} />
          <CategorySelector
            categories={categories}
            selectedIds={selectedCategoryIds}
            onToggle={(id) => setSelectedCategoryIds(prev =>
              prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
            )}
          />

          <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-destructive mb-1">Danger Zone</h2>
            <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data including your profile, portfolio, and reviews. This action cannot be undone.</p>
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
