"use client"

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import Image from "next/image"
import { useRef } from "react"
import { easings } from "@/lib/animations"

interface PortfolioCardProps {
  image: string
  title: string
  category: string
  index: number
}

const cardVariants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    filter: "blur(15px)",
  },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      delay: index * 0.1,
      ease: easings.elegantOut,
    },
  }),
}

export function PortfolioCard({ image, title, category, index }: PortfolioCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  
  // Mouse position for 3D tilt effect
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  
  // Smooth spring animation for tilt
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), {
    stiffness: 150,
    damping: 20,
  })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 150,
    damping: 20,
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <motion.div
      ref={cardRef}
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      className="group relative overflow-hidden rounded-xl cursor-pointer"
    >
      <motion.div
        className="aspect-[4/5] relative overflow-hidden rounded-xl"
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.6, ease: easings.gentle }}
      >
        {/* Image with zoom effect */}
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.05 }}
          whileHover={{ scale: 1.15 }}
          transition={{ duration: 0.8, ease: easings.elegantOut }}
        >
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover"
          />
        </motion.div>

        {/* Gradient overlay with reveal animation */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: easings.gentle }}
        />

        {/* Side accent line */}
        <motion.div
          className="absolute left-0 top-1/4 w-1 h-0 bg-primary"
          initial={{ height: 0 }}
          whileHover={{ height: "50%" }}
          transition={{ duration: 0.5, ease: easings.elegantOut }}
        />

        {/* Content overlay */}
        <motion.div
          className="absolute inset-0 flex flex-col justify-end p-6"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <motion.span
            className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-2"
            initial={{ opacity: 0, y: 20 }}
            whileHover={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: easings.elegantOut }}
          >
            {category}
          </motion.span>
          <motion.h3
            className="text-xl font-serif font-semibold text-foreground"
            initial={{ opacity: 0, y: 20 }}
            whileHover={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: easings.elegantOut }}
          >
            {title}
          </motion.h3>
          
          {/* View indicator */}
          <motion.div
            className="mt-4 flex items-center gap-2 text-primary"
            initial={{ opacity: 0, x: -10 }}
            whileHover={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: easings.elegantOut }}
          >
            <span className="text-sm font-medium">View Project</span>
            <motion.svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="text-primary"
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <path
                d="M3 8h10m0 0L9 4m4 4L9 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.div>
        </motion.div>

        {/* Shine effect on hover */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          initial={{ opacity: 0, x: "-100%" }}
          whileHover={{ opacity: 0.1, x: "100%" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{
            background: "linear-gradient(90deg, transparent, white, transparent)",
          }}
        />
      </motion.div>
    </motion.div>
  )
}
