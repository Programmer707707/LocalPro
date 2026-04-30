import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import LoadingSpinner from "@/components/LoadingSpinner"
import ProfileCard from "@/components/profile/ProfileCard"
import DetailsCard from "@/components/profile/DetailsCard"
import PortfolioGrid from "@/components/profile/PortfolioGrid"
import ReviewsList from "@/components/profile/ReviewsList"
import ReviewModal from "@/components/profile/ReviewModal"
import ReportModal from "@/components/profile/ReportModal"
import ImageLightbox from "@/components/profile/ImageLightbox"
import { getPublicProfile } from "@/api/professionals"
import { getProfileCompleteness } from "@/api/profile"
import { getReviews, createReview } from "@/api/reviews"
import { addFavorite, removeFavorite, checkFavorite } from "@/api/favorites"
import { reportProfile, reportReview } from "@/api/reports"
import { useAuth } from "@/context/AuthContext"
import type { Review, ReviewCreate, ReportReason } from "@/types"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-messages"

export default function ProfessionalProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const professionalId = Number(id)

  const [showReviewModal, setShowReviewModal] = useState(false)
  const [showReportProfileModal, setShowReportProfileModal] = useState(false)
  const [showReportReviewModal, setShowReportReviewModal] = useState(false)
  const [reportingReviewId, setReportingReviewId] = useState<number | null>(null)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState("")
  const [reportReason, setReportReason] = useState<ReportReason>("spam")
  const [reportComment, setReportComment] = useState("")

  const { data: professional, isLoading } = useQuery({
    queryKey: ["professional", professionalId],
    queryFn: () => getPublicProfile(professionalId),
    enabled: !!professionalId,
  })

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["reviews", professionalId],
    queryFn: () => getReviews(professionalId),
    enabled: !!professionalId,
  })

  const { data: favoriteData } = useQuery({
    queryKey: ["favorite-check", professionalId],
    queryFn: () => checkFavorite(professionalId),
    enabled: !!user,
  })

  const FIELD_LABELS: Record<string, string> = {
    first_name: "First name",
    last_name: "Last name",
    city: "City",
    phone: "Phone number",
    bio: "Bio",
    profile_image: "Profile photo",
    categories: "Service categories",
    portfolio_images: "Portfolio images",
    starting_price: "Starting price",
    service_areas: "Service areas",
  }


  const { data: completeness } = useQuery({
    queryKey: ["professional-profile-completeness"],
    queryFn: getProfileCompleteness,
    enabled: !!user && user.role === "professional" && user.id === professionalId,
  })

  const isFavorited = favoriteData?.is_favorited ?? false
  const isOwnProfile = user?.id === professionalId;


  const favoriteMutation = useMutation({
    mutationFn: () =>
      isFavorited ? removeFavorite(professionalId) : addFavorite(professionalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorite-check", professionalId] })
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const reviewMutation = useMutation({
    mutationFn: (data: ReviewCreate) => createReview(professionalId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", professionalId] })
      queryClient.invalidateQueries({ queryKey: ["professional", professionalId] })
      setShowReviewModal(false)
      setReviewRating(0)
      setReviewComment("")
      toast.success("Review submitted successfully!")
    },
    onError: (error: unknown) => {
      setShowReviewModal(false)
      toast.error(getErrorMessage(error))
    },
  })

  const reportProfileMutation = useMutation({
    mutationFn: () =>
      reportProfile(professionalId, { reason: reportReason, comment: reportComment }),
    onSuccess: () => {
      setShowReportProfileModal(false)
      setReportComment("")
      setReportReason("spam")
      toast.success("Report submitted successfully!")
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const reportReviewMutation = useMutation({
    mutationFn: () =>
      reportReview(reportingReviewId!, { reason: reportReason, comment: reportComment }),
    onSuccess: () => {
      setShowReportReviewModal(false)
      setReportComment("")
      setReportReason("spam")
      setReportingReviewId(null)
      toast.success("Review reported successfully!")
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error))
    },
  })

  const handleReportReview = (reviewId: number) => {
    setReportingReviewId(reviewId)
    setShowReportReviewModal(true)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    )
  }

  if (!professional) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4">
        <p className="text-lg text-muted-foreground">Professional not found.</p>
        <Button onClick={() => navigate("/search")} variant="outline" className="rounded-full">Back to Search</Button>
      </div>
    )
  }

  const serviceAreas = professional.service_areas
    ? professional.service_areas.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />Back</button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-1">
            <ProfileCard
              professional={professional}
              isFavorited={isFavorited}
              favoritePending={favoriteMutation.isPending}
              onFavorite={() => favoriteMutation.mutate()}
              onReview={() => setShowReviewModal(true)}
              onReport={!isOwnProfile ? () => setShowReportProfileModal(true) : undefined}
              onEditProfile={isOwnProfile && user?.role === "professional" ? () => navigate("/profile/edit") : undefined}
              onOpenPortfolio={isOwnProfile && user?.role === "professional" ? () => navigate("/portfolio") : undefined}
            />
            <DetailsCard
              professional={professional}
              serviceAreas={serviceAreas}
            />
          </div>

          <div className="space-y-6 lg:col-span-2">
            {isOwnProfile && user?.role === "professional" && completeness && (
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-foreground">Profile completeness</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Only you can see this. Complete your profile to make it more informative for clients.
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                    {completeness.percentage}%
                  </span>
                </div>

                <Progress value={completeness.percentage} className="mt-4 h-2" />

                {completeness.missing.length > 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Missing: {completeness.missing.map((field) => FIELD_LABELS[field] ?? field).join(", ")}
                  </p>
                ) : (
                  <p className="mt-4 text-sm font-medium text-primary">
                    Your profile is complete.
                  </p>
                )}
              </div>
            )}

            {professional.bio && (
              <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                <h2 className="mb-3 text-xl font-bold tracking-tight text-foreground">About</h2>
                <p className="text-sm leading-7 text-muted-foreground">{professional.bio}</p>
              </div>
            )}

            <PortfolioGrid
              images={professional.portfolio_images ?? []}
              onImageClick={setSelectedImage}
            />

            <ReviewsList
              reviews={reviews}
              canAddReview={!!user && !isOwnProfile}
              onAddReview={() => setShowReviewModal(true)}
              onReportReview={handleReportReview}
            />
          </div>
        </div>
      </div>

      <ImageLightbox url={selectedImage} onClose={() => setSelectedImage(null)} />

      <ReviewModal
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        rating={reviewRating}
        comment={reviewComment}
        isPending={reviewMutation.isPending}
        onRatingChange={setReviewRating}
        onCommentChange={setReviewComment}
        onSubmit={() => {
          if (reviewRating === 0) return
          reviewMutation.mutate({ rating: reviewRating, comment: reviewComment || null })
        }}
      />

      <ReportModal
        open={showReportProfileModal}
        title="Report Profile"
        reason={reportReason}
        comment={reportComment}
        isPending={reportProfileMutation.isPending}
        professionalId = {id || ""}
        onClose={() => setShowReportProfileModal(false)}
        onReasonChange={setReportReason}
        onCommentChange={setReportComment}
        onSubmit={() => reportProfileMutation.mutate()}
      />

      <ReportModal
        open={showReportReviewModal}
        title="Report Review"
        reason={reportReason}
        comment={reportComment}
        isPending={reportReviewMutation.isPending}
        professionalId={id || ""}
        onClose={() => {
          setShowReportReviewModal(false)
          setReportingReviewId(null)
          setReportComment("")
          setReportReason("spam")
        }}
        onReasonChange={setReportReason}
        onCommentChange={setReportComment}
        onSubmit={() => reportReviewMutation.mutate()}
      />
    </div>
  )
}
