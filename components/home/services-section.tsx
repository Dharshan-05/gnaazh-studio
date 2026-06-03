"use client"

import { SectionTitle } from "@/components/section-title"
import { ServiceCard } from "@/components/service-card"
import {
  Camera,
  Video,
  Heart,
  Sparkles,
  User,
  Film,
  Building2,
  Package,
  Clapperboard,
  Wand2,
} from "lucide-react"

const services = [
  {
    icon: Camera,
    title: "Wedding Photography",
    description: "Capturing every magical moment of your special day with artistic excellence and attention to detail.",
  },
  {
    icon: Video,
    title: "Wedding Videography",
    description: "Cinematic wedding films that tell your unique love story through stunning visuals and emotions.",
  },
  {
    icon: Heart,
    title: "Candid Photography",
    description: "Natural, unposed moments captured authentically to preserve genuine emotions and connections.",
  },
  {
    icon: Sparkles,
    title: "Pre-Wedding Shoots",
    description: "Creative and romantic pre-wedding sessions at stunning locations to celebrate your love.",
  },
  {
    icon: User,
    title: "Modelling Photography",
    description: "Professional portfolio shoots that highlight your unique features and personality.",
  },
  {
    icon: Film,
    title: "Ad Film Photography",
    description: "High-impact commercial photography for advertisements and marketing campaigns.",
  },
  {
    icon: Building2,
    title: "Industrial Photography",
    description: "Professional documentation of industrial processes, facilities, and corporate events.",
  },
  {
    icon: Package,
    title: "Product Photography",
    description: "Stunning product images that showcase your items in the best light for e-commerce and marketing.",
  },
  {
    icon: Clapperboard,
    title: "Cinematography",
    description: "Premium video production with cinematic storytelling for films, documentaries, and events.",
  },
  {
    icon: Wand2,
    title: "All Kind of Editing",
    description: "Professional post-production services including color grading, retouching, and video editing.",
  },
]

export function ServicesSection() {
  return (
    <section className="py-20 lg:py-32 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <SectionTitle
          subtitle="Our Services"
          title="Premium Photography Services"
          description="We offer a comprehensive range of photography and videography services tailored to capture your most precious moments."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <ServiceCard
              key={service.title}
              icon={service.icon}
              title={service.title}
              description={service.description}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
