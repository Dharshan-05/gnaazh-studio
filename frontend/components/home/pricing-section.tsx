"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { SectionTitle } from "@/components/section-title"
import { PricingCard } from "@/components/pricing-card"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { easings } from "@/lib/animations"

const packages = [
  {
    title: "Basic Photography",
    price: "₹5,000",
    features: [
      "Basic event coverage",
      "50+ edited photos",
      "Online delivery",
      "Best for small events",
      "1 photographer",
    ],
    featured: false,
  },
  {
    title: "Wedding Photography",
    price: "₹25,000",
    features: [
      "Full wedding day coverage",
      "200+ candid photos",
      "Professionally edited album",
      "Online gallery access",
      "2 photographers",
      "Same-day highlights",
    ],
    featured: true,
  },
  {
    title: "Wedding + Cinematic Video",
    price: "₹50,000",
    features: [
      "Complete wedding coverage",
      "Premium candid photography",
      "Cinematic wedding film",
      "4K video quality",
      "Edited photo album",
      "Highlight reel",
    ],
    featured: false,
  },
]

export function PricingSection() {
  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle
          subtitle="Our Packages"
          title="Transparent Pricing"
          description="Choose from our carefully crafted packages designed to meet your photography and videography needs."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {packages.map((pkg, index) => (
            <PricingCard
              key={pkg.title}
              title={pkg.title}
              price={pkg.price}
              features={pkg.features}
              featured={pkg.featured}
              index={index}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ delay: 0.4, duration: 0.6, ease: easings.elegantOut }}
          className="text-center"
        >
          <p className="text-muted-foreground mb-4">
            Need a custom package? We create tailored solutions for your unique requirements.
          </p>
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
              <Link href="/pricing">
                View All Packages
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
