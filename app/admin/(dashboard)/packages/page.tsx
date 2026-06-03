"use client"

import { useState, useEffect, FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Edit, Trash2, X, Check, Loader2, CheckCircle2, AlertCircle, Sparkles } from "lucide-react"
import { supabase } from "@/lib/supabase"

// Types
export interface PackageItem {
  id: string
  name: string
  price: string
  description: string
  features: string[]
  featured: boolean
}

// Mock initial configurations
const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: "1",
    name: "Basic Photography",
    price: "5,000",
    description: "Perfect for basic portrait sessions and small event photography coverages.",
    features: ["4 Hours Coverage", "1 Photographer", "50+ Edited Photos", "Online Gallery Access"],
    featured: false
  },
  {
    id: "2",
    name: "Wedding Photography",
    price: "25,000",
    description: "Complete full day wedding photography package with high-end candid captures.",
    features: ["Full Day Coverage", "2 Photographers", "200+ Candid Photos", "Professionally Edited Album", "Same-Day Highlights"],
    featured: true
  },
  {
    id: "3",
    name: "Wedding + Cinematic Video",
    price: "50,000",
    description: "Our flagship ultra-premium cinematic wedding photography and videography bundle.",
    features: ["Complete Wedding Coverage", "Premium Candid Photography", "Cinematic Wedding Film", "4K Video Quality", "Highlight Reel"],
    featured: false
  }
]

