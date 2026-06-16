"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import Image from "next/image"
import { useRef } from "react"
import { SectionTitle } from "@/components/section-title"
import { easings, slideInLeft, slideInRight } from "@/lib/animations"

export function AboutSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  const imageY = useTransform(scrollYProgress, [0, 1], [50, -50])
  const frameY = useTransform(scrollYProgress, [0, 1], [80, -30])

  return (
    <section ref={sectionRef} className="py-20 lg:py-32 bg-background overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image with parallax */}
          <motion.div
            variants={slideInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.05 }}
            className="relative"
          >
            <motion.div
              style={{ y: imageY }}
              className="relative aspect-[4/5] rounded-2xl overflow-hidden"
            >
              <motion.div
                initial={{ scale: 1.2, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ duration: 1.2, ease: easings.elegantOut }}
                className="absolute inset-0"
              >
                <Image
                  src="https://images.unsplash.com/photo-1554080353-a576cf803bda?w=800&q=80"
                  alt="Professional Photography"
                  fill
                  className="object-cover"
                />
              </motion.div>
              
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
            </motion.div>
            
            {/* Animated decorative frame */}
            <motion.div
              style={{ y: frameY }}
              className="absolute -bottom-6 -right-6 w-full h-full -z-10"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ duration: 1, delay: 0.3, ease: easings.elegantOut }}
                className="w-full h-full border-2 border-primary/30 rounded-2xl"
              />
            </motion.div>

            {/* Corner accents */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: false, amount: 0.05 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-4 -left-4 w-8 h-8 border-l-2 border-t-2 border-primary"
            />
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: false, amount: 0.05 }}
              transition={{ delay: 0.6 }}
              className="absolute -bottom-4 -right-4 w-8 h-8 border-r-2 border-b-2 border-primary"
            />
          </motion.div>

          {/* Content */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.05 }}
          >
            <SectionTitle
              subtitle="About Us"
              title="The Art of Visual Storytelling"
              center={false}
            />

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: false, amount: 0.05 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="space-y-6 text-muted-foreground"
            >
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 0.4, duration: 0.6, ease: easings.gentle }}
                className="text-lg leading-relaxed"
              >
                Welcome to <span className="text-primary font-semibold">Gnaazh Studio</span>,
                where we transform your precious moments into timeless visual narratives.
                With over a decade of experience in premium photography and videography,
                we bring artistic excellence to every frame.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 0.5, duration: 0.6, ease: easings.gentle }}
                className="leading-relaxed"
              >
                Our team of skilled photographers and videographers specializes in capturing
                the essence of weddings, events, portraits, and commercial projects. We believe
                every story deserves to be told with passion, creativity, and uncompromising quality.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 0.6, duration: 0.6, ease: easings.gentle }}
                className="leading-relaxed"
              >
                From intimate ceremonies to grand celebrations, we craft visual memories that
                you&apos;ll cherish for generations. Our commitment to excellence and attention
                to detail ensures that every project exceeds expectations.
              </motion.p>
            </motion.div>

            {/* Signature with elegant reveal */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.05 }}
              transition={{ delay: 0.7, duration: 0.8, ease: easings.elegantOut }}
              className="mt-8 pt-8 border-t border-border relative"
            >
              {/* Animated line */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 0.8, duration: 1, ease: easings.elegantOut }}
                className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-primary/50 via-primary to-primary/50 origin-left"
              />
              
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                className="font-serif text-xl text-foreground italic"
              >
                &quot;Every moment tells a story&quot;
              </motion.p>
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.05 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="text-primary font-medium mt-2"
              >
                - Gnaazh Studio
              </motion.p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
