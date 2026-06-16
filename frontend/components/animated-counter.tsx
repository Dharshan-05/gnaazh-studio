"use client"

import { useEffect, useState, useRef } from "react"
import { motion, useInView, useSpring, useMotionValue } from "framer-motion"
import { easings } from "@/lib/animations"

interface AnimatedCounterProps {
  end: number
  duration?: number
  suffix?: string
  prefix?: string
}

export function AnimatedCounter({
  end,
  duration = 2.5,
  suffix = "",
  prefix = "",
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: false, amount: 0.05 })
  
  const motionValue = useMotionValue(0)
  const springValue = useSpring(motionValue, {
    stiffness: 50,
    damping: 20,
  })

  useEffect(() => {
    if (!isInView) return
    
    motionValue.set(end)
    
    const unsubscribe = springValue.on("change", (latest) => {
      setDisplayValue(Math.round(latest))
    })

    return () => unsubscribe()
  }, [isInView, end, motionValue, springValue])

  return (
    <motion.span
      ref={ref}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.6, ease: easings.elegantOut }}
      className="tabular-nums inline-block"
    >
      <motion.span
        key={displayValue}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.1 }}
      >
        {prefix}{displayValue}{suffix}
      </motion.span>
    </motion.span>
  )
}