export default function PackagesManagementPage() {
  const [mounted, setMounted] = useState<boolean>(false)
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [showModal, setShowModal] = useState<boolean>(false)
  const [editingPackage, setEditingPackage] = useState<PackageItem | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // Form Inputs
  const [packageName, setPackageName] = useState("")
  const [packagePrice, setPackagePrice] = useState("")
  const [packageDescription, setPackageDescription] = useState("")
  const [packageFeaturesText, setPackageFeaturesText] = useState("")
  const [packageFeatured, setPackageFeatured] = useState(false)
  
  const [isSaving, setIsSaving] = useState(false)

  // Toasts
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(true)

  // Fetch packages from NestJS backend
  const fetchPackages = async () => {
    setIsLoading(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/packages`)
      if (!res.ok) {
        throw new Error(`Failed to load packages from backend: ${res.statusText}`)
      }
      const data = await res.json()
      const rawPackages = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);

      setPackages(rawPackages.map((row: any) => ({
        id: row.id,
        name: row.name,
        price: row.price,
        description: row.description || "",
        features: row.features || [],
        featured: row.featured || false
      })))
    } catch (e: any) {
      console.error("Failed to load packages", e)
      showToast(e.message || "Failed to load packages", false)
    } finally {
      setIsLoading(false)
    }
  }

  // Load safely on client mount
  useEffect(() => {
    setMounted(true)
    fetchPackages()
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

  // Open modal in edit mode
  const handleEditOpen = (pkg: PackageItem) => {
    setEditingPackage(pkg)
    setPackageName(pkg.name)
    setPackagePrice(pkg.price)
    setPackageDescription(pkg.description)
    setPackageFeaturesText(pkg.features.join("\n"))
    setPackageFeatured(pkg.featured)
    setShowModal(true)
  }

  // Open modal in add mode
  const handleAddOpen = () => {
    setEditingPackage(null)
    setPackageName("")
    setPackagePrice("")
    setPackageDescription("")
    setPackageFeaturesText("")
    setPackageFeatured(false)
    setShowModal(true)
  }

  // Submit Handler (Supports both Create and Update)
  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!packageName.trim() || !packagePrice.trim()) {
      showToast("Please enter package name and price.", false)
      return
    }

    setIsSaving(true)

    try {
      const featuresList = packageFeaturesText
        .split("\n")
        .map(f => f.trim())
        .filter(f => f !== "")

      // Get active session JWT token from Supabase auth client
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      if (!token) {
        showToast("Please login again", false)
        setIsSaving(false)
        return
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      let res;

      const payload = {
        name: packageName.trim(),
        price: packagePrice.trim(),
        description: packageDescription.trim(),
        features: featuresList,
        featured: packageFeatured
      }

      if (editingPackage) {
        // Edit Mode via NestJS backend PUT
        res = await fetch(`${apiUrl}/admin/packages/${editingPackage.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        })
      } else {
        // Add Mode via NestJS backend POST
        res = await fetch(`${apiUrl}/admin/packages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        })
      }

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.message || `Failed to save package: ${res.statusText}`)
      }

      showToast(editingPackage ? "Package updated successfully" : "Package added successfully", true)
      setShowModal(false)
      fetchPackages()
    } catch (e: any) {
      console.error("Failed to save package", e)
      showToast(e.message || "Failed to save package", false)
    } finally {
      setIsSaving(false)
    }
  }

  // Handle Delete Package
  const handleDeletePackage = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this package?")
    if (confirmed) {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/packages/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.message || `Failed to delete package: ${res.statusText}`)
        }

        showToast("Package deleted successfully", true)
        fetchPackages()
      } catch (e: any) {
        console.error("Failed to delete package", e)
        showToast(e.message || "Failed to delete package", false)
      }
    }
  }

  // Avoid hydration mismatch or show loading
  if (!mounted || isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-16 relative">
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
          <h1 className="text-3xl font-light text-foreground">Package Management</h1>
          <p className="text-muted-foreground font-light mt-1">Configure pricing plans and premium photography bundles.</p>
        </div>
        <button 
          onClick={handleAddOpen}
          className="flex items-center justify-center gap-2 px-6 h-12 bg-primary text-primary-foreground text-xs uppercase tracking-widest font-semibold hover:bg-primary/90 transition-all duration-300 gold-glow"
        >
          <Plus size={18} />
          Add Package
        </button>
      </div>

      {/* Packages Grid */}
      {packages.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <motion.div
              layout
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={`relative bg-card border ${pkg.featured ? "border-primary" : "border-border"} p-6 rounded-xl flex flex-col justify-between hover:border-primary/45 transition-colors group shadow-md`}
            >
              {pkg.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider rounded-md gold-glow flex items-center gap-1">
                  <Sparkles className="w-3 h-3 fill-primary-foreground/30 animate-pulse" />
                  Popular Package
                </div>
              )}

              <div className="mb-6 pt-2">
                <span className="text-[10px] text-primary uppercase tracking-widest font-semibold">Premium Offering</span>
                <h3 className="text-xl font-semibold tracking-wide text-foreground mt-1 truncate">{pkg.name}</h3>
                <p className="text-xs text-muted-foreground font-light mt-2 line-clamp-2 h-8 leading-relaxed">
                  {pkg.description || "Beautiful photography coverage matching standard Gnaazh styles."}
                </p>
                <p className="text-3xl font-light text-foreground mt-4">₹{pkg.price}</p>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 mb-6 flex-1">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground font-light leading-relaxed">
                    <Check className="text-primary shrink-0 mt-0.5" size={14} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-border/50">
                <button 
                  onClick={() => handleEditOpen(pkg)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-border text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300 text-xs font-semibold uppercase tracking-wider rounded-md"
                >
                  <Edit size={14} />
                  Edit
                </button>
                <button 
                  onClick={() => handleDeletePackage(pkg.id)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-border text-muted-foreground hover:text-destructive hover:border-destructive transition-all duration-300 text-xs font-semibold uppercase tracking-wider rounded-md"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border border-dashed border-border rounded-2xl flex flex-col items-center justify-center">
          <Sparkles className="w-12 h-12 text-muted-foreground/60 mb-3" />
          <p className="text-sm text-muted-foreground font-light">No packages exist. Click "Add Package" to construct one.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-background/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-card border border-border p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl relative"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-light text-foreground tracking-wide flex items-center gap-2">
                {editingPackage ? <Edit className="text-primary w-5 h-5" /> : <Plus className="text-primary w-5 h-5" />}
                {editingPackage ? "Edit Package details" : "Create Pricing Package"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Package name input */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Package Name</label>
                <input
                  type="text"
                  required
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="e.g. Wedding Photography"
                />
              </div>

              {/* Price input */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Price (₹)</label>
                <input
                  type="text"
                  required
                  value={packagePrice}
                  onChange={(e) => setPackagePrice(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="e.g. 25,000"
                />
              </div>

              {/* Description input */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Brief Description</label>
                <input
                  type="text"
                  value={packageDescription}
                  onChange={(e) => setPackageDescription(e.target.value)}
                  className="w-full px-4 h-11 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none rounded-md"
                  placeholder="Summarize package offering..."
                />
              </div>

              {/* Features list text area */}
              <div className="space-y-1">
                <label className="text-sm text-muted-foreground font-light">Features (one per line)</label>
                <textarea
                  rows={5}
                  required
                  value={packageFeaturesText}
                  onChange={(e) => setPackageFeaturesText(e.target.value)}
                  className="w-full px-4 py-3 bg-secondary/35 border border-border text-foreground text-sm focus:border-primary focus:outline-none resize-none rounded-md"
                  placeholder="Full Day Coverage&#10;2 Photographers&#10;500+ Edited Photos"
                />
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-3 py-2">
                <input 
                  type="checkbox" 
                  id="popular" 
                  checked={packageFeatured} 
                  onChange={(e) => setPackageFeatured(e.target.checked)}
                  className="w-4 h-4 accent-primary" 
                />
                <label htmlFor="popular" className="text-sm text-muted-foreground font-light cursor-pointer">
                  Mark as Popular Package (Exclusive: toggles all other packages)
                </label>
              </div>

              {/* Modal actions */}
              <div className="flex gap-4 pt-4 border-t border-border/50">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isSaving}
                  className="flex-1 h-12 border border-border text-foreground hover:border-primary transition-colors text-xs uppercase tracking-widest font-semibold rounded-md disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 gold-glow transition-all duration-300 text-xs uppercase tracking-widest font-semibold rounded-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isSaving ? "Saving..." : (editingPackage ? "Update Package" : "Create Package")}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
