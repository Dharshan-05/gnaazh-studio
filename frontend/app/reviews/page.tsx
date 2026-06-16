"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { SectionTitle } from "@/components/section-title"
import { ReviewCard } from "@/components/review-card"
import { staggerContainer, fadeInUp } from "@/lib/animations"
import { Star } from "lucide-react"

interface Review {
  id: string
  customerName: string
  rating: number
  review: string
  eventType: string
  status: "Approved" | "Pending" | "Rejected"
  createdAt: string
}

const defaultReviews: Review[] = [
  {
    id: "rev_1",
    customerName: "Priya & Rahul",
    eventType: "Wedding Photography",
    rating: 5,
    review: "Amazing wedding coverage. The photos and videos were beautiful and delivered on time. Gnaazh Studio truly captured the essence of our special day. We couldn't have asked for better!",
    status: "Approved",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "rev_2",
    customerName: "Anita Sharma",
    eventType: "Pre-Wedding Shoot",
    rating: 5,
    review: "Professional team and very creative output. They made us feel so comfortable during the shoot. Highly recommended for anyone looking for quality work.",
    status: "Approved",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "rev_3",
    customerName: "Vikram & Meera",
    eventType: "Wedding + Videography",
    rating: 5,
    review: "They captured our wedding day perfectly. Excellent editing and album quality. The cinematic video still gives us goosebumps every time we watch it.",
    status: "Approved",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
]

export default function ReviewsPage() {
  const [mounted, setMounted] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setMounted(true)

    const fetchReviews = async () => {
      setIsLoading(true)
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/reviews`)

        if (!res.ok) {
          throw new Error(`Failed to fetch reviews: ${res.statusText}`)
        }

        const data = await res.json()

        const rawReviews = Array.isArray(data)
          ? data
          : (data && Array.isArray(data.data) ? data.data : []);

        if (rawReviews.length === 0) {
          setReviews(defaultReviews)
        } else {
          const mapped = rawReviews.map((row: any) => ({
            id: row.id,
            customerName: row.customer_name,
            rating: row.rating,
            review: row.review,
            eventType: row.event_type,
            status: row.status as Review["status"],
            createdAt: row.created_at
          }))
          setReviews(mapped)
        }
      } catch (e) {
        console.warn("Failed to load reviews from backend, falling back to defaults:", e)
        setReviews(defaultReviews)
      } finally {
        setIsLoading(false)
      }
    }

    fetchReviews()
  }, [])

  // Submit Review Form States
  const [submitting, setSubmitting] = useState(false)
  const [formName, setFormName] = useState("")
  const [formRating, setFormRating] = useState(5)
  const [formEventType, setFormEventType] = useState("Wedding Photography")
  const [formReview, setFormReview] = useState("")
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim() || !formReview.trim() || !formEventType.trim()) {
      setFormError("Please fill out all fields.")
      return
    }

    setSubmitting(true)
    setFormError(null)
    setFormSuccess(null)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer_name: formName,
          rating: formRating,
          review: formReview,
          event_type: formEventType
        })
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.message || "Failed to submit review.")
      }

      setFormSuccess("Thank you! Your review has been submitted for moderation and will appear once approved.")
      setFormName("")
      setFormReview("")
      setFormRating(5)
      setFormEventType("Wedding Photography")
    } catch (err: any) {
      console.error(err)
      setFormError(err.message || "Something went wrong. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // Filter approved reviews only
  const approvedReviews = reviews.filter((r) => r.status === "Approved")

  // Calculate average rating
  const averageRating = approvedReviews.length > 0
    ? (approvedReviews.reduce((acc, r) => acc + r.rating, 0) / approvedReviews.length).toFixed(1)
    : "5.0"

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <WhatsAppButton />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <SectionTitle
            subtitle="Testimonials"
            title="Client Reviews"
            description="Read heartfelt testimonials from couples and clients who trusted us with their precious moments."
          />

          {/* Overall Rating */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.05 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col items-center mt-8"
          >
            <div className="flex items-center gap-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-6 h-6 fill-primary text-primary"
                />
              ))}
            </div>
            <p className="text-2xl font-semibold text-foreground">
              {averageRating} out of 5
            </p>
            <p className="text-muted-foreground">
              Based on {approvedReviews.length} reviews
            </p>
          </motion.div>
        </div>
      </section>

      {/* Reviews Grid */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {mounted && !isLoading ? (
              approvedReviews.length > 0 ? (
                approvedReviews.map((review, index) => (
                  <motion.div key={review.id} variants={fadeInUp}>
                    <ReviewCard
                      name={review.customerName}
                      role={review.eventType}
                      content={review.review}
                      rating={review.rating}
                      index={index}
                    />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-muted-foreground font-light text-sm">
                  No approved reviews yet.
                </div>
              )
            ) : (
              defaultReviews.map((review, index) => (
                <div 
                  key={review.id} 
                  className="bg-card border border-border rounded-xl p-6 lg:p-8 opacity-30 animate-pulse h-[250px]"  
                />
              ))
            )}
          </motion.div>
        </div>
      </section>

      {/* Submit Your Review Section */}
      <section className="py-16 px-4 lg:px-8 border-t border-border/30 bg-secondary/5">
        <div className="container mx-auto max-w-2xl">
          <SectionTitle
            subtitle="Feedback"
            title="Submit Your Review"
            description="Share your experience with Gnaazh Studio. Your review will be moderated and displayed once approved."
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.05 }}
            transition={{ duration: 0.6 }}
            className="mt-12 bg-card/60 backdrop-blur-md rounded-2xl p-8 border border-border/80 shadow-xl space-y-6"
          >
            {formSuccess && (
              <div className="p-4 rounded-lg bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-sm font-light">
                {formSuccess}
              </div>
            )}

            {formError && (
              <div className="p-4 rounded-lg bg-red-950/50 border border-red-500/30 text-red-300 text-sm font-light">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Name */}
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground font-light">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Priya & Rahul"
                    className="w-full h-12 px-4 rounded-lg bg-secondary/30 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-light text-foreground"
                  />
                </div>

                {/* Event Type */}
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground font-light">Event Type</label>
                  <select
                    value={formEventType}
                    onChange={(e) => setFormEventType(e.target.value)}
                    className="w-full h-12 px-4 rounded-lg bg-secondary/30 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-light text-muted-foreground"
                  >
                    <option value="Wedding Photography">Wedding Photography</option>
                    <option value="Wedding Videography">Wedding Videography</option>
                    <option value="Candid Photography">Candid Photography</option>
                    <option value="Pre-Wedding Shoot">Pre-Wedding Shoot</option>
                    <option value="Modelling Photography">Modelling Photography</option>
                    <option value="Product Photography">Product Photography</option>
                    <option value="Cinematography">Cinematography</option>
                  </select>
                </div>
              </div>

              {/* Rating Selection */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setFormRating(star)}
                      className="focus:outline-none transition-transform active:scale-95"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= formRating
                            ? "text-primary fill-primary"
                            : "text-muted-foreground/30 hover:text-primary/50"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Text */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Your Review</label>
                <textarea
                  required
                  rows={4}
                  value={formReview}
                  onChange={(e) => setFormReview(e.target.value)}
                  placeholder="Tell us about your experience..."
                  className="w-full p-4 rounded-lg bg-secondary/30 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-sm font-light resize-none text-foreground"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full h-12 bg-primary text-primary-foreground font-medium rounded-lg gold-glow hover:bg-primary/90 transition-colors uppercase tracking-wider text-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.05 }}
            transition={{ duration: 0.8 }}
            className="bg-card rounded-2xl p-8 lg:p-12 text-center border border-border relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-32 h-32 border-l border-t border-primary/20" />
            <div className="absolute bottom-0 right-0 w-32 h-32 border-r border-b border-primary/20" />
            
            <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-foreground mb-4">
              Ready to Create Your Story?
            </h3>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join our family of happy clients. Let us capture your special moments with the same passion and excellence.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block"
            >
              <Link
                href="/contact?event=Review%20Inquiry"
                className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-lg font-medium gold-glow hover:bg-primary/90 transition-colors"
              >
                Book Your Session
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
