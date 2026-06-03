"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { useRef, useState, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  fadeUp,
  staggerContainer,
  wordRevealContainer,
  wordRevealChild,
  scrollBounce,
  glowPulse,
  easings,
} from "@/lib/animations"

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null)
  const [heroImageSize, setHeroImageSize] = useState<number>(72)
  const [logoUrl, setLogoUrl] = useState<string>("/gnaazh-logo.png")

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
          setHeroImageUrl(settings.hero_image_url || null)
          setHeroImageSize(settings.hero_image_size || 72)
          if (settings.logo_url) {
            setLogoUrl(settings.logo_url)
          }
        }
      } catch (err) {
        console.error("Failed to load hero settings from NestJS backend", err)
      }
    }

    fetchSettings()

    const handleSettingsUpdated = () => {
      fetchSettings()
    }
    window.addEventListener("gnaazh-settings-updated", handleSettingsUpdated)

    return () => {
      window.removeEventListener("gnaazh-settings-updated", handleSettingsUpdated)
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })

  // Parallax effects
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1, 1.1])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const contentY = useTransform(scrollYProgress, [0, 0.5], ["0%", "20%"])

  const titleWords = ["Capturing", "Timeless", "Moments"]

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Parallax Background */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ y: backgroundY, scale: backgroundScale }}
      >
        <Image
          src="https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=1920&q=80"
          alt="Wedding Photography"
          fill
          className="object-cover"
          priority
        />
        {/* Cinematic overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/50 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-background/40" />
        {/* Noise texture overlay */}
        <div className="absolute inset-0 noise-overlay" />
      </motion.div>

      {/* Content with fade on scroll */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY }}
        className="relative z-10 container mx-auto px-4 lg:px-8 text-center pt-20"
      >
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Logo with glow pulse */}
          <motion.div
            variants={fadeUp}
            className="mb-8 relative"
          >
            <motion.div
              variants={glowPulse}
              initial="initial"
              animate="animate"
              className="absolute inset-0 rounded-full"
            />
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ duration: 0.6, ease: easings.gentle }}
              className="relative rounded-full overflow-hidden border border-yellow-400/40 bg-black/60 backdrop-blur-md shadow-[0_0_30px_rgba(212,175,55,0.35)] p-2 flex items-center justify-center w-[var(--hero-size-mobile)] h-[var(--hero-size-mobile)] md:w-[var(--hero-size)] md:h-[var(--hero-size)]"
              style={{
                "--hero-size": `${heroImageSize}px`,
                "--hero-size-mobile": `${Math.max(48, heroImageSize * 0.8)}px`,
              } as React.CSSProperties}
            >
              <div className="relative w-full h-full">
                <Image
                  src={heroImageUrl || logoUrl}
                  alt="Gnaazh Studio Hero Center Image"
                  fill
                  className="object-contain"
                />
              </div>
            </motion.div>
          </motion.div>

          {/* Subtitle with letter spacing animation */}
          <motion.span
            variants={fadeUp}
            className="inline-block text-sm md:text-base font-medium tracking-[0.3em] uppercase text-primary mb-8"
          >
            Premium Photography & Videography
          </motion.span>

          {/* Main Heading with word-by-word reveal */}
          <motion.h1
            variants={wordRevealContainer}
            initial="hidden"
            animate="visible"
            className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-serif font-bold text-foreground mb-8 leading-tight overflow-hidden"
          >
            {titleWords.map((word, index) => (
              <motion.span
                key={word}
                variants={wordRevealChild}
                className={`inline-block mr-4 ${
                  word === "Timeless" ? "gold-gradient" : ""
                }`}
                style={{ perspective: "1000px" }}
              >
                {word}
                {index === 0 && <br className="md:hidden" />}
              </motion.span>
            ))}
          </motion.h1>

          {/* Description with blur reveal */}
          <motion.p
            variants={fadeUp}
            className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12 leading-relaxed"
          >
            Premium photography and videography for weddings, events, portraits,
            brands, and cinematic stories.
          </motion.p>

          {/* CTA Buttons with stagger */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3, ease: easings.gentle }}
            >
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-6 text-base gold-glow"
              >
                <Link href="/portfolio">
                  View Portfolio
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          variants={scrollBounce}
          initial="initial"
          animate="animate"
          className="flex flex-col items-center gap-2 text-muted-foreground cursor-pointer"
        >
          <span className="text-xs tracking-[0.2em] uppercase">Scroll</span>
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </motion.div>

      {/* Decorative corner accents */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="absolute top-8 left-8 w-20 h-20 border-l-2 border-t-2 border-primary/20 z-10"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute top-8 right-8 w-20 h-20 border-r-2 border-t-2 border-primary/20 z-10"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-20 left-8 w-20 h-20 border-l-2 border-b-2 border-primary/20 z-10"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.8 }}
        className="absolute bottom-20 right-8 w-20 h-20 border-r-2 border-b-2 border-primary/20 z-10"
      />
    </section>
  )
}
