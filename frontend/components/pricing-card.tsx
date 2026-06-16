"use client"

import { motion } from "framer-motion"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { easings } from "@/lib/animations"

interface PricingCardProps {
  title: string
  price: string
  description?: string
  features: string[]
  featured?: boolean
  index: number
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 50,
    scale: 0.95,
    filter: "blur(10px)",
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      delay: index * 0.12,
      ease: easings.elegantOut,
    },
  }),
}

const featureVariants = {
  hidden: { opacity: 0, x: -15 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.06,
      ease: easings.gentle,
    },
  }),
}

export function PricingCard({
  title,
  price,
  description,
  features,
  featured = false,
  index,
}: PricingCardProps) {
  const displayPrice = String(price).startsWith("₹") ? price : `₹${price}`

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.05 }}
      whileHover="hover"
      className={`relative rounded-2xl p-8 lg:p-10 overflow-hidden group ${
        featured
          ? "bg-gradient-to-b from-primary/10 via-card to-card border-2 border-primary"
          : "bg-card border border-border"
      }`}
    >
      {/* Animated background gradient for featured */}
      {featured && (
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.3) 0%, transparent 50%)",
              "radial-gradient(circle at 100% 100%, rgba(212,175,55,0.3) 0%, transparent 50%)",
              "radial-gradient(circle at 0% 0%, rgba(212,175,55,0.3) 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Hover glow effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0"
        variants={{
          hover: {
            opacity: 1,
            boxShadow: featured
              ? "0 0 40px rgba(212,175,55,0.2), inset 0 0 40px rgba(212,175,55,0.05)"
              : "0 0 30px rgba(212,175,55,0.1)",
            transition: { duration: 0.5 },
          },
        }}
      />

      {/* Featured badge */}
      {featured && (
        <motion.div
          className="absolute -top-4 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.05 }}
          transition={{ delay: index * 0.15 + 0.3, duration: 0.5 }}
        >
          <motion.span
            className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-wider"
            animate={{
              boxShadow: [
                "0 0 0 0 rgba(212,175,55,0.4)",
                "0 0 0 8px rgba(212,175,55,0)",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Most Popular
          </motion.span>
        </motion.div>
      )}

      <motion.div
        className="relative z-10"
        variants={{
          hover: {
            y: -5,
            transition: { duration: 0.4, ease: easings.gentle },
          },
        }}
      >
        {/* Title */}
        <div className="text-center mb-8">
          <motion.h3
            className={`text-xl font-serif font-semibold text-foreground mb-4 transition-colors duration-300 ${
              featured ? "group-hover:text-[#d4af37]" : "group-hover:text-white"
            }`}
          >
            {title}
          </motion.h3>
          
          {/* Price with scale animation */}
          <motion.div
            className="flex items-baseline justify-center gap-1"
            variants={{
              hover: {
                scale: 1.05,
                transition: { duration: 0.4, ease: easings.gentle },
              },
            }}
          >
            <span
              className={`text-4xl lg:text-5xl font-bold ${
                featured ? "gold-gradient" : "text-foreground"
              }`}
            >
              {displayPrice}
            </span>
          </motion.div>

          {/* Description */}
          {description && (
            <p className="text-muted-foreground text-sm mt-4 min-h-[40px] line-clamp-2">
              {description}
            </p>
          )}
        </div>

        {/* Features list with stagger */}
        <motion.ul className="space-y-4 mb-8">
          {features.map((feature, i) => (
            <motion.li
              key={i}
              custom={i}
              variants={featureVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.05 }}
              className="flex items-start gap-3 group/item"
            >
              <motion.div
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  featured ? "bg-primary" : "bg-primary/20"
                }`}
                whileHover={{ scale: 1.2 }}
                transition={{ duration: 0.2 }}
              >
                <Check
                  className={`w-3 h-3 ${
                    featured ? "text-primary-foreground" : "text-primary"
                  }`}
                />
              </motion.div>
              <span className="text-muted-foreground text-sm group-hover/item:text-foreground transition-colors duration-300">
                {feature}
              </span>
            </motion.li>
          ))}
        </motion.ul>

        {/* CTA Button */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            asChild
            className={`w-full py-6 ${
              featured
                ? "bg-primary text-primary-foreground hover:bg-primary/90 gold-glow"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            <Link href={`/contact?package=${encodeURIComponent(title)}`}>
              Get Quote
            </Link>
          </Button>
        </motion.div>
      </motion.div>

      {/* Corner decorations */}
      <div className="absolute top-3 left-3 w-6 h-6 border-l border-t border-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute bottom-3 right-3 w-6 h-6 border-r border-b border-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  )
}
