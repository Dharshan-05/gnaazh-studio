"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { SectionTitle } from "@/components/section-title"
import { PortfolioCard } from "@/components/portfolio-card"
import { Button } from "@/components/ui/button"
import { staggerContainer, fadeInUp, easings } from "@/lib/animations"

interface PortfolioItem {
  id: string
  title: string
  category: string
  image: string
  date: string
}

const categories = [
  "All",
  "Wedding Photography",
  "Pre-Wedding Shoots",
  "Birthday Events",
  "Corporate Events",
  "Cinematic Videos",
]

const defaultPortfolioItems: PortfolioItem[] = [
  {
    id: "1",
    title: "Sharma Wedding",
    category: "Wedding Photography",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "2",
    title: "Golden Hour Capture",
    category: "Wedding Photography",
    image: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "3",
    title: "Beach Romance Shoot",
    category: "Pre-Wedding Shoots",
    image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "4",
    title: "Sweet Sixteen Party",
    category: "Birthday Events",
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "5",
    title: "First Dance Waltz",
    category: "Wedding Photography",
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "6",
    title: "Tech Leadership Summit",
    category: "Corporate Events",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "7",
    title: "Traditional Cradle Ceremony",
    category: "Birthday Events",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "8",
    title: "The Ring Exchange",
    category: "Wedding Photography",
    image: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&h=600&fit=crop",
    date: "May 2026",
  },
  {
    id: "9",
    title: "Cinematic Reel Highlights",
    category: "Cinematic Videos",
    image: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&h=600&fit=crop",
    date: "April 2026",
  },
]

export default function PortfolioPage() {
  const [mounted, setMounted] = useState(false)
  const [items, setItems] = useState<PortfolioItem[]>([])
  const [activeCategory, setActiveCategory] = useState("All")

  useEffect(() => {
    setMounted(true)
    const fetchPortfolio = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/gallery`)

        if (!res.ok) {
          throw new Error(`Failed to fetch gallery: ${res.statusText}`)
        }

        const data = await res.json()
        const rawGallery = Array.isArray(data)
          ? data
          : (data && Array.isArray(data.data) ? data.data : []);

        if (rawGallery && rawGallery.length > 0) {
          const mapped = rawGallery.map((item: any) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            image: item.image_url,
            date: item.created_at ? new Date(item.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Recent",
          }))
          setItems(mapped)
        } else {
          setItems(defaultPortfolioItems)
        }
      } catch (err) {
        console.error("Failed to query portfolio from backend", err)
        setItems(defaultPortfolioItems)
      }
    }

    fetchPortfolio()
  }, [])

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((item) => item.category === activeCategory)

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <WhatsAppButton />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <SectionTitle
            subtitle="Our Work"
            title="Portfolio"
            description="Explore our collection of stunning photographs and videos that capture life's most precious moments."
          />
        </div>
      </section>

      {/* Filter Buttons */}
      <section className="py-8 px-4 lg:px-8">
        <div className="container mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.05 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {categories.map((category) => (
              <motion.div key={category} variants={fadeInUp}>
                <Button
                  variant={activeCategory === category ? "default" : "outline"}
                  onClick={() => setActiveCategory(category)}
                  className={`${
                    activeCategory === category
                      ? "bg-primary text-primary-foreground gold-glow"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-primary"
                  } transition-all duration-300`}
                >
                  {category}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          {mounted ? (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        duration: 0.4,
                        delay: index * 0.05,
                        ease: easings.gentle,
                      }}
                    >
                      <PortfolioCard
                        title={item.title}
                        category={item.category}
                        image={item.image}
                        index={index}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-full py-16 text-center text-muted-foreground">
                    No images found in this category.
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {defaultPortfolioItems.map((item, index) => (
                <div 
                  key={item.id} 
                  className="bg-card border border-border rounded-2xl opacity-30 animate-pulse h-[350px]" 
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  )
}
