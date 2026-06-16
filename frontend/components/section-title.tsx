"use client"

import { motion } from "framer-motion"
import { easings } from "@/lib/animations"

interface SectionTitleProps {
  subtitle?: string
  title: string
  description?: string
  center?: boolean
  light?: boolean
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
}

const lineVariants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: easings.elegantOut,
    },
  },
}

const textVariants = {
  hidden: { 
    opacity: 0, 
    y: 30,
    filter: "blur(10px)",
  },
  visible: { 
    opacity: 1, 
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: easings.elegantOut,
    },
  },
}

export function SectionTitle({
  subtitle,
  title,
  description,
  center = true,
  light = false,
}: SectionTitleProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      className={`max-w-3xl ${center ? "mx-auto text-center" : ""} mb-12 lg:mb-16`}
    >
      {subtitle && (
        <motion.div
          variants={textVariants}
          className="flex items-center justify-center gap-4 mb-4"
        >
          {center && (
            <motion.div
              variants={lineVariants}
              className="hidden sm:block h-px w-12 bg-primary/50 origin-right"
            />
          )}
          <span className="text-sm font-medium tracking-[0.3em] uppercase text-primary">
            {subtitle}
          </span>
          {center && (
            <motion.div
              variants={lineVariants}
              className="hidden sm:block h-px w-12 bg-primary/50 origin-left"
            />
          )}
        </motion.div>
      )}
      
      <motion.h2
        variants={textVariants}
        className={`text-3xl md:text-4xl lg:text-5xl font-serif font-semibold leading-tight text-balance ${
          light ? "text-foreground" : "text-foreground"
        }`}
      >
        {title}
      </motion.h2>
      
      {description && (
        <motion.p
          variants={textVariants}
          className={`mt-5 text-lg leading-relaxed ${
            light ? "text-muted-foreground" : "text-muted-foreground"
          }`}
        >
          {description}
        </motion.p>
      )}
    </motion.div>
  )
}
