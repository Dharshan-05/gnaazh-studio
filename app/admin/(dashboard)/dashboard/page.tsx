"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { 
  Image as ImageIcon, 
  Video, 
  Star, 
  MessageSquare, 
  Calendar, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight 
} from "lucide-react"
import { supabase } from "@/lib/supabase"

// Types
interface Inquiry {
  id: string
  name: string
  phone: string
  email: string
  eventType: string
  message: string
  status: "New" | "Contacted" | "Converted" | "Closed"
  createdAt: string
}

// Relative time formatter helper
function formatTimeAgo(dateString: string) {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 60) {
      return diffMins <= 1 ? "just now" : `${diffMins}m ago`
    }
    if (diffHours < 24) {
      return `${diffHours}h ago`
    }
    if (diffDays < 30) {
      return `${diffDays}d ago`
    }
    return date.toLocaleDateString()
  } catch (e) {
    return dateString
  }
}

const defaultInquiries: Inquiry[] = [
  {
    id: "inq_1",
    name: "Priya Sharma",
    email: "priya@example.com",
    phone: "+91 98765 43210",
    eventType: "Wedding Photography",
    message: "Hi, we are looking for a photographer for our wedding in March. Please share your availability and packages.",
    status: "New",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "inq_2",
    name: "Vikram & Sneha",
    email: "vikram@example.com",
    phone: "+91 87654 32109",
    eventType: "Pre-Wedding Shoot",
    message: "We would like to book a pre-wedding shoot at a beach location. Do you travel to Goa?",
    status: "Contacted",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "inq_3",
    name: "Rohan Mehta",
    email: "rohan@example.com",
    phone: "+91 76543 21098",
    eventType: "Product Photography",
    message: "Need product photography for our e-commerce store. Approximately 50 products.",
    status: "Converted",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "inq_4",
    name: "Ananya & Karthik",
    email: "ananya@example.com",
    phone: "+91 65432 10987",
    eventType: "Full Wedding Coverage",
    message: "Looking for complete wedding coverage including photography and cinematography.",
    status: "Closed",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
]

const upcomingEvents = [
  { name: "Sharma Wedding", date: "Dec 15, 2024", type: "Wedding" },
  { name: "Pre-Wedding - Kapoor", date: "Dec 18, 2024", type: "Pre-Wedding" },
  { name: "Corporate Shoot - TechCorp", date: "Dec 20, 2024", type: "Commercial" },
  { name: "Engagement - Gupta", date: "Dec 22, 2024", type: "Engagement" },
]

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false)
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [photosCount, setPhotosCount] = useState<string>("2,543")
  const [videosCount, setVideosCount] = useState<string>("156")
  const [newInquiriesCount, setNewInquiriesCount] = useState<number>(0)
  const [reviewsCount, setReviewsCount] = useState<number>(489)
  const [pendingReviewsCount, setPendingReviewsCount] = useState<number>(0)

  useEffect(() => {
    setMounted(true)

    // Load Inquiries from NestJS backend
    const fetchInquiries = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          // Gracefully load fallback mockup defaults silently
          setInquiries(defaultInquiries)
          setNewInquiriesCount(defaultInquiries.filter(i => i.status === "New").length)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/inquiries`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to fetch inquiries: ${res.statusText}`)
        }

        const data = await res.json()
        const rawInquiries = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        const mapped: Inquiry[] = rawInquiries.map((row: any) => ({
          id: row.id,
          name: row.name,
          phone: row.phone,
          email: row.email,
          eventType: row.event_type,
          message: row.package_name 
            ? `[Package: ${row.package_name}] ${row.message}`
            : row.message,
          status: row.status as Inquiry["status"],
          createdAt: row.created_at
        }))

        setInquiries(mapped)
        setNewInquiriesCount(mapped.filter(i => i.status === "New").length)
      } catch (err) {
        console.error("Failed to fetch dashboard inquiries from NestJS backend", err)
        // Fallback to defaultInquiries
        setInquiries(defaultInquiries)
        setNewInquiriesCount(defaultInquiries.filter(i => i.status === "New").length)
      }
    }

    fetchInquiries()

    // Load Photos Count from NestJS backend
    const fetchPhotosCount = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/gallery`)

        if (!res.ok) {
          throw new Error(`Failed to fetch gallery: ${res.statusText}`)
        }

        const data = await res.json()
        const rawPhotos = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        setPhotosCount((rawPhotos?.length || 0).toLocaleString())
      } catch (e) {
        console.error("Failed to fetch dashboard photos count from NestJS backend", e)
      }
    }

    fetchPhotosCount()
    // Load Videos Count from NestJS backend
    const fetchVideosCount = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/videos`)

        if (!res.ok) {
          throw new Error(`Failed to fetch videos: ${res.statusText}`)
        }

        const data = await res.json()
        const rawVideos = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        setVideosCount((rawVideos?.length || 0).toLocaleString())
      } catch (e) {
        console.error("Failed to fetch dashboard videos count from NestJS backend", e)
      }
    }

    fetchVideosCount()

    // Load Reviews Count from NestJS backend
    const fetchReviewsCount = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          // Exit silently during layout mount state transition
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/reviews`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to fetch reviews: ${res.statusText}`)
        }

        const data = await res.json()
        const rawReviews = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        setReviewsCount(rawReviews.length)
        setPendingReviewsCount(rawReviews.filter((r: any) => r.status === "Pending").length)
      } catch (e) {
        console.error("Failed to fetch dashboard reviews count from NestJS backend", e)
      }
    }

    fetchReviewsCount()
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const stats = [
    { 
      label: "Total Photos", 
      value: photosCount, 
      change: "+12%", 
      trend: "up",
      icon: ImageIcon 
    },
    { 
      label: "Total Videos", 
      value: videosCount, 
      change: "+8%", 
      trend: "up",
      icon: Video 
    },
    { 
      label: "Total Reviews", 
      value: reviewsCount.toString(), 
      change: pendingReviewsCount > 0 ? `+${pendingReviewsCount}` : "0", 
      trend: pendingReviewsCount > 0 ? "up" : "down",
      icon: Star 
    },
    { 
      label: "New Inquiries", 
      value: newInquiriesCount.toString(), 
      change: newInquiriesCount > 0 ? `+${newInquiriesCount}` : "0", 
      trend: newInquiriesCount > 0 ? "up" : "down",
      icon: MessageSquare 
    },
  ]

  // Get first 4 inquiries for recent panel
  const recentInquiries = inquiries.slice(0, 4)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-light text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-card border border-border p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-3xl font-light text-foreground">{stat.value}</p>
              </div>
              <div className="p-2 bg-primary/10 text-primary animate-pulse-glow">
                <stat.icon size={20} />
              </div>
            </div>
            <div className={`flex items-center gap-1 mt-4 text-sm ${
              stat.trend === "up" ? "text-green-500" : "text-zinc-500"
            }`}>
              {stat.trend === "up" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {stat.label === "Total Reviews" 
                ? `${stat.change} pending approval`
                : `${stat.change} active`
              }
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Inquiries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card border border-border p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-foreground">Recent Inquiries</h2>
            <Link href="/admin/inquiries" className="text-sm text-primary hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {recentInquiries.length > 0 ? (
              recentInquiries.map((inquiry, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="text-foreground font-medium text-sm">{inquiry.name}</p>
                    <p className="text-xs text-muted-foreground">{inquiry.eventType}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                      inquiry.status === "New" ? "bg-primary/20 text-primary" :
                      inquiry.status === "Contacted" ? "bg-blue-500/20 text-blue-400" :
                      inquiry.status === "Converted" ? "bg-green-500/20 text-green-400" :
                      "bg-zinc-500/20 text-zinc-400"
                    }`}>
                      {inquiry.status}
                    </span>
                    <p className="text-[10px] text-muted-foreground mt-1">{formatTimeAgo(inquiry.createdAt)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-muted-foreground text-sm">
                No recent inquiries.
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card border border-border p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-foreground">Upcoming Events</h2>
            <Calendar className="text-muted-foreground" size={20} />
          </div>
          <div className="space-y-4">
            {upcomingEvents.map((event, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-foreground font-medium text-sm">{event.name}</p>
                  <p className="text-xs text-primary">{event.type}</p>
                </div>
                <div className="text-right text-sm text-foreground font-light">
                  <p>{event.date}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {[
          { label: "Upload Photos", href: "/admin/gallery", icon: ImageIcon },
          { label: "Upload Videos", href: "/admin/videos", icon: Video },
          { label: "Manage Packages", href: "/admin/packages", icon: DollarSign },
          { label: "View Reviews", href: "/admin/reviews", icon: Star },
        ].map((action, index) => (
          <a
            key={index}
            href={action.href}
            className="flex items-center gap-3 p-4 bg-card border border-border hover:border-primary/50 transition-colors"
          >
            <action.icon className="text-primary animate-pulse-glow" size={20} />
            <span className="text-foreground text-sm font-medium">{action.label}</span>
          </a>
        ))}
      </motion.div>
    </div>
  )
}
