"use client"

import { motion, useMotionValue, animate } from "framer-motion"
import Link from "next/link"
import { useRef, useEffect, useState } from "react"
import { SectionTitle } from "@/components/section-title"
import { ReviewCard } from "@/components/review-card"
import { Button } from "@/components/ui/button"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { easings } from "@/lib/animations"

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
    review: "Amazing wedding coverage. The photos and videos were beautiful and delivered on time. Gnaazh Studio truly captured the essence of our special day.",
    status: "Approved",
    createdAt: new Date().toISOString()
  },
  {
    id: "rev_2",
    customerName: "Anita Sharma",
    eventType: "Pre-Wedding Shoot",
    rating: 5,
    review: "Professional team and very creative output. They made us feel so comfortable during the shoot. Highly recommended for anyone looking for quality work.",
    status: "Approved",
    createdAt: new Date().toISOString()
  },
  {
    id: "rev_3",
    customerName: "Vikram & Meera",
    eventType: "Wedding + Videography",
    rating: 5,
    review: "They captured our wedding day perfectly. Excellent editing and album quality. The cinematic video still gives us goosebumps every time we watch it.",
    status: "Approved",
    createdAt: new Date().toISOString()
  },
]

export function ReviewsSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const x = useMotionValue(0)

  const [mounted, setMounted] = useState(false)
  const [activeReviews, setActiveReviews] = useState<Review[]>(defaultReviews)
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
        const rawReviews = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        if (rawReviews && rawReviews.length > 0) {
          const mapped = rawReviews.slice(0, 3).map((row: any) => ({
            id: row.id,
            customerName: row.customer_name,
            rating: row.rating,
            review: row.review,
            eventType: row.event_type,
            status: row.status as Review["status"],
            createdAt: row.created_at
          }))
          setActiveReviews(mapped)
        } else {
          setActiveReviews(defaultReviews)
        }
      } catch (e) {
        console.error("Failed to load reviews from backend on Home Page", e)
        setActiveReviews(defaultReviews)
      } finally {
        setIsLoading(false)
      }
    }

    fetchReviews()
  }, [])

  const checkScroll = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  useEffect(() => {
    checkScroll()
    window.addEventListener("resize", checkScroll)
    return () => window.removeEventListener("resize", checkScroll)
  }, [activeReviews])

  const scroll = (direction: "left" | "right") => {
    if (containerRef.current) {
      const scrollAmount = containerRef.current.clientWidth * 0.8
      const newScrollLeft = containerRef.current.scrollLeft + (direction === "left" ? -scrollAmount : scrollAmount)
      
      animate(containerRef.current.scrollLeft, newScrollLeft, {
        duration: 0.8,
        ease: easings.elegantOut,
        onUpdate: (value) => {
          if (containerRef.current) {
            containerRef.current.scrollLeft = value
          }
        },
        onComplete: checkScroll,
      })
    }
  }

  return (
    <section className="py-20 lg:py-32 bg-card overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle
          subtitle="Testimonials"
          title="What Our Clients Say"
          description="Read heartfelt testimonials from couples and clients who trusted us with their precious moments."
        />

        {/* Mobile/Tablet: Horizontal scroll with drag */}
        <div className="relative lg:hidden">
          <motion.div
            ref={containerRef}
            className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4"
            style={{ x }}
            onScroll={checkScroll}
          >
            {mounted && !isLoading ? (
              activeReviews.map((review, index) => (
                <motion.div
                  key={review.id || review.customerName}
                  className="min-w-[300px] sm:min-w-[350px]"
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.05 }}
                  transition={{ delay: index * 0.15, duration: 0.6, ease: easings.elegantOut }}
                >
                  <ReviewCard
                    name={review.customerName}
                    role={review.eventType}
                    rating={review.rating}
                    content={review.review}
                    index={index}
                  />
                </motion.div>
              ))
            ) : (
              defaultReviews.map((review, index) => (
                <div 
                  key={review.id} 
                  className="min-w-[300px] sm:min-w-[350px] bg-card border border-border rounded-xl h-[250px] opacity-30 animate-pulse" 
                />
              ))
            )}
          </motion.div>

          {/* Scroll indicators */}
          <div className="flex justify-center gap-3 mt-6">
            <motion.button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className={`p-2 rounded-full border transition-all duration-300 ${
                canScrollLeft 
                  ? "border-primary text-primary hover:bg-primary hover:text-primary-foreground" 
                  : "border-border text-muted-foreground opacity-50"
              }`}
              whileHover={canScrollLeft ? { scale: 1.1 } : {}}
              whileTap={canScrollLeft ? { scale: 0.95 } : {}}
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className={`p-2 rounded-full border transition-all duration-300 ${
                canScrollRight 
                  ? "border-primary text-primary hover:bg-primary hover:text-primary-foreground" 
                  : "border-border text-muted-foreground opacity-50"
              }`}
              whileHover={canScrollRight ? { scale: 1.1 } : {}}
              whileTap={canScrollRight ? { scale: 0.95 } : {}}
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Desktop: Grid layout */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-6 mb-12">
          {mounted && !isLoading ? (
            activeReviews.map((review, index) => (
              <ReviewCard
                key={review.id || review.customerName}
                name={review.customerName}
                role={review.eventType}
                rating={review.rating}
                content={review.review}
                index={index}
              />
            ))
          ) : (
            defaultReviews.map((review, index) => (
              <div 
                key={review.id} 
                className="bg-card border border-border rounded-xl h-[250px] opacity-30 animate-pulse" 
              />
            ))
          )}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ delay: 0.4, duration: 0.6, ease: easings.gentle }}
          className="text-center mt-8 lg:mt-0"
        >
          <motion.div
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            <Button
              asChild
              variant="outline"
              className="group border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8"
            >
              <Link href="/reviews">
                Read All Reviews
                <motion.span
                  className="ml-2 inline-block"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.span>
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
