"use client"

import { motion } from "framer-motion"

export function PageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d0d0d] text-foreground">
      {/* Premium Loader Ring */}
      <div className="relative w-20 h-20">
        {/* Inner static gold blur */}
        <div className="absolute inset-0 rounded-full bg-primary/10 blur-md animate-pulse" />
        
        {/* Spinning gradient ring */}
        <motion.div
          className="w-full h-full rounded-full border-t-2 border-r-2 border-primary border-b-transparent border-l-transparent shadow-[0_0_20px_rgba(212,175,55,0.2)]"
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* Brand Shimmer Name */}
      <h2 className="mt-6 text-xl font-serif font-semibold tracking-widest uppercase text-shimmer">
        Gnaazh Studio
      </h2>
      <p className="mt-2 text-xs tracking-[0.25em] text-muted-foreground uppercase font-light">
        Loading Cinematic Experience
      </p>
    </div>
  )
}
