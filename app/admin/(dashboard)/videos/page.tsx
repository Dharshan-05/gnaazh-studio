"use client"

import { useState, useEffect, FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Search, 
  Trash2, 
  Play,
  Plus,
  X,
  Video,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Globe,
  Youtube,
  Edit2
} from "lucide-react"
import { supabase } from "@/lib/supabase"

// Types matching database columns mapped to camelCase
export interface VideoItem {
  id: string
  title: string
  category: string
  videoUrl: string
  sourceType: string
  createdAt: string
}

// Mock fallback defaults
const DEFAULT_VIDEOS: VideoItem[] = [
  { id: "1", title: "Sharma Wedding Highlights", category: "Wedding", videoUrl: "https://www.youtube.com/embed/ysz5S6PUM-U", sourceType: "url", createdAt: "2026-05-20" },
  { id: "2", title: "Pre-Wedding - Beach Romance", category: "Pre-Wedding", videoUrl: "https://www.youtube.com/embed/ysz5S6PUM-U", sourceType: "url", createdAt: "2026-05-18" },
  { id: "3", title: "Kapoor Wedding Cinematic", category: "Wedding", videoUrl: "https://www.youtube.com/embed/ysz5S6PUM-U", sourceType: "url", createdAt: "2026-05-15" },
]

const categories = ["Wedding", "Pre-Wedding", "Engagement", "Commercial"]

