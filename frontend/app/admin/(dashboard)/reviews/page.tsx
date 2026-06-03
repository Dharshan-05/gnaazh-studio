"use client"

import { useState, useEffect, FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Star, Trash2, Check, X as XIcon, Edit, Plus, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Types
export interface Review {
  id: string
  customerName: string
  rating: number
  review: string
  eventType: string
  status: "Approved" | "Pending" | "Rejected"
  createdAt: string
}

// Initial mock data
const DEFAULT_REVIEWS: Review[] = [
  {
    id: "rev_1",
    customerName: "Priya & Rahul",
    eventType: "Wedding Photography",
    rating: 5,
    review: "Amazing wedding coverage. The photos and videos were beautiful and delivered on time. Gnaazh Studio truly captured the essence of our special day. We couldn't have asked for better!",
    status: "Approved",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
  },
  {
    id: "rev_2",
    customerName: "Anita Sharma",
    eventType: "Pre-Wedding Shoot",
    rating: 5,
    review: "Professional team and very creative output. They made us feel so comfortable during the shoot. Highly recommended for anyone looking for quality work.",
    status: "Approved",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
  },
  {
    id: "rev_3",
    customerName: "Vikram & Meera",
    eventType: "Wedding + Videography",
    rating: 5,
    review: "They captured our wedding day perfectly. Excellent editing and album quality. The cinematic video still gives us goosebumps every time we watch it.",
    status: "Approved",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() // 5 hours ago
  },
  {
    id: "rev_4",
    customerName: "Ananya & Rohan",
    eventType: "Wedding Videography",
    rating: 5,
    review: "The cinematic video of our wedding is something we watch over and over. Truly a work of art.",
    status: "Pending",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: "rev_5",
    customerName: "Kavitha & Raj",
    eventType: "Wedding Photography",
    rating: 4,
    review: "Great work by the team. Very professional and the photos came out beautiful.",
    status: "Pending",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
]

export default function ReviewsManagementPage() {
  const [mounted, setMounted] = useState<boolean>(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [filterStatus, setFilterStatus] = useState<"All" | "Approved" | "Pending" | "Rejected">("All")
  const [isLoading, setIsLoading] = useState<boolean>(true)
  
  // Modal & Form States
  const [showModal, setShowModal] = useState<boolean>(false)
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [customerName, setCustomerName] = useState("")
  const [eventType, setEventType] = useState("Wedding Photography")
  const [rating, setRating] = useState<number>(5)
  const [reviewText, setReviewText] = useState("")
  const [reviewStatus, setReviewStatus] = useState<Review["status"]>("Pending")
  
  const [isSaving, setIsSaving] = useState(false)

  // Toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(true)

  // Fetch reviews from Supabase
  const fetchReviews = async () => {
    setIsLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        throw new Error("Please login again")
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/admin/reviews`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to load reviews: ${res.statusText}`)
      }

      const data = await res.json()
      const rawReviews = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

      setReviews(rawReviews.map((row: any) => ({
        id: row.id,
        customerName: row.customer_name,
        rating: row.rating,
        review: row.review,
        eventType: row.event_type,
        status: row.status as Review["status"],
        createdAt: row.created_at
      })))
    } catch (e: any) {
      console.error("Failed to load reviews", e)
      showToast(e.message || "Failed to load reviews", false)
    } finally {
      setIsLoading(false)
    }
  }

  // Load safely on client mount
  useEffect(() => {
    setMounted(true)
    fetchReviews()
  }, [])

  // Toast notifier
  const showToast = (message: string, success: boolean) => {
    setToastMessage(message)
    setIsSuccess(success)
  }

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Approve single review
  const handleApprove = async (id: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        showToast("Please login again", false)
        return
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/admin/reviews/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: "Approved" })
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to approve review: ${res.statusText}`)
      }

      showToast("Review approved successfully!", true)
      fetchReviews()
    } catch (e: any) {
      console.error("Failed to approve review", e)
      showToast(e.message || "Failed to approve review", false)
    }
  }

  // Reject single review
  const handleReject = async (id: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        showToast("Please login again", false)
        return
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/admin/reviews/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status: "Rejected" })
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to reject review: ${res.statusText}`)
      }

      showToast("Review status set to Rejected.", true)
      fetchReviews()
    } catch (e: any) {
      console.error("Failed to reject review", e)
      showToast(e.message || "Failed to update review status", false)
    }
  }

  // Delete single review
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this review?")
    if (confirmed) {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/reviews/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to delete review: ${res.statusText}`)
        }

        showToast("Review deleted successfully!", true)
        fetchReviews()
      } catch (e: any) {
        console.error("Failed to delete review", e)
        showToast(e.message || "Failed to delete review", false)
      }
    }
  }

  // Open Modal Add Mode
  const handleAddOpen = () => {
    setEditingReview(null)
    setCustomerName("")
    setEventType("Wedding Photography")
    setRating(5)
    setReviewText("")
    setReviewStatus("Pending")
    setShowModal(true)
  }

  // Open Modal Edit Mode
  const handleEditOpen = (reviewItem: Review) => {
    setEditingReview(reviewItem)
    setCustomerName(reviewItem.customerName)
    setEventType(reviewItem.eventType)
    setRating(reviewItem.rating)
    setReviewText(reviewItem.review)
    setReviewStatus(reviewItem.status)
    setShowModal(true)
  }

  // Submit Handler for Modal
  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!customerName.trim() || !reviewText.trim()) {
      showToast("Please enter customer name and review content.", false)
      return
    }

    setIsSaving(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        showToast("Please login again", false)
        return
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

      if (editingReview) {
        // Edit Mode
        const res = await fetch(`${apiUrl}/admin/reviews/${editingReview.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            customer_name: customerName.trim(),
            event_type: eventType.trim(),
            rating,
            review: reviewText.trim(),
            status: reviewStatus
          })
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to update review: ${res.statusText}`)
        }

        showToast("Review updated successfully", true)
      } else {
        // Add Mode
        const res = await fetch(`${apiUrl}/admin/reviews`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            customer_name: customerName.trim(),
            event_type: eventType.trim(),
            rating,
            review: reviewText.trim(),
            status: reviewStatus
          })
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to add review: ${res.statusText}`)
        }

        showToast("Review added successfully", true)
      }

      setShowModal(false)
      fetchReviews()
    } catch (e: any) {
      console.error("Failed to save review", e)
      showToast(e.message || "Failed to save review", false)
    } finally {
      setIsSaving(false)
    }
  }

  // Filter items
  const filteredReviews = filterStatus === "All" 
    ? reviews 
    : reviews.filter(r => r.status === filterStatus)

  if (!mounted || isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-16 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border ${
              isSuccess 
                ? "bg-emerald-950/95 border-emerald-500/30 text-emerald-300" 
                : "bg-red-950/95 border-red-500/30 text-red-300"
            } backdrop-blur-xl min-w-[300px]`}
          >
            {isSuccess ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
            <span className="text-sm font-medium tracking-wide">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light text-foreground">Review Management</h1>
          <p className="text-muted-foreground font-light mt-1">Manage and moderate customer testimonials and site reviews.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground font-light mr-2">
            {reviews.filter(r => r.status === "Pending").length} pending reviews
          </span>
          <button 
            onClick={handleAddOpen}
            className="flex items-center justify-center gap-2 px-6 h-12 bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-all duration-300 gold-glow"
          >
            <Plus size={16} />
            Add Review
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-card border border-border p-4 rounded-xl">
        <div className="flex flex-wrap gap-2">
          {(["All", "Approved", "Pending", "Rejected"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors border ${
                filterStatus === status
                  ? "bg-primary text-primary-foreground border-primary gold-glow"
                  : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {status}
              <span className="ml-2 font-semibold">
                ({reviews.filter(r => status === "All" || r.status === status).length})
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
            <motion.div
              layout
              key={review.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border p-6 rounded-xl hover:border-primary/30 transition-colors shadow-md"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-foreground font-medium text-base">{review.customerName}</h3>
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded ${
                      review.status === "Approved" 
                        ? "bg-green-500/20 text-green-400" 
                        : review.status === "Pending" 
                          ? "bg-yellow-500/20 text-yellow-400" 
                          : "bg-red-500/20 text-red-400"
                    }`}>
                      {review.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          className={i < review.rating ? "fill-primary text-primary" : "text-muted-foreground"} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-primary font-medium">{review.eventType}</span>
                    <span className="text-xs text-muted-foreground">• {new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <p className="text-muted-foreground text-sm leading-relaxed italic">"{review.review}"</p>
                </div>

                {/* Moderation Controls */}
                <div className="flex items-center gap-2 pt-2 md:pt-0 shrink-0">
                  {review.status === "Pending" && (
                    <>
                      <button 
                        onClick={() => handleApprove(review.id)}
                        className="p-2 border border-border text-muted-foreground hover:text-green-400 hover:border-green-400 transition-colors rounded-lg bg-zinc-900/40"
                        title="Approve Review"
                      >
                        <Check size={16} />
                      </button>
                      <button 
                        onClick={() => handleReject(review.id)}
                        className="p-2 border border-border text-muted-foreground hover:text-red-400 hover:border-red-400 transition-colors rounded-lg bg-zinc-900/40"
                        title="Reject Review"
                      >
                        <XIcon size={16} />
                      </button>
                    </>
                  )}
                  {review.status === "Approved" && (
                    <button 
                      onClick={() => handleReject(review.id)}
                      className="p-2 border border-border text-muted-foreground hover:text-red-400 hover:border-red-400 transition-colors rounded-lg bg-zinc-900/40"
                      title="Set to Rejected"
                    >
                      <XIcon size={16} />
                    </button>
                  )}
                  {review.status === "Rejected" && (
                    <button 
                      onClick={() => handleApprove(review.id)}
                      className="p-2 border border-border text-muted-foreground hover:text-green-400 hover:border-green-400 transition-colors rounded-lg bg-zinc-900/40"
                      title="Set to Approved"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleEditOpen(review)}
                    className="p-2 border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors rounded-lg bg-zinc-900/40"
                    title="Edit Review"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(review.id)}
                    className="p-2 border border-border text-muted-foreground hover:text-destructive hover:border-destructive transition-colors rounded-lg bg-zinc-900/40"
                    title="Delete Review"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12 border border-dashed border-border rounded-xl">
            <p className="text-muted-foreground font-light text-sm">No reviews found in this status category.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-background/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-card border border-border p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-light text-foreground tracking-wide flex items-center gap-2">
                {editingReview ? <Edit className="text-primary w-5 h-5" /> : <Plus className="text-primary w-5 h-5" />}
                {editingReview ? "Modify Review Details" : "Construct Client Review"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <XIcon size={24} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Customer Name */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Customer Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="e.g. Priya & Rahul"
                />
              </div>

              {/* Event Type */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Event Type</label>
                <input
                  type="text"
                  required
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="e.g. Wedding Photography"
                />
              </div>

              {/* Rating */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Rating (1 to 5 Stars)</label>
                <select 
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-4 h-11 bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                  <option value={2}>2 Stars</option>
                  <option value={1}>1 Star</option>
                </select>
              </div>

              {/* Review Text */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Review Content</label>
                <textarea
                  rows={4}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full px-4 py-3 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none resize-none rounded-md"
                  placeholder="Share the beautiful testimonial details..."
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Moderation Status</label>
                <select 
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as Review["status"])}
                  className="w-full px-4 h-11 bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Modal actions */}
              <div className="flex gap-4 pt-4 border-t border-border/50">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isSaving}
                  className="flex-1 h-12 border border-border text-foreground hover:border-primary transition-colors text-xs uppercase tracking-widest font-semibold rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 gold-glow transition-all duration-300 text-xs uppercase tracking-widest font-semibold rounded-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isSaving ? "Saving..." : (editingReview ? "Update Review" : "Add Review")}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
