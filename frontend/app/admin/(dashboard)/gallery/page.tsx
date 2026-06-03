"use client"

import { useState, useEffect, ChangeEvent, FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { 
  Upload, 
  Search, 
  Trash2, 
  Eye, 
  X,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ImageIcon
} from "lucide-react"
import { supabase } from "@/lib/supabase"

// Types
export interface GalleryItem {
  id: string
  title: string
  category: string
  type: "photo"
  imageUrl: string
  cloudinaryPublicId: string | null
  createdAt: string
}

const categories = ["All", "Wedding Photography", "Pre-Wedding Shoots", "Birthday Events", "Corporate Events", "Cinematic Videos"]

// Mock defaults
const DEFAULT_GALLERY: GalleryItem[] = [
  { id: "1", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600", category: "Wedding Photography", title: "Sharma Wedding", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-20" },
  { id: "2", imageUrl: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?q=80&w=600", category: "Wedding Photography", title: "Golden Hour Capture", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-18" },
  { id: "3", imageUrl: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?q=80&w=600", category: "Pre-Wedding Shoots", title: "Beach Romance Shoot", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-15" },
  { id: "4", imageUrl: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=600", category: "Birthday Events", title: "Sweet Sixteen Party", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-12" },
  { id: "5", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600", category: "Wedding Photography", title: "First Dance Waltz", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-10" },
  { id: "6", imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600", category: "Corporate Events", title: "Tech Leadership Summit", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-08" },
  { id: "7", imageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600", category: "Birthday Events", title: "Traditional Cradle Ceremony", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-05" },
  { id: "8", imageUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600", category: "Wedding Photography", title: "The Ring Exchange", type: "photo", cloudinaryPublicId: null, createdAt: "2026-05-01" },
  { id: "9", imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=600", category: "Cinematic Videos", title: "Cinematic Reel Highlights", type: "photo", cloudinaryPublicId: null, createdAt: "2026-04-28" }
]

export default function GalleryManagementPage() {
  const [mounted, setMounted] = useState<boolean>(false)
  const [activeCategory, setActiveCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [showUploadModal, setShowUploadModal] = useState(false)
  
  // State
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY)

  // Upload Form Inputs
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadCategory, setUploadCategory] = useState("Wedding Photography")
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploadBase64, setUploadBase64] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  // Toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(true)

  // Lightbox Preview
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  // Load from NestJS backend on mount
  useEffect(() => {
    setMounted(true)
    const fetchGallery = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/gallery`)

        if (!res.ok) {
          throw new Error(`Failed to fetch gallery: ${res.statusText}`)
        }

        const data = await res.json()
        const rawGallery = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        const mapped: GalleryItem[] = rawGallery.map((item: any) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          type: "photo",
          imageUrl: item.image_url,
          cloudinaryPublicId: item.cloudinary_public_id,
          createdAt: item.created_at ? item.created_at.split("T")[0] : "Recent"
        }))
        setGallery(mapped)
      } catch (e) {
        console.error("Failed to fetch gallery items from NestJS backend", e)
        // Fallback to DEFAULT_GALLERY
        setGallery(DEFAULT_GALLERY)
      }
    }
    fetchGallery()
  }, [])

  // Toast notifier
  const showToast = (message: string, success: boolean) => {
    setToastMessage(message)
    setIsSuccess(success)
  }

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // File Change selector (converts to Base64 instantly for preview only)
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please upload only image files.", false)
        return
      }
      setUploadFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setUploadBase64(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle Photo Upload via NestJS backend
  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!uploadTitle.trim()) {
      showToast("Please enter a photo title.", false)
      return
    }
    if (!uploadFile) {
      showToast("Please select a photo to upload.", false)
      return
    }

    setIsUploading(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        showToast("Please login again", false)
        setIsUploading(false)
        return
      }

      const formData = new FormData()
      formData.append("file", uploadFile)
      formData.append("title", uploadTitle.trim())
      formData.append("category", uploadCategory)
      formData.append("type", "photo")

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const uploadRes = await fetch(`${apiUrl}/admin/gallery/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData,
      })

      if (!uploadRes.ok) {
        const errorData = await uploadRes.json()
        throw new Error(errorData.message || "Failed to upload image to NestJS backend")
      }

      const resData = await uploadRes.json()
      const data = resData && resData.success && resData.data ? resData.data : resData;

      const newItem: GalleryItem = {
        id: data.id,
        title: data.title,
        category: data.category,
        type: "photo",
        imageUrl: data.image_url,
        cloudinaryPublicId: data.cloudinary_public_id,
        createdAt: data.created_at ? data.created_at.split("T")[0] : new Date().toISOString().split("T")[0]
      }

      setGallery(prev => [newItem, ...prev])
      showToast("Photo uploaded successfully!", true)

      // Reset States
      setUploadTitle("")
      setUploadCategory("Wedding Photography")
      setUploadFile(null)
      setUploadBase64(null)
      setShowUploadModal(false)
    } catch (err: any) {
      console.error("Upload handler error:", err)
      showToast(err.message || "Failed to complete photo upload.", false)
    } finally {
      setIsUploading(false)
    }
  }

  // Handle Delete Photo from NestJS backend
  const handleDeletePhoto = async (id: string, cloudinaryPublicId: string | null) => {
    const confirmed = window.confirm("Are you sure you want to delete this photo?")
    if (confirmed) {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/gallery/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || "Failed to delete photo from NestJS backend")
        }

        setGallery(prev => prev.filter(item => item.id !== id))
        showToast("Photo deleted successfully!", true)
      } catch (err: any) {
        console.error("Deletion handler error:", err)
        showToast(err.message || "Failed to delete photo.", false)
      }
    }
  }

  // Filter items
  const filteredItems = gallery.filter(item => {
    const matchesCategory = activeCategory === "All" || item.category === activeCategory
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  // Avoid hydration mismatch error
  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-16 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border ${
              isSuccess 
                ? "bg-emerald-950/95 border-emerald-500/30 text-emerald-300" 
                : "bg-red-950/95 border-red-500/30 text-red-300"
            } backdrop-blur-xl min-w-[300px]`}
          >
            {isSuccess ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
            <span className="text-sm font-medium tracking-wide">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light text-foreground">Gallery Management</h1>
          <p className="text-muted-foreground font-light mt-1">Manage and upload high-resolution photos for Gnaazh Studio portfolio.</p>
        </div>
        <button 
          onClick={() => setShowUploadModal(true)}
          className="flex items-center justify-center gap-2 px-6 h-12 bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-all duration-300 gold-glow"
        >
          <Plus size={16} />
          Upload Photo
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-card border border-border p-4 rounded-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 text-xs uppercase tracking-widest transition-all duration-300 border ${
                  activeCategory === category
                    ? "bg-primary text-primary-foreground border-primary gold-glow"
                    : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="text"
              placeholder="Search photo title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none transition-all rounded-md"
            />
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative bg-card border border-border overflow-hidden rounded-xl shadow-md hover:border-primary/40 transition-colors"
            >
              <div className="aspect-square relative w-full overflow-hidden">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  unoptimized
                />
                
                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3">
                  <button 
                    onClick={() => setPreviewImage(item.imageUrl)}
                    className="p-3 bg-primary text-primary-foreground hover:bg-primary/90 transition-transform duration-300 transform scale-90 group-hover:scale-100 shadow-md rounded-lg"
                    title="View Image"
                  >
                    <Eye size={18} />
                  </button>
                  <button 
                    onClick={() => handleDeletePhoto(item.id, item.cloudinaryPublicId)}
                    className="p-3 bg-red-650 text-destructive-foreground hover:bg-red-500/90 transition-transform duration-300 transform scale-90 group-hover:scale-100 shadow-md rounded-lg border border-red-500/30"
                    title="Delete Photo"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-4 bg-zinc-950/20">
                <p className="text-foreground text-sm font-semibold tracking-wide truncate">{item.title}</p>
                <p className="text-xs text-primary font-light mt-1 flex items-center justify-between">
                  <span>{item.category}</span>
                  <span className="text-[10px] text-muted-foreground">{item.createdAt}</span>
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border border-dashed border-border rounded-2xl flex flex-col items-center justify-center">
          <ImageIcon className="w-12 h-12 text-muted-foreground/60 mb-3" />
          <p className="text-sm text-muted-foreground font-light">No photos found in this category.</p>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-background/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-card border border-border p-6 w-full max-w-lg rounded-2xl shadow-2xl relative"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-light text-foreground tracking-wide flex items-center gap-2">
                <Plus className="text-primary w-5 h-5" />
                Upload Photos
              </h2>
              <button onClick={() => setShowUploadModal(false)} className="text-muted-foreground hover:text-foreground">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleUploadSubmit} className="space-y-5">
              {/* Photo title input */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Photo Title</label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="Enter a descriptive title"
                />
              </div>

              {/* Photo category dropdown */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Category</label>
                <select 
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                >
                  {categories.slice(1).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* File selector zone */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Select Photo</label>
                <div 
                  onClick={() => document.getElementById("gallery-file-picker")?.click()}
                  className="border-2 border-dashed border-border/80 hover:border-primary/65 p-6 text-center cursor-pointer rounded-xl transition-all duration-300 bg-secondary/15 flex flex-col items-center justify-center group"
                >
                  <input 
                    type="file" 
                    id="gallery-file-picker"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {uploadBase64 ? (
                    <div className="relative w-32 h-32 rounded-lg border border-border overflow-hidden">
                      <Image 
                        src={uploadBase64} 
                        alt="Upload preview" 
                        fill 
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <>
                      <Upload className="mb-2 text-muted-foreground group-hover:text-primary transition-colors w-10 h-10" />
                      <p className="text-foreground text-sm font-light">Click to browse your photos</p>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG, or SVG accepted</p>
                    </>
                  )}
                </div>
                {uploadFile && (
                  <p className="text-xs text-primary font-light text-center break-all">
                    Selected: {uploadFile.name}
                  </p>
                )}
              </div>

              {/* Modal actions */}
              <div className="flex gap-4 pt-4 border-t border-border/50">
                <button 
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false)
                    setUploadFile(null)
                    setUploadBase64(null)
                  }}
                  disabled={isUploading}
                  className="flex-1 h-12 border border-border text-foreground hover:border-primary transition-colors text-xs uppercase tracking-widest font-semibold rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 gold-glow transition-all duration-300 text-xs uppercase tracking-widest font-semibold rounded-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isUploading ? "Uploading..." : "Upload Photo"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {previewImage && (
        <div 
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-4 cursor-zoom-out backdrop-blur-md"
        >
          <button className="absolute top-6 right-6 text-foreground hover:text-primary p-2">
            <X size={32} />
          </button>
          <div className="relative max-w-4xl max-h-[85vh] aspect-auto w-full h-full flex items-center justify-center">
            <img 
              src={previewImage} 
              alt="Zoomed preview" 
              className="max-w-full max-h-full object-contain border border-border rounded-md shadow-2xl" 
            />
          </div>
        </div>
      )}
    </div>
  )
}
