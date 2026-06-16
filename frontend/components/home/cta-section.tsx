"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Phone, MessageCircle, Mail } from "lucide-react"
import { easings, staggerContainer, fadeUp, wordRevealContainer, wordRevealChild } from "@/lib/animations"

export function CTASection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  const backgroundScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 1.1])
  const backgroundOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 0.5, 0.5, 0])

  const titleWords = ["Let's", "Capture", "Your", "Special", "Moment"]

  return (
    <section ref={sectionRef} className="py-20 lg:py-32 bg-gradient-to-b from-background to-card relative overflow-hidden">
      {/* Animated decorative elements */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
        style={{
          scale: backgroundScale,
          opacity: backgroundOpacity,
          background: "radial-gradient(circle, rgba(212,175,55,0.08) 0%, transparent 70%)",
        }}
      />
      
      {/* Floating particles */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-primary/30 rounded-full"
          style={{
            top: `${20 + i * 15}%`,
            left: `${10 + i * 20}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5,
          }}
        />
      ))}

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.05 }}
          className="max-w-3xl mx-auto text-center"
        >
          {/* Subtitle */}
          <motion.span
            variants={fadeUp}
            className="inline-block text-sm font-medium tracking-[0.3em] uppercase text-primary mb-6"
          >
            Get In Touch
          </motion.span>

          {/* Title with word-by-word reveal */}
          <motion.h2
            variants={wordRevealContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.05 }}
            className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-serif font-semibold text-foreground mb-8 leading-tight"
          >
            {titleWords.map((word) => (
              <motion.span
                key={word}
                variants={wordRevealChild}
                className={`inline-block mr-3 ${
                  word === "Special" || word === "Moment" ? "gold-gradient" : ""
                }`}
              >
                {word}
              </motion.span>
            ))}
          </motion.h2>

          {/* Description */}
          <motion.p
            variants={fadeUp}
            className="text-lg lg:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
          >
            Ready to create timeless memories? Contact us today to discuss your photography
            and videography needs. We&apos;d love to be part of your special moments.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3, ease: easings.gentle }}
            >
              <Button
                asChild
                size="lg"
                className="bg-[#25D366] hover:bg-[#20BD5A] text-white px-8 py-6 text-base shadow-lg shadow-[#25D366]/20"
              >
                <a
                  href="https://wa.me/919876543210?text=Hello!%20I'm%20interested%20in%20your%20photography%20services."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="mr-2 w-5 h-5" />
                  WhatsApp Us
                </a>
              </Button>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3, ease: easings.gentle }}
            >
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-foreground/20 text-foreground hover:bg-foreground/10 px-8 py-6 text-base"
              >
                <a href="tel:+919876543210">
                  <Phone className="mr-2 w-5 h-5" />
                  Call Now
                </a>
              </Button>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3, ease: easings.gentle }}
            >
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 text-base gold-glow"
              >
                <Link href="/contact">
                  <Mail className="mr-2 w-5 h-5" />
                  Contact Us
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Decorative line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false, amount: 0.05 }}
            transition={{ delay: 0.8, duration: 1, ease: easings.elegantOut }}
            className="mt-16 h-px w-48 mx-auto bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
        </motion.div>
      </div>

      {/* Corner decorations */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, amount: 0.05 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-8 left-8 w-16 h-16 border-l-2 border-b-2 border-primary/20"
      />
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, amount: 0.05 }}
        transition={{ delay: 0.6 }}
        className="absolute bottom-8 right-8 w-16 h-16 border-r-2 border-b-2 border-primary/20"
      />
    </section>
  )
}
