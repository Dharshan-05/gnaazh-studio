"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { easings } from "@/lib/animations"
import { supabase } from "@/lib/supabase"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
]

const navVariants = {
  hidden: { y: -100, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: easings.elegantOut,
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const linkVariants = {
  hidden: { y: -20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: easings.gentle,
    },
  },
}

const mobileMenuVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2 },
  },
}

const mobilePanelVariants = {
  hidden: { x: "100%" },
  visible: {
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    x: "100%",
    transition: {
      duration: 0.3,
      ease: easings.gentle,
    },
  },
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const [lastScrollY, setLastScrollY] = useState(0)

  const [logoUrl, setLogoUrl] = useState("/gnaazh-logo.png")
  const [studioName, setStudioName] = useState("Gnaazh Studio")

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
          setLogoUrl(settings.logo_url || "/gnaazh-logo.png")
          setStudioName(settings.studio_name || "Gnaazh Studio")
        }
      } catch (err) {
        console.error("Failed to load navbar settings from NestJS backend", err)
      }
    }
    fetchSettings()
  }, [])

  useMotionValueEvent(scrollY, "change", (latest) => {
    const difference = latest - lastScrollY
    
    // Show/hide navbar based on scroll direction
    if (difference > 5 && latest > 100) {
      setIsHidden(true)
    } else if (difference < -5) {
      setIsHidden(false)
    }
    
    setIsScrolled(latest > 50)
    setLastScrollY(latest)
  })

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isMobileMenuOpen])

  return (
    <>
      <motion.nav
        variants={navVariants}
        initial="hidden"
        animate="visible"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isHidden && !isMobileMenuOpen ? "-translate-y-full" : "translate-y-0"
        } ${isScrolled ? "glass border-b border-border/50" : "bg-transparent"}`}
      >
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <motion.div variants={linkVariants}>
              <Link href="/" className="flex items-center gap-3 group">
                <motion.div
                  className="relative w-12 h-12 overflow-hidden"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ duration: 0.4, ease: easings.gentle }}
                >
                  <Image
                    src={logoUrl}
                    alt={studioName}
                    fill
                    className="object-contain invert"
                    priority
                  />
                </motion.div>
                <motion.span
                  className="text-xl font-serif font-semibold tracking-wide text-foreground group-hover:text-primary transition-colors duration-300"
                  whileHover={{ x: 2 }}
                >
                  {studioName}
                </motion.span>
              </Link>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <motion.div key={link.href} variants={linkVariants}>
                  <Link
                    href={link.href}
                    className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-300 group py-2"
                  >
                    <motion.span
                      whileHover={{ y: -1 }}
                      transition={{ duration: 0.2 }}
                      className="inline-block"
                    >
                      {link.label}
                    </motion.span>
                    <motion.span
                      className="absolute -bottom-0 left-0 h-0.5 bg-primary rounded-full"
                      initial={{ width: 0 }}
                      whileHover={{ width: "100%" }}
                      transition={{ duration: 0.3, ease: easings.gentle }}
                    />
                  </Link>
                </motion.div>
              ))}

            </div>

            {/* Mobile Menu Button */}
            <motion.button
              variants={linkVariants}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-foreground hover:text-primary transition-colors relative z-50"
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait">
                {isMobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X size={24} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu size={24} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            variants={mobileMenuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-40 lg:hidden"
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-background/90 backdrop-blur-md"
              onClick={() => setIsMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            
            {/* Panel */}
            <motion.div
              variants={mobilePanelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-card/95 backdrop-blur-xl border-l border-border p-8 pt-28"
            >
              {/* Decorative elements */}
              <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-primary/20" />
              <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-primary/20" />

              {/* Mobile Logo */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="flex items-center gap-3 mb-10"
              >
                <div className="relative w-10 h-10 overflow-hidden">
                  <Image
                    src={logoUrl}
                    alt={studioName}
                    fill
                    className="object-contain invert"
                  />
                </div>
                <span className="text-lg font-serif font-semibold text-foreground">
                  {studioName}
                </span>
              </motion.div>

              <nav className="flex flex-col gap-2">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.15 + index * 0.08,
                      duration: 0.5,
                      ease: easings.elegantOut,
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="group flex items-center gap-4 text-lg font-medium text-muted-foreground hover:text-foreground transition-colors py-3 relative"
                    >
                      <motion.span
                        className="w-0 h-px bg-primary absolute left-0"
                        whileHover={{ width: 20 }}
                        transition={{ duration: 0.3 }}
                      />
                      <motion.span
                        className="pl-0 group-hover:pl-6 transition-all duration-300"
                        whileHover={{ x: 4 }}
                      >
                        {link.label}
                      </motion.span>
                    </Link>
                  </motion.div>
                ))}

              </nav>

              {/* Contact info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="absolute bottom-8 left-8 right-8"
              >
                <p className="text-xs text-muted-foreground text-center">
                  Premium Photography & Videography
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
