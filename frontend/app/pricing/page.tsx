"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { SectionTitle } from "@/components/section-title"
import { PricingCard } from "@/components/pricing-card"
import { staggerContainer, fadeInUp } from "@/lib/animations"

interface PackagePlan {
  id?: string
  name: string
  price: string
  description: string
  features: string[]
  featured: boolean
}

const defaultPackages: PackagePlan[] = [
  {
    id: "1",
    name: "Basic Photography",
    price: "5,000",
    description: "Perfect for basic portrait sessions and small event photography coverages.",
    features: [
      "4 Hours Coverage",
      "1 Photographer",
      "50+ Edited Photos",
      "Online Gallery Access",
    ],
    featured: false,
  },
  {
    id: "2",
    name: "Wedding Photography",
    price: "25,000",
    description: "Complete full day wedding photography package with high-end candid captures.",
    features: [
      "Full Day Coverage",
      "2 Photographers",
      "200+ Candid Photos",
      "Professionally Edited Album",
      "Same-Day Highlights",
    ],
    featured: true,
  },
  {
    id: "3",
    name: "Wedding + Cinematic Video",
    price: "50,000",
    description: "Our flagship ultra-premium cinematic wedding photography and videography bundle.",
    features: [
      "Complete Wedding Coverage",
      "Premium Candid Photography",
      "Cinematic Wedding Film",
      "4K Video Quality",
      "Highlight Reel",
    ],
    featured: false,
  },
]

export default function PricingPage() {
  const [mounted, setMounted] = useState(false)
  const [plans, setPlans] = useState<PackagePlan[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchPackages = async () => {
    setIsLoading(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/packages`)
      if (!res.ok) {
        throw new Error(`Failed to load packages from backend: ${res.statusText}`)
      }
      const data = await res.json()

      const rawPackages = Array.isArray(data)
        ? data
        : (data && Array.isArray(data.data) ? data.data : []);

      if (rawPackages.length === 0) {
        setPlans(defaultPackages)
      } else {
        setPlans(rawPackages.map((row: any) => ({
          id: row.id,
          name: row.name,
          price: row.price,
          description: row.description || "",
          features: row.features || [],
          featured: row.featured || false
        })))
      }
    } catch (e) {
      console.warn("Failed to load packages from NestJS backend, falling back to defaults:", e)
      setPlans(defaultPackages)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setMounted(true)
    fetchPackages()
  }, [])

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <WhatsAppButton />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <SectionTitle
            subtitle="Investment"
            title="Our Packages"
            description="Transparent pricing for all your photography and videography needs. Custom packages available upon request."
          />
        </div>
      </section>

      {/* Pricing Grid */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {mounted && !isLoading ? (
              plans.length > 0 ? (
                plans.map((plan, index) => (
                  <motion.div key={plan.id || plan.name} variants={fadeInUp}>
                    <PricingCard
                      title={plan.name}
                      price={plan.price}
                      description={plan.description}
                      features={plan.features}
                      featured={plan.featured}
                      index={index}
                    />
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center text-muted-foreground font-light">
                  No packages found
                </div>
              )
            ) : (
              defaultPackages.map((plan, index) => (
                <div 
                  key={plan.name} 
                  className="bg-card border border-border rounded-2xl p-8 lg:p-10 opacity-30 animate-pulse h-[450px]" 
                />
              ))
            )}
          </motion.div>
        </div>
      </section>

      {/* Custom Package CTA */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.05 }}
            transition={{ duration: 0.8 }}
            className="bg-card rounded-2xl p-8 lg:p-12 text-center border border-border relative overflow-hidden"
          >
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-32 h-32 border-l border-t border-primary/20" />
            <div className="absolute bottom-0 right-0 w-32 h-32 border-r border-b border-primary/20" />
            
            <h3 className="text-2xl lg:text-3xl font-serif font-semibold text-foreground mb-4">
              Need a Custom Package?
            </h3>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Every event is unique. Contact us to create a tailored package that perfectly fits your requirements and budget.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block"
            >
              <Link
                href="/contact?event=Custom%20Quote"
                className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-lg font-medium gold-glow hover:bg-primary/90 transition-colors"
              >
                Get Custom Quote
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
