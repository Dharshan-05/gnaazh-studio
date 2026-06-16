"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import { AnimatedCounter } from "@/components/animated-counter"
import { Camera, Award, Users, Calendar } from "lucide-react"
import { easings } from "@/lib/animations"

const stats = [
  {
    icon: Camera,
    value: 500,
    suffix: "+",
    label: "Weddings Captured",
  },
  {
    icon: Calendar,
    value: 10,
    suffix: "+",
    label: "Years Experience",
  },
  {
    icon: Award,
    value: 50,
    suffix: "+",
    label: "Awards Won",
  },
  {
    icon: Users,
    value: 1000,
    suffix: "+",
    label: "Happy Clients",
  },
]

const statVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.9,
  },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      delay: index * 0.15,
      ease: easings.elegantOut,
    },
  }),
}

export function StatsSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"])

  return (
    <section ref={sectionRef} className="py-20 lg:py-24 bg-card border-y border-border relative overflow-hidden">
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 opacity-30"
        style={{ y: backgroundY }}
      >
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      </motion.div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              custom={index}
              variants={statVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.05 }}
              whileHover="hover"
              className="text-center relative group"
            >
              {/* Icon container with enhanced animation */}
              <motion.div
                className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors duration-500 flex items-center justify-center relative overflow-hidden"
                variants={{
                  hover: {
                    scale: 1.1,
                    transition: { duration: 0.4, ease: easings.gentle },
                  },
                }}
              >
                {/* Rotating border effect on hover */}
                <motion.div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100"
                  animate={{
                    background: [
                      "linear-gradient(0deg, rgba(212,175,55,0.3), transparent)",
                      "linear-gradient(360deg, rgba(212,175,55,0.3), transparent)",
                    ],
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
                <motion.div
                  variants={{
                    hover: {
                      rotate: [0, -15, 15, 0],
                      transition: { duration: 0.6, ease: "easeInOut" },
                    },
                  }}
                >
                  <stat.icon className="w-8 h-8 text-primary relative z-10" />
                </motion.div>
              </motion.div>

              {/* Value with scale animation */}
              <motion.div
                className="text-3xl lg:text-4xl xl:text-5xl font-bold text-foreground mb-3"
                variants={{
                  hover: {
                    scale: 1.05,
                    transition: { duration: 0.3 },
                  },
                }}
              >
                <AnimatedCounter end={stat.value} suffix={stat.suffix} />
              </motion.div>

              {/* Label */}
              <motion.p
                className="text-sm lg:text-base text-muted-foreground group-hover:text-primary/90 transition-colors duration-300"
              >
                {stat.label}
              </motion.p>

              {/* Decorative underline on hover */}
              <motion.div
                className="absolute -bottom-2 left-1/2 h-0.5 bg-primary rounded-full"
                initial={{ width: 0, x: "-50%" }}
                variants={{
                  hover: {
                    width: "40%",
                    transition: { duration: 0.4, ease: easings.elegantOut },
                  },
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
