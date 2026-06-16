"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { SectionTitle } from "@/components/section-title"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react"
import { fadeInUp, staggerContainer, easings } from "@/lib/animations"
import { supabase } from "@/lib/supabase"

// Static contactInfo array deleted; loaded dynamically from Supabase in ContactPage component.

function ContactForm() {
  const searchParams = useSearchParams()
  const eventParam = searchParams.get("event")
  const packageParam = searchParams.get("package")

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [eventType, setEventType] = useState("")
  const [message, setMessage] = useState("")
  const [selectedPackage, setSelectedPackage] = useState("")

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (eventParam) {
      setEventType(eventParam)
    } else if (packageParam) {
      setEventType(packageParam)
    }
    if (packageParam) {
      setSelectedPackage(packageParam)
    }
  }, [eventParam, packageParam])

  const validate = () => {
    const tempErrors: Record<string, string> = {}
    if (!name.trim()) tempErrors.name = "Name is required"
    if (!phone.trim()) tempErrors.phone = "Phone number is required"
    
    if (!email.trim()) {
      tempErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = "Please enter a valid email address"
    }
    
    if (!eventType.trim()) tempErrors.eventType = "Event type is required"
    if (!message.trim()) tempErrors.message = "Message is required"

    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccessMessage("")
    
    if (!validate()) return

    setIsSubmitting(true)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/inquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          event_type: eventType.trim(),
          package_name: selectedPackage || null,
          message: message.trim(),
          status: "New"
        })
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to submit inquiry: ${res.statusText}`)
      }

      setSuccessMessage("Your inquiry has been submitted successfully")
      
      // Reset fields
      setName("")
      setEmail("")
      setPhone("")
      setEventType("")
      setMessage("")
      setSelectedPackage("")
      setErrors({})
    } catch (err: any) {
      console.error("Failed to submit inquiry to NestJS backend", err)
      setErrors({ submit: err.message || "Failed to submit inquiry. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      className="bg-card rounded-2xl p-8 lg:p-10 border border-border"
    >
      <motion.h3
        variants={fadeInUp}
        className="text-2xl font-serif font-semibold text-foreground mb-6"
      >
        Send us a Message
      </motion.h3>

      {/* Success Alert */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-primary/20 border border-primary text-foreground rounded-lg text-sm flex items-center justify-between"
        >
          <span>✨ {successMessage}</span>
          <button 
            type="button"
            onClick={() => setSuccessMessage("")} 
            className="text-primary hover:text-white font-semibold text-xs ml-4"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {/* Selected Package Badge */}
      {selectedPackage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 p-4 bg-primary/10 border border-primary/30 rounded-lg text-xs flex items-center justify-between"
        >
          <div className="flex flex-col">
            <span className="text-muted-foreground uppercase tracking-wider text-[10px] mb-0.5">Selected Package</span>
            <span className="text-primary font-medium text-sm">{selectedPackage}</span>
          </div>
          <button 
            type="button"
            onClick={() => setSelectedPackage("")}
            className="text-muted-foreground hover:text-foreground text-[10px]"
          >
            Clear Selection
          </button>
        </motion.div>
      )}

      {errors.submit && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500 text-red-200 rounded-lg text-sm">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={fadeInUp} className="flex flex-col gap-1">
            <Input
              placeholder="Your Name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors(prev => ({ ...prev, name: "" }))
              }}
              className={`bg-secondary border-border focus:border-primary ${errors.name ? 'border-red-500' : ''}`}
            />
            {errors.name && <span className="text-xs text-red-500 mt-1">{errors.name}</span>}
          </motion.div>
          
          <motion.div variants={fadeInUp} className="flex flex-col gap-1">
            <Input
              type="email"
              placeholder="Your Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors(prev => ({ ...prev, email: "" }))
              }}
              className={`bg-secondary border-border focus:border-primary ${errors.email ? 'border-red-500' : ''}`}
            />
            {errors.email && <span className="text-xs text-red-500 mt-1">{errors.email}</span>}
          </motion.div>
        </div>

        <motion.div variants={fadeInUp} className="flex flex-col gap-1">
          <Input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              if (errors.phone) setErrors(prev => ({ ...prev, phone: "" }))
            }}
            className={`bg-secondary border-border focus:border-primary ${errors.phone ? 'border-red-500' : ''}`}
          />
          {errors.phone && <span className="text-xs text-red-500 mt-1">{errors.phone}</span>}
        </motion.div>

        <motion.div variants={fadeInUp} className="flex flex-col gap-1">
          <Input
            placeholder="Event Type (Wedding, Pre-Wedding, etc.)"
            value={eventType}
            onChange={(e) => {
              setEventType(e.target.value)
              if (errors.eventType) setErrors(prev => ({ ...prev, eventType: "" }))
            }}
            className={`bg-secondary border-border focus:border-primary ${errors.eventType ? 'border-red-500' : ''}`}
          />
          {errors.eventType && <span className="text-xs text-red-500 mt-1">{errors.eventType}</span>}
        </motion.div>

        <motion.div variants={fadeInUp} className="flex flex-col gap-1">
          <Textarea
            placeholder="Tell us about your event and requirements..."
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              if (errors.message) setErrors(prev => ({ ...prev, message: "" }))
            }}
            className={`bg-secondary border-border focus:border-primary resize-none ${errors.message ? 'border-red-500' : ''}`}
          />
          {errors.message && <span className="text-xs text-red-500 mt-1">{errors.message}</span>}
        </motion.div>

        <motion.div variants={fadeInUp}>
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gold-glow py-6 disabled:opacity-50"
            >
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? "Sending..." : "Send Message"}
            </Button>
          </motion.div>
        </motion.div>
      </form>
    </motion.div>
  )
}

export default function ContactPage() {
  const [phone, setPhone] = useState("+91 98765 43210")
  const [email, setEmail] = useState("contact@gnaazhstudio.com")
  const [address, setAddress] = useState("123 Studio Street, Creative District, Mumbai, Maharashtra 400001")
  const [businessHours, setBusinessHours] = useState("Mon - Sat: 9:00 AM - 8:00 PM, Sunday: By Appointment")

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/settings`)
        if (!res.ok) {
          throw new Error(`Failed to fetch settings: ${res.statusText}`)
        }
        const data = await res.json()

        if (data) {
          setPhone(data.phone)
          setEmail(data.email)
          setAddress(data.address)
          setBusinessHours(data.business_hours || "Mon - Sat: 9:00 AM - 8:00 PM, Sunday: By Appointment")
        }
      } catch (err) {
        console.error("Failed to load contact settings from NestJS backend", err)
      }
    }
    fetchSettings()
  }, [])

  const dynamicContactInfo = [
    {
      icon: Phone,
      title: "Phone",
      details: [phone],
    },
    {
      icon: Mail,
      title: "Email",
      details: [email],
    },
    {
      icon: MapPin,
      title: "Address",
      details: [address],
    },
    {
      icon: Clock,
      title: "Working Hours",
      details: [businessHours],
    },
  ]

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <WhatsAppButton />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <SectionTitle
            subtitle="Get In Touch"
            title="Contact Us"
            description="We'd love to hear from you. Reach out to discuss your photography and videography needs."
          />
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16 px-4 lg:px-8">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form with Suspense Boundary for Search Params */}
            <Suspense fallback={
              <div className="bg-card rounded-2xl p-8 lg:p-10 border border-border flex items-center justify-center min-h-[500px]">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground text-sm">Loading inquiry form...</p>
                </div>
              </div>
            }>
              <ContactForm />
            </Suspense>

            {/* Contact Info */}
            <div className="space-y-8">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.05 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                {dynamicContactInfo.map((info) => (
                  <motion.div
                    key={info.title}
                    variants={fadeInUp}
                    whileHover={{ y: -5, transition: { duration: 0.3 } }}
                    className="bg-card rounded-xl p-6 border border-border group hover:border-primary/50 transition-colors duration-300"
                  >
                    <motion.div
                      className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                    >
                      <info.icon className="w-5 h-5 text-primary" />
                    </motion.div>
                    <h4 className="text-lg font-semibold text-foreground mb-2">
                      {info.title}
                    </h4>
                    {info.details.map((detail, i) => (
                      <p key={i} className="text-sm text-muted-foreground">
                        {detail}
                      </p>
                    ))}
                  </motion.div>
                ))}
              </motion.div>

              {/* Map Placeholder */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ duration: 0.8, ease: easings.elegantOut }}
                className="relative h-64 rounded-xl overflow-hidden border border-border"
              >
                <div className="absolute inset-0 bg-card flex items-center justify-center p-6 text-center">
                  <div>
                    <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground text-sm font-light leading-relaxed">
                      {address}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