export default function VideosManagementPage() {
  const [mounted, setMounted] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [showUploadModal, setShowUploadModal] = useState(false)

  // State list
  const [videos, setVideos] = useState<VideoItem[]>([])

  // Upload/Edit states
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null)
  const [uploadTitle, setUploadTitle] = useState("")
  const [uploadCategory, setUploadCategory] = useState("Wedding")
  const [videoUrl, setVideoUrl] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  // Toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(true)

  // Video Player Modal states
  const [activeVideoSrc, setActiveVideoSrc] = useState<string | null>(null)

  // Fetch videos on mount
  useEffect(() => {
    setMounted(true)
    const fetchVideos = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/videos`)
        if (!res.ok) {
          throw new Error(`Failed to fetch videos: ${res.statusText}`)
        }
        const data = await res.json()
        const rawVideos = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

        const mapped: VideoItem[] = rawVideos.map((row: any) => ({
          id: row.id,
          title: row.title,
          category: row.category,
          videoUrl: row.video_url,
          sourceType: row.source_type,
          createdAt: row.created_at ? row.created_at.split("T")[0] : "Recent"
        }))
        setVideos(mapped)
      } catch (err) {
        console.error("Failed to query videos from backend", err)
        setVideos(DEFAULT_VIDEOS)
      }
    }
    fetchVideos()
  }, [])

  // Toast notifier
  const showToast = (message: string, success: boolean) => {
    setToastMessage(message)
    setIsSuccess(success)
  }

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000)
      return () => clearTimeout(timer)
    }
  }, [toastMessage])

  // Form Submitter (Covers inserts and updates)
  const handleVideoSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!uploadTitle.trim()) {
      showToast("Please enter a video title.", false)
      return
    }
    if (!videoUrl.trim()) {
      showToast("Please enter a video URL.", false)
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

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

      if (editingVideo) {
        const res = await fetch(`${apiUrl}/admin/videos/${editingVideo.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            title: uploadTitle,
            category: uploadCategory,
            video_url: videoUrl.trim(),
            source_type: "url"
          })
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to update video: ${res.statusText}`)
        }

        const resData = await res.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setVideos(prev => prev.map(v => v.id === editingVideo.id ? {
          ...v,
          title: data.title,
          category: data.category,
          videoUrl: data.video_url,
          sourceType: data.source_type,
        } : v))
        showToast("Video updated successfully!", true)
      } else {
        const res = await fetch(`${apiUrl}/admin/videos`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            title: uploadTitle,
            category: uploadCategory,
            video_url: videoUrl.trim(),
            source_type: "url"
          })
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to save video: ${res.statusText}`)
        }

        const resData = await res.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        const newItem: VideoItem = {
          id: data.id,
          title: data.title,
          category: data.category,
          videoUrl: data.video_url,
          sourceType: data.source_type,
          createdAt: data.created_at ? data.created_at.split("T")[0] : new Date().toISOString().split("T")[0]
        }

        setVideos(prev => [newItem, ...prev])
        showToast("Video added successfully!", true)
      }

      // Reset Modal Form States
      setUploadTitle("")
      setVideoUrl("")
      setEditingVideo(null)
      setShowUploadModal(false)
    } catch (err: any) {
      console.error("Save video handler error:", err)
      showToast(err.message || "Failed to save video details.", false)
    } finally {
      setIsUploading(false)
    }
  }

  // Handle Video Deletion
  const handleDeleteVideo = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this video?")
    if (confirmed) {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/videos/${id}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to delete video: ${res.statusText}`)
        }

        setVideos(prev => prev.filter(v => v.id !== id))
        showToast("Video deleted successfully!", true)
      } catch (err: any) {
        console.error("Delete video handler error:", err)
        showToast(err.message || "Failed to delete video.", false)
      }
    }
  }

  // Search Filter
  const filteredVideos = videos.filter(video => 
    video.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Avoid hydration errors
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
          <h1 className="text-3xl font-light text-foreground">Video Management</h1>
          <p className="text-muted-foreground mt-1 font-light">Manage, embed, and showcase cinematic videos for Gnaazh Studio portfolio.</p>
        </div>
        <button 
          onClick={() => {
            setEditingVideo(null)
            setUploadTitle("")
            setUploadCategory("Wedding")
            setVideoUrl("")
            setShowUploadModal(true)
          }}
          className="flex items-center justify-center gap-2 px-6 h-12 bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-all duration-300 gold-glow"
        >
          <Plus size={16} />
          Add Video URL
        </button>
      </div>

      {/* Search */}
      <div className="bg-card border border-border p-4 rounded-xl backdrop-blur-md">
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search video title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none transition-all rounded-md"
          />
        </div>
      </div>

      {/* Videos Grid */}
      {filteredVideos.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => {
            const youtubeId = video.videoUrl.split("/embed/")[1]?.split("?")[0] || "ysz5S6PUM-U"
            return (
              <motion.div
                layout
                key={video.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="bg-card border border-border overflow-hidden rounded-xl shadow-md hover:border-primary/40 transition-colors group flex flex-col justify-between"
              >
                {/* Media Thumbnail */}
                <div className="aspect-video relative bg-zinc-950 overflow-hidden">
                  <div className="w-full h-full relative flex items-center justify-center">
                    <img 
                      src={`https://img.youtube.com/vi/${youtubeId}/0.jpg`} 
                      alt="Youtube thumbnail" 
                      className="w-full h-full object-cover opacity-60"
                    />
                    <Youtube className="w-12 h-12 text-red-500 absolute" />
                  </div>
                  
                  {/* Play Trigger */}
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button 
                      onClick={() => {
                        setActiveVideoSrc(video.videoUrl)
                      }}
                      className="p-4 bg-primary text-primary-foreground rounded-full hover:scale-105 transition-transform duration-300 shadow-lg gold-glow"
                    >
                      <Play size={24} />
                    </button>
                  </div>
                </div>

                {/* Details card */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-foreground font-semibold tracking-wide text-sm truncate mb-1">{video.title}</h3>
                    <div className="flex items-center justify-between text-xs font-light">
                      <span className="text-primary">{video.category}</span>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Globe size={12} />
                        Web URL
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-5 pt-4 border-t border-border/50">
                    <button 
                      onClick={() => {
                        setEditingVideo(video)
                        setUploadTitle(video.title)
                        setUploadCategory(video.category)
                        setVideoUrl(video.videoUrl)
                        setShowUploadModal(true)
                      }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-border text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300 text-xs font-medium uppercase tracking-wider rounded-md"
                    >
                      <Edit2 size={14} />
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteVideo(video.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-border text-muted-foreground hover:text-destructive hover:border-destructive transition-all duration-300 text-xs font-medium uppercase tracking-wider rounded-md"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="p-12 text-center border border-dashed border-border rounded-2xl flex flex-col items-center justify-center">
          <Video className="w-12 h-12 text-muted-foreground/60 mb-3" />
          <p className="text-sm text-muted-foreground font-light">No cinematic videos found in Gnaazh Studio database.</p>
        </div>
      )}

      {/* Add / Edit Video Modal */}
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
                {editingVideo ? "Edit Cinematic Video" : "Add Cinematic Video"}
              </h2>
              <button onClick={() => setShowUploadModal(false)} className="text-muted-foreground hover:text-foreground">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleVideoSubmit} className="space-y-5">
              {/* Title input */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Video Title</label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="e.g. Sharma Wedding highlights"
                />
              </div>

              {/* Category selector */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">Category</label>
                <select 
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* YouTube Link */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground font-light">YouTube Video URL</label>
                <input
                  type="url"
                  required
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="https://www.youtube.com/watch?v=VIDEO_ID or short URL"
                />
                <p className="text-[11px] text-muted-foreground font-light leading-relaxed">
                  Supports standard watch links, shorts, embeds, and youtu.be short URLs. Links are converted automatically.
                </p>
              </div>

              {/* Modal actions */}
              <div className="flex gap-4 pt-4 border-t border-border/50">
                <button 
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false)
                    setEditingVideo(null)
                    setUploadTitle("")
                    setVideoUrl("")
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
                  {isUploading ? "Saving..." : (editingVideo ? "Save Changes" : "Add Video")}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideoSrc && (
        <div className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <button 
            onClick={() => {
              setActiveVideoSrc(null)
            }}
            className="absolute top-6 right-6 text-foreground hover:text-primary p-2 z-50"
          >
            <X size={32} />
          </button>
          
          <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-border bg-black shadow-2xl">
            <iframe 
              src={`${activeVideoSrc}?autoplay=1`}
              className="w-full h-full" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  )
}
