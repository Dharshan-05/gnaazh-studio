"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Eye, Mail, Phone, Calendar, MessageSquare, Trash2 } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Schema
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

const defaultInquiries: Inquiry[] = [
  {
    id: "inq_1",
    name: "Priya Sharma",
    email: "priya@example.com",
    phone: "+91 98765 43210",
    eventType: "Wedding Photography",
    message: "Hi, we are looking for a photographer for our wedding in March. Please share your availability and packages.",
    status: "New",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    id: "inq_2",
    name: "Vikram & Sneha",
    email: "vikram@example.com",
    phone: "+91 87654 32109",
    eventType: "Pre-Wedding Shoot",
    message: "We would like to book a pre-wedding shoot at a beach location. Do you travel to Goa?",
    status: "Contacted",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() // 5 hours ago
  },
  {
    id: "inq_3",
    name: "Rohan Mehta",
    email: "rohan@example.com",
    phone: "+91 76543 21098",
    eventType: "Product Photography",
    message: "Need product photography for our e-commerce store. Approximately 50 products.",
    status: "Converted",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
  },
  {
    id: "inq_4",
    name: "Ananya & Karthik",
    email: "ananya@example.com",
    phone: "+91 65432 10987",
    eventType: "Full Wedding Coverage",
    message: "Looking for complete wedding coverage including photography and cinematography.",
    status: "Closed",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
  },
]

const statusColors: Record<Inquiry["status"], string> = {
  New: "bg-primary/20 text-primary",
  Contacted: "bg-blue-500/20 text-blue-400",
  Converted: "bg-green-500/20 text-green-400",
  Closed: "bg-zinc-500/20 text-zinc-400"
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
      return diffMins <= 1 ? "just now" : `${diffMins} minutes ago`
    }
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
    }
    if (diffDays < 30) {
      return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
    }
    return date.toLocaleDateString()
  } catch (e) {
    return dateString
  }
}

export default function InquiriesManagementPage() {
  const [mounted, setMounted] = useState(false)
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Map Supabase row to Inquiry interface properties
  const mapInquiry = (row: any): Inquiry => ({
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
  })

  // Fetch inquiries from NestJS backend
  const fetchInquiries = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        throw new Error("Please login again")
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/admin/inquiries`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Please login again")
        }
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to load inquiries: ${res.statusText}`)
      }

      const data = await res.json()
      const rawInquiries = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
      setInquiries(rawInquiries.map(mapInquiry))
    } catch (e: any) {
      console.error("Failed to load inquiries", e)
      setError(e.message || "Failed to load inquiries from NestJS backend")
    } finally {
      setIsLoading(false)
    }
  }

  // Load inquiries on mount
  useEffect(() => {
    setMounted(true)
    fetchInquiries()
  }, [])

  const filteredInquiries = filterStatus === "all" 
    ? inquiries 
    : inquiries.filter(i => i.status === filterStatus)

  // Update status in NestJS backend
  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        alert("Please login again")
        return
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/admin/inquiries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus as Inquiry["status"] })
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to update status: ${res.statusText}`)
      }

      const updated = inquiries.map(i => i.id === id ? { ...i, status: newStatus as Inquiry["status"] } : i)
      setInquiries(updated)
      
      if (selectedInquiry?.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: newStatus as Inquiry["status"] })
      }
    } catch (e: any) {
      console.error("Failed to update status", e)
      alert(e.message || "Failed to update inquiry status")
    }
  }

  // Delete inquiry from NestJS backend
  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this inquiry?")) {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          alert("Please login again")
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/inquiries/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to delete inquiry: ${res.statusText}`)
        }

        const updated = inquiries.filter(i => i.id !== id)
        setInquiries(updated)
        
        if (selectedInquiry?.id === id) {
          setSelectedInquiry(null)
        }
      } catch (e: any) {
        console.error("Failed to delete inquiry", e)
        alert(e.message || "Failed to delete inquiry")
      }
    }
  }

  if (!mounted || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-light text-foreground">Customer Inquiries</h1>
          <p className="text-muted-foreground">Manage and respond to customer inquiries</p>
        </div>
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-lg text-center space-y-4">
          <p className="font-semibold text-lg">⚠️ Error Loading Inquiries</p>
          <p className="text-sm">{error}</p>
          <button
            onClick={fetchInquiries}
            className="px-6 py-2 bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors uppercase tracking-widest text-xs"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-light text-foreground">Customer Inquiries</h1>
        <p className="text-muted-foreground">Manage and respond to customer inquiries</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-card border border-border p-4">
        <div className="flex flex-wrap gap-2">
          {["all", "New", "Contacted", "Converted", "Closed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {status}
              {status !== "all" && (
                <span className="ml-2 font-semibold">
                  ({inquiries.filter(i => i.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Inquiries List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredInquiries.length > 0 ? (
            filteredInquiries.map((inquiry) => (
              <motion.div
                key={inquiry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedInquiry(inquiry)}
                className={`bg-card border p-4 cursor-pointer transition-colors ${
                  selectedInquiry?.id === inquiry.id ? "border-primary" : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-foreground font-medium">{inquiry.name}</h3>
                    <p className="text-xs text-primary">{inquiry.eventType}</p>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${statusColors[inquiry.status]}`}>
                    {inquiry.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                  {inquiry.message}
                </p>
                <p className="text-xs text-muted-foreground">{formatTimeAgo(inquiry.createdAt)}</p>
              </motion.div>
            ))
          ) : (
            <div className="bg-card border border-border p-12 text-center text-muted-foreground">
              No inquiries found in this category.
            </div>
          )}
        </div>

        {/* Inquiry Detail Panel */}
        <div className="lg:col-span-1">
          {selectedInquiry ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card border border-border p-6 sticky top-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-foreground">Inquiry Details</h2>
                <button 
                  onClick={() => handleDelete(selectedInquiry.id)}
                  className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  title="Delete Inquiry"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Name</p>
                  <p className="text-foreground">{selectedInquiry.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-primary" />
                  <a href={`mailto:${selectedInquiry.email}`} className="text-foreground hover:text-primary text-sm break-all">
                    {selectedInquiry.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-primary" />
                  <a href={`tel:${selectedInquiry.phone}`} className="text-foreground hover:text-primary text-sm">
                    {selectedInquiry.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-primary" />
                  <span className="text-foreground text-sm">
                    {new Date(selectedInquiry.createdAt).toLocaleDateString(undefined, { 
                      year: 'numeric', month: 'long', day: 'numeric' 
                    })}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Event Type</p>
                  <p className="text-primary text-sm">{selectedInquiry.eventType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Message</p>
                  <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{selectedInquiry.message}</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Update Status</p>
                <select 
                  value={selectedInquiry.status}
                  onChange={(e) => handleStatusChange(selectedInquiry.id, e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-border text-foreground focus:border-primary focus:outline-none text-sm"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Converted">Converted</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="flex gap-2">
                <a 
                  href={`mailto:${selectedInquiry.email}`}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground text-sm hover:bg-primary/90 transition-colors"
                >
                  <Mail size={16} />
                  Email
                </a>
                <a 
                  href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#25D366] text-white text-sm hover:bg-[#128C7E] transition-colors"
                >
                  <MessageSquare size={16} />
                  WhatsApp
                </a>
              </div>
            </motion.div>
          ) : (
            <div className="bg-card border border-border p-6 text-center">
              <Eye className="mx-auto mb-4 text-muted-foreground/60" size={48} />
              <p className="text-muted-foreground">Select an inquiry to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
