"use client"

import { motion } from "framer-motion"
import { Star, Quote } from "lucide-react"
import { easings } from "@/lib/animations"

interface ReviewCardProps {
  name: string
  role: string
  rating: number
  content: string
  image?: string
  index: number
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.95,
    filter: "blur(8px)",
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      delay: index * 0.1,
      ease: easings.elegantOut,
    },
  }),
}

const starVariants = {
  hidden: { opacity: 0, scale: 0, rotate: -180 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.08,
      ease: easings.softBounce,
    },
  }),
}

export function ReviewCard({ name, role, rating, content, image, index }: ReviewCardProps) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      whileHover="hover"
      className="relative p-6 lg:p-8 rounded-xl bg-card border border-border overflow-hidden group"
    >
      {/* Animated border on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl opacity-0"
        variants={{
          hover: {
            opacity: 1,
            boxShadow: "inset 0 0 0 1px rgba(212,175,55,0.3)",
            transition: { duration: 0.4 },
          },
        }}
      />

      {/* Quote icon with float animation */}
      <motion.div
        className="absolute top-6 right-6"
        variants={{
          hover: {
            scale: 1.1,
            rotate: 5,
            transition: { duration: 0.4, ease: easings.gentle },
          },
        }}
      >
        <Quote className="w-10 h-10 text-primary/10 group-hover:text-primary/25 transition-colors duration-500" />
      </motion.div>

      <motion.div
        className="relative z-10"
        variants={{
          hover: {
            y: -3,
            transition: { duration: 0.4, ease: easings.gentle },
          },
        }}
      >
        {/* Rating stars with stagger animation */}
        <div className="flex items-center gap-1.5 mb-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={starVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.05 }}
            >
              <motion.div
                whileHover={{ scale: 1.2, rotate: 15 }}
                transition={{ duration: 0.2 }}
              >
                <Star
                  className={`w-5 h-5 ${
                    i < rating
                      ? "text-primary fill-primary"
                      : "text-muted-foreground/30"
                  }`}
                />
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Review text */}
        <motion.p
          className="text-muted-foreground group-hover:text-white/85 transition-colors duration-500 leading-relaxed mb-6 italic"
        >
          &quot;{content}&quot;
        </motion.p>

        {/* Divider line animation */}
        <motion.div
          className="h-px bg-border mb-5 origin-left"
          initial={{ scaleX: 0.3, opacity: 0.5 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ duration: 0.8, delay: index * 0.1 + 0.3, ease: easings.elegantOut }}
        />

        {/* Author info */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ duration: 0.5, delay: index * 0.1 + 0.4 }}
        >
          <p className="font-semibold text-foreground">{name}</p>
          <p className="text-sm text-primary">{role}</p>
        </motion.div>
      </motion.div>

      {/* Subtle glow on hover */}
      <motion.div
        className="absolute -bottom-20 -right-20 w-40 h-40 rounded-full bg-primary/5 blur-3xl opacity-0"
        variants={{
          hover: {
            opacity: 1,
            transition: { duration: 0.6 },
          },
        }}
      />
    </motion.div>
  )
}
