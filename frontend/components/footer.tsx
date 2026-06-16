"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { Facebook, Instagram, Youtube, Phone, Mail, MapPin } from "lucide-react"
import { easings } from "@/lib/animations"
import { supabase } from "@/lib/supabase"

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
]

const services = [
  "Wedding Photography",
  "Wedding Videography",
  "Candid Photography",
  "Pre-Wedding Shoots",
  "Product Photography",
  "Cinematography",
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easings.elegantOut,
    },
  },
}

export function Footer() {
  const [studioName, setStudioName] = useState("Gnaazh Studio")
  const [logoUrl, setLogoUrl] = useState("/gnaazh-logo.png")
  const [phone, setPhone] = useState("+91 98765 43210")
  const [email, setEmail] = useState("contact@gnaazhstudio.com")
  const [address, setAddress] = useState("123 Studio Street, Creative District, Mumbai, Maharashtra 400001")
  const [instagram, setInstagram] = useState("https://instagram.com/gnaazhstudio")
  const [facebook, setFacebook] = useState("https://facebook.com/gnaazhstudio")
  const [youtube, setYoutube] = useState("https://youtube.com/@gnaazhstudio")

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/settings`)
        if (!res.ok) {
          throw new Error(`Failed to fetch settings: ${res.statusText}`)
        }
        const data = await res.json()
        const settings = data && data.success && data.data ? data.data : data;

        if (settings) {
          setStudioName(settings.studio_name)
          setLogoUrl(settings.logo_url || "/gnaazh-logo.png")
          setPhone(settings.phone)
          setEmail(settings.email)
          setAddress(settings.address)
          setInstagram(settings.instagram_url || "#")
          setFacebook(settings.facebook_url || "#")
          setYoutube(settings.youtube_url || "#")
        }
      } catch (err) {
        console.error("Failed to load footer settings from NestJS backend", err)
      }
    }
    fetchSettings()
  }, [])

  const socialLinks = [
    { href: facebook, icon: Facebook, label: "Facebook" },
    { href: instagram, icon: Instagram, label: "Instagram" },
    { href: youtube, icon: Youtube, label: "YouTube" },
  ]

  return (
    <motion.footer
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      variants={containerVariants}
      className="bg-card border-t border-border"
    >
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <motion.div variants={itemVariants} className="space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <motion.div
                className="relative w-12 h-12 overflow-hidden"
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src={logoUrl}
                  alt={studioName}
                  fill
                  className="object-contain invert"
                />
              </motion.div>
              <span className="text-xl font-serif font-semibold text-foreground group-hover:text-primary transition-colors">
                {studioName}
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Premium photography and videography studio specializing in weddings, 
              events, and cinematic storytelling. Capturing your timeless moments 
              with artistic excellence.
            </p>
            <div className="flex items-center gap-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: false, amount: 0.05 }}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
                  whileHover={{ scale: 1.15, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-all duration-300"
                  aria-label={social.label}
                >
                  <social.icon size={18} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants}>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.05 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm premium-underline"
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div variants={itemVariants}>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">
              Services
            </h4>
            <ul className="space-y-3">
              {services.map((service, index) => (
                <motion.li
                  key={service}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.05 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                >
                  <span className="text-muted-foreground text-sm">{service}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={itemVariants}>
            <h4 className="text-lg font-serif font-semibold text-foreground mb-6">
              Contact Us
            </h4>
            <ul className="space-y-4">
              <motion.li
                className="flex items-start gap-3"
                whileHover={{ x: 2 }}
                transition={{ duration: 0.2 }}
              >
                <Phone size={18} className="text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-muted-foreground">{phone}</p>
                </div>
              </motion.li>
              <motion.li
                className="flex items-start gap-3"
                whileHover={{ x: 2 }}
                transition={{ duration: 0.2 }}
              >
                <Mail size={18} className="text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">{email}</p>
              </motion.li>
              <motion.li
                className="flex items-start gap-3"
                whileHover={{ x: 2 }}
                transition={{ duration: 0.2 }}
              >
                <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  {address}
                </p>
              </motion.li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {studioName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Terms of Service
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  )
}
