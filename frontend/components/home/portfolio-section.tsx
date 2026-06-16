"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { useState, useEffect } from "react"
import { SectionTitle } from "@/components/section-title"
import { PortfolioCard } from "@/components/portfolio-card"
import { Button } from "@/components/ui/button"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { easings } from "@/lib/animations"

const portfolioItems = [
  {
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
    title: "Sarah & John Wedding",
    category: "Wedding Photography",
  },
  {
    image: "https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=800&q=80",
    title: "Pre-Wedding Shoot",
    category: "Pre-Wedding",
  },
  {
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80",
    title: "Fashion Portfolio",
    category: "Modelling",
  },
  {
    image: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=80",
    title: "Grand Reception",
    category: "Wedding Videography",
  },
  {
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80",
    title: "Candid Moments",
    category: "Candid Photography",
  },
  {
    image: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=800&q=80",
    title: "Product Showcase",
    category: "Product Photography",
  },
]

export function PortfolioSection() {
  const [visibleCards, setVisibleCards] = useState(3)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCards(1)
      } else if (window.innerWidth < 1024) {
        setVisibleCards(2)
      } else {
        setVisibleCards(3)
      }
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const maxIndex = Math.max(0, portfolioItems.length - visibleCards)

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
  }

  // Adjust current index if it exceeds maxIndex after resize
  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex)
    }
  }, [visibleCards, maxIndex, currentIndex])

  return (
    <section className="py-20 lg:py-32 bg-card">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle
          subtitle="Our Work"
          title="Featured Portfolio"
          description="Explore our collection of stunning photographs and videos that capture life's most precious moments."
        />

        <div className="relative mb-12 group/slider">
          {/* Slider Viewport */}
          <div className="overflow-hidden -mx-3 px-3">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / visibleCards)}%)`,
              }}
            >
              {portfolioItems.map((item, index) => (
                <div
                  key={item.title}
                  className="w-full sm:w-1/2 lg:w-1/3 px-3 flex-shrink-0"
                >
                  <PortfolioCard
                    image={item.image}
                    title={item.title}
                    category={item.category}
                    index={index}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Left Arrow Button */}
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full w-12 h-12 flex items-center justify-center bg-black/60 border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground hover:scale-110 active:scale-95 transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none backdrop-blur-md shadow-lg focus:outline-none"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Button */}
          <button
            onClick={nextSlide}
            disabled={currentIndex === maxIndex}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full w-12 h-12 flex items-center justify-center bg-black/60 border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground hover:scale-110 active:scale-95 transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none backdrop-blur-md shadow-lg focus:outline-none"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Indicator Dots */}
          {maxIndex > 0 && (
            <div className="flex justify-center gap-2 mt-8">
              {[...Array(maxIndex + 1)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentIndex === i
                      ? "bg-primary w-6"
                      : "bg-primary/20 w-2 hover:bg-primary/40"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ delay: 0.4, duration: 0.6, ease: easings.elegantOut }}
          className="text-center"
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
              size="lg"
              className="group border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8"
            >
              <Link href="/portfolio">
                View All Portfolio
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
