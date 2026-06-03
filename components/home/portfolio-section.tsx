"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { SectionTitle } from "@/components/section-title"
import { PortfolioCard } from "@/components/portfolio-card"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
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
  return (
    <section className="py-20 lg:py-32 bg-card">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle
          subtitle="Our Work"
          title="Featured Portfolio"
          description="Explore our collection of stunning photographs and videos that capture life's most precious moments."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {portfolioItems.map((item, index) => (
            <PortfolioCard
              key={item.title}
              image={item.image}
              title={item.title}
              category={item.category}
              index={index}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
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
