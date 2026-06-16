"use client"

import { motion } from "framer-motion"
import type { LucideIcon } from "lucide-react"
import { easings } from "@/lib/animations"

interface ServiceCardProps {
  icon: LucideIcon
  title: string
  description: string
  index: number
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    filter: "blur(10px)",
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      delay: index * 0.08,
      ease: easings.elegantOut,
    },
  }),
}

export function ServiceCard({ icon: Icon, title, description, index }: ServiceCardProps) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      whileHover="hover"
      className="group relative p-6 lg:p-8 rounded-xl bg-card border border-border overflow-hidden"
    >
      {/* Animated border gradient on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background: "linear-gradient(135deg, rgba(212,175,55,0.1) 0%, transparent 50%, rgba(212,175,55,0.1) 100%)",
        }}
      />
      
      {/* Subtle glow effect */}
      <motion.div
        className="absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100"
        initial={false}
        animate={{
          boxShadow: "0 0 0 1px rgba(212,175,55,0.3)",
        }}
        transition={{ duration: 0.5 }}
      />

      <motion.div
        className="relative z-10"
        variants={{
          hover: {
            y: -4,
            transition: { duration: 0.4, ease: easings.gentle },
          },
        }}
      >
        {/* Icon with sophisticated hover */}
        <motion.div
          className="w-14 h-14 rounded-xl bg-primary/10 group-hover:bg-[#d4af37]/20 transition-colors duration-500 flex items-center justify-center mb-5 overflow-hidden relative"
          variants={{
            hover: {
              scale: 1.05,
              transition: { duration: 0.4, ease: easings.gentle },
            },
          }}
        >
          <motion.div
            variants={{
              hover: {
                rotate: [0, -10, 10, 0],
                transition: { duration: 0.6, ease: "easeInOut" },
              },
            }}
          >
            <Icon className="w-7 h-7 text-primary" />
          </motion.div>
        </motion.div>

        {/* Title with color transition */}
        <motion.h3
          className="text-xl font-serif font-semibold text-foreground mb-3 transition-colors duration-500 group-hover:text-primary"
        >
          {title}
        </motion.h3>

        {/* Description */}
        <motion.p
          className="text-muted-foreground group-hover:text-white/80 transition-colors duration-500 text-sm leading-relaxed"
        >
          {description}
        </motion.p>
      </motion.div>

      {/* Corner accent */}
      <motion.div
        className="absolute bottom-0 right-0 w-16 h-16 opacity-0 group-hover:opacity-100"
        initial={false}
        variants={{
          hover: {
            opacity: 1,
            transition: { duration: 0.5 },
          },
        }}
      >
        <div className="absolute bottom-3 right-3 w-8 h-8 border-r border-b border-primary/40" />
      </motion.div>
    </motion.div>
  )
}
