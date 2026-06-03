"use client"

import { motion } from "framer-motion"
import { MessageCircle } from "lucide-react"
import { useState } from "react"
import { easings } from "@/lib/animations"

export function WhatsAppButton() {
  const [isHovered, setIsHovered] = useState(false)
  const phoneNumber = "919876543210"
  const message = "Hello! I'm interested in your photography services."
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="fixed bottom-6 right-6 z-50 group"
      aria-label="Contact on WhatsApp"
    >
      {/* Tooltip */}
      <motion.span
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 10 }}
        transition={{ duration: 0.3, ease: easings.gentle }}
        className="absolute right-full mr-3 top-1/2 -translate-y-1/2 whitespace-nowrap bg-card border border-border px-4 py-2 rounded-lg text-sm font-medium text-foreground shadow-lg pointer-events-none"
      >
        Chat with us!
      </motion.span>
      
      {/* Button container */}
      <div className="relative w-14 h-14">
        {/* Pulse rings */}
        <motion.span
          className="absolute inset-0 rounded-full bg-[#25D366]"
          animate={{
            scale: [1, 1.4, 1.6],
            opacity: [0.4, 0.2, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
        <motion.span
          className="absolute inset-0 rounded-full bg-[#25D366]"
          animate={{
            scale: [1, 1.2, 1.4],
            opacity: [0.3, 0.15, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeOut",
            delay: 0.5,
          }}
        />
        
        {/* Main button */}
        <motion.div
          className="relative w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg"
          whileHover={{
            boxShadow: "0 0 30px rgba(37, 211, 102, 0.5)",
          }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            animate={isHovered ? { rotate: [0, -10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <MessageCircle className="w-7 h-7 text-white" />
          </motion.div>
        </motion.div>
      </div>
    </motion.a>
  )
}
