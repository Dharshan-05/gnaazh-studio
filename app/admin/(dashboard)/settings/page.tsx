"use client"

import { useState, useEffect, ChangeEvent, FormEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { 
  Save, 
  RotateCcw, 
  Upload, 
  Trash2, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  Map, 
  Clock, 
  Instagram, 
  Facebook, 
  Youtube, 
  Sparkles, 
  AlertCircle,
  CheckCircle2,
  Loader2
} from "lucide-react"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

// Define default fallback mock data
const DEFAULT_SETTINGS = {
  studioName: "Gnaazh Studio",
  ownerName: "Dharshan Gnaazh",
  phone: "+91 98765 43210",
  whatsapp: "+91 98765 43210",
  email: "hello@gnaazhstudio.com",
  address: "123 Studio Street, Creative District, Mumbai, Maharashtra 400001",
  googleMaps: "https://maps.google.com/?q=Gnaazh+Studio+Mumbai",
  businessHours: "Mon - Sat: 9:00 AM - 8:00 PM, Sunday: By Appointment",
  bio: "Premium photography & videography capturing life's most precious and cinematic moments.",
  instagram: "https://instagram.com/gnaazhstudio",
  facebook: "https://facebook.com/gnaazhstudio",
  youtube: "https://youtube.com/@gnaazhstudio",
  logoPreview: "/gnaazh-logo.png",
  profilePhotoPreview: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop",
}

export default function SettingsPage() {
  const [mounted, setMounted] = useState<boolean>(false)

  // Database Row Reference
  const [settingsId, setSettingsId] = useState<string>("")

  // Form Input States
  const [studioName, setStudioName] = useState<string>(DEFAULT_SETTINGS.studioName)
  const [ownerName, setOwnerName] = useState<string>(DEFAULT_SETTINGS.ownerName)
  const [phone, setPhone] = useState<string>(DEFAULT_SETTINGS.phone)
  const [whatsapp, setWhatsapp] = useState<string>(DEFAULT_SETTINGS.whatsapp)
  const [email, setEmail] = useState<string>(DEFAULT_SETTINGS.email)
  const [address, setAddress] = useState<string>(DEFAULT_SETTINGS.address)
  const [googleMaps, setGoogleMaps] = useState<string>(DEFAULT_SETTINGS.googleMaps)
  const [businessHours, setBusinessHours] = useState<string>(DEFAULT_SETTINGS.businessHours)
  const [bio, setBio] = useState<string>(DEFAULT_SETTINGS.bio)

  // Social Media Links States
  const [instagram, setInstagram] = useState<string>(DEFAULT_SETTINGS.instagram)
  const [facebook, setFacebook] = useState<string>(DEFAULT_SETTINGS.facebook)
  const [youtube, setYoutube] = useState<string>(DEFAULT_SETTINGS.youtube)

  // Image Upload and Cloudinary States
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>(DEFAULT_SETTINGS.logoPreview)
  const [logoPublicId, setLogoPublicId] = useState<string | null>(null)

  const [profilePhotoPreviewUrl, setProfilePhotoPreviewUrl] = useState<string>(DEFAULT_SETTINGS.profilePhotoPreview)
  const [profilePhotoPublicId, setProfilePhotoPublicId] = useState<string | null>(null)

  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null)
  const [heroImagePublicId, setHeroImagePublicId] = useState<string | null>(null)
  const [heroImageSize, setHeroImageSize] = useState<number>(72)

  // UI Saving, Validation and Messaging States
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState<boolean>(true)

  // Load persistent configurations from NestJS backend on mount
  useEffect(() => {
    setMounted(true)
    const fetchSettings = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/settings`)
        if (!res.ok) {
          throw new Error(`Failed to fetch settings: ${res.statusText}`)
        }
        const dataRaw = await res.json()
        const data = dataRaw && dataRaw.success && dataRaw.data ? dataRaw.data : dataRaw;

        if (data) {
          setSettingsId(data.id)
          setStudioName(data.studio_name)
          setOwnerName(data.owner_name)
          setPhone(data.phone)
          setWhatsapp(data.whatsapp)
          setEmail(data.email)
          setAddress(data.address)
          setGoogleMaps(data.google_maps_link || "")
          setBusinessHours(data.business_hours || "")
          setBio(data.about || "")
          setInstagram(data.instagram_url || "")
          setFacebook(data.facebook_url || "")
          setYoutube(data.youtube_url || "")
          setLogoPreviewUrl(data.logo_url || DEFAULT_SETTINGS.logoPreview)
          setLogoPublicId(data.logo_public_id || null)
          setProfilePhotoPreviewUrl(data.profile_photo_url || DEFAULT_SETTINGS.profilePhotoPreview)
          setProfilePhotoPublicId(data.profile_photo_public_id || null)
          setHeroImageUrl(data.hero_image_url || null)
          setHeroImagePublicId(data.hero_image_public_id || null)
          setHeroImageSize(data.hero_image_size || 72)
        }
      } catch (err) {
        console.error("Failed to fetch studio settings from NestJS backend", err)
      }
    }

    fetchSettings()
  }, [])

  // --- Dynamic Logo Upload to NestJS Backend ---
  const handleLogoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please upload only image files.", false)
        return
      }

      setIsSaving(true)
      showToast("Uploading brand logo...", true)

      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const formData = new FormData()
        formData.append("file", file)

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const uploadRes = await fetch(`${apiUrl}/admin/settings/logo`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          },
          body: formData,
        })

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json()
          throw new Error(errorData.message || "Failed to upload logo to NestJS backend")
        }

        const resData = await uploadRes.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setLogoPreviewUrl(data.logo_url)
        setLogoPublicId(data.logo_public_id)

        showToast("Branding logo updated successfully!", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to complete logo upload.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  // --- Dynamic Profile Photo Upload to NestJS Backend ---
  const handleProfilePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please upload only image files.", false)
        return
      }

      setIsSaving(true)
      showToast("Uploading profile avatar...", true)

      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const formData = new FormData()
        formData.append("file", file)

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const uploadRes = await fetch(`${apiUrl}/admin/settings/profile-photo`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          },
          body: formData,
        })

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json()
          throw new Error(errorData.message || "Failed to upload avatar to NestJS backend")
        }

        const resData = await uploadRes.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setProfilePhotoPreviewUrl(data.profile_photo_url)
        setProfilePhotoPublicId(data.profile_photo_public_id)

        showToast("Profile photo updated successfully!", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to complete profile upload.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  // --- Reset Branding Handlers via NestJS PUT Settings Endpoint ---
  const removeLogo = async () => {
    if (window.confirm("Are you sure you want to reset the logo to default?")) {
      setIsSaving(true)
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            logo_url: DEFAULT_SETTINGS.logoPreview,
            logo_public_id: null
          })
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to reset logo: ${res.statusText}`)
        }

        const resData = await res.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setLogoPreviewUrl(data.logo_url || DEFAULT_SETTINGS.logoPreview)
        setLogoPublicId(data.logo_public_id || null)

        showToast("Logo reset to default preview", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to reset logo.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  const removeProfilePhoto = async () => {
    if (window.confirm("Are you sure you want to reset the profile photo to default?")) {
      setIsSaving(true)
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            profile_photo_url: DEFAULT_SETTINGS.profilePhotoPreview,
            profile_photo_public_id: null
          })
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to reset profile photo: ${res.statusText}`)
        }

        const resData = await res.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setProfilePhotoPreviewUrl(data.profile_photo_url || DEFAULT_SETTINGS.profilePhotoPreview)
        setProfilePhotoPublicId(data.profile_photo_public_id || null)

        showToast("Profile photo reset to default preview", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to reset profile photo.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  // --- Dynamic Hero Image Upload to NestJS Backend ---
  const handleHeroImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        showToast("Please upload only image files.", false)
        return
      }

      setIsSaving(true)
      showToast("Uploading hero center image...", true)

      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const formData = new FormData()
        formData.append("file", file)

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const uploadRes = await fetch(`${apiUrl}/admin/settings/hero-image`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          },
          body: formData,
        })

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json()
          throw new Error(errorData.message || "Failed to upload hero image to NestJS backend")
        }

        const resData = await uploadRes.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setHeroImageUrl(data.hero_image_url)
        setHeroImagePublicId(data.hero_image_public_id)

        showToast("Hero center image updated successfully!", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to complete hero image upload.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  // --- Delete/Reset Hero Image Handler ---
  const removeHeroImage = async () => {
    if (window.confirm("Are you sure you want to reset/delete the hero center image?")) {
      setIsSaving(true)
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/settings/hero-image`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to reset hero image: ${res.statusText}`)
        }

        const resData = await res.json()
        const data = resData && resData.success && resData.data ? resData.data : resData;

        setHeroImageUrl(data.hero_image_url || null)
        setHeroImagePublicId(data.hero_image_public_id || null)

        showToast("Hero center image reset to fallback", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error(err)
        showToast(err.message || "Failed to reset hero image.", false)
      } finally {
        setIsSaving(false)
      }
    }
  }

  // --- Validation ---
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!studioName.trim()) {
      newErrors.studioName = "Studio Name is required."
    }
    if (!ownerName.trim()) {
      newErrors.ownerName = "Owner Name is required."
    }
    if (!phone.trim()) {
      newErrors.phone = "Phone Number is required."
    }
    if (!whatsapp.trim()) {
      newErrors.whatsapp = "WhatsApp Number is required."
    }
    if (!email.trim()) {
      newErrors.email = "Email Address is required."
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        newErrors.email = "Please enter a valid email address."
      }
    }
    if (!address.trim()) {
      newErrors.address = "Studio Address is required."
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // --- Save Changes to NestJS Backend ---
  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    
    if (validateForm()) {
      setIsSaving(true)
      
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const token = session?.access_token

        if (!token) {
          showToast("Please login again", false)
          setIsSaving(false)
          return
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/admin/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            studio_name: studioName,
            owner_name: ownerName,
            phone: phone,
            whatsapp: whatsapp,
            email: email,
            address: address,
            google_maps_link: googleMaps,
            business_hours: businessHours,
            about: bio,
            instagram_url: instagram,
            facebook_url: facebook,
            youtube_url: youtube,
            hero_image_size: heroImageSize
          })
        })

        if (!res.ok) {
          const errData = await res.json()
          throw new Error(errData.message || `Failed to save settings: ${res.statusText}`)
        }

        showToast("Settings saved successfully", true)
        window.dispatchEvent(new Event("gnaazh-settings-updated"))
      } catch (err: any) {
        console.error("Save settings error:", err)
        showToast(err.message || "Failed to save settings.", false)
      } finally {
        setIsSaving(false)
      }
    } else {
      showToast("Please fix the validation errors before saving.", false)
    }
  }

  // --- Reset/Reload configurations from NestJS Backend ---
  const handleReset = async () => {
    setIsSaving(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
      const res = await fetch(`${apiUrl}/settings`)
      if (!res.ok) {
        throw new Error(`Failed to reload settings: ${res.statusText}`)
      }
      const dataRaw = await res.json()
      const data = dataRaw && dataRaw.success && dataRaw.data ? dataRaw.data : dataRaw;

      if (data) {
        setStudioName(data.studio_name)
        setOwnerName(data.owner_name)
        setPhone(data.phone)
        setWhatsapp(data.whatsapp)
        setEmail(data.email)
        setAddress(data.address)
        setGoogleMaps(data.google_maps_link || "")
        setBusinessHours(data.business_hours || "")
        setBio(data.about || "")
        setInstagram(data.instagram_url || "")
        setFacebook(data.facebook_url || "")
        setYoutube(data.youtube_url || "")
        setLogoPreviewUrl(data.logo_url || DEFAULT_SETTINGS.logoPreview)
        setLogoPublicId(data.logo_public_id || null)
        setProfilePhotoPreviewUrl(data.profile_photo_url || DEFAULT_SETTINGS.profilePhotoPreview)
        setProfilePhotoPublicId(data.profile_photo_public_id || null)
        setHeroImageUrl(data.hero_image_url || null)
        setHeroImagePublicId(data.hero_image_public_id || null)
        setHeroImageSize(data.hero_image_size || 72)
        
        setErrors({})
        showToast("Settings reloaded from database", true)
      }
    } catch (err: any) {
      console.error("Reload settings error:", err)
      showToast("Failed to reload settings from database", false)
    } finally {
      setIsSaving(false)
    }
  }

  // --- Premium Toast Notification system ---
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

  // Motion variants for cards load animations
  const cardAnimation = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } }
  }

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-light tracking-wide text-foreground">Studio Settings</h1>
          <p className="text-muted-foreground mt-1 font-light">Manage your studio brand identity, contact profile, and social links.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleReset}
            disabled={isSaving}
            className="border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-all duration-300 flex items-center gap-2 h-11 px-6 uppercase tracking-wider text-xs disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Changes
          </Button>
          <Button 
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gold-glow transition-all duration-300 flex items-center gap-2 h-11 px-6 uppercase tracking-wider text-xs disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Profile & Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section 1: Profile Information */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
          >
            <Card className="bg-card/70 border-border backdrop-blur-md">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2.5">
                  <Building className="w-5 h-5 text-primary" />
                  Studio Profile
                </CardTitle>
                <CardDescription className="font-light text-muted-foreground">General information representing your public brand.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Studio Name Input */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light">Studio Name <span className="text-primary">*</span></label>
                    <Input 
                      type="text" 
                      value={studioName}
                      onChange={(e) => setStudioName(e.target.value)}
                      className={`h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary ${errors.studioName ? "border-red-500/50" : ""}`}
                      placeholder="e.g. Gnaazh Studio"
                    />
                    {errors.studioName && (
                      <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {errors.studioName}
                      </p>
                    )}
                  </div>

                  {/* Owner Name Input */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light">Owner Name <span className="text-primary">*</span></label>
                    <Input 
                      type="text" 
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      className={`h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary ${errors.ownerName ? "border-red-500/50" : ""}`}
                      placeholder="e.g. Dharshan Gnaazh"
                    />
                    {errors.ownerName && (
                      <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {errors.ownerName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Studio Bio / Description */}
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground font-light">Short Bio / About Studio</label>
                  <Textarea 
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    className="bg-secondary/30 border-border focus:border-primary resize-none font-light leading-relaxed focus:ring-1 focus:ring-primary"
                    placeholder="Describe your studio and values..."
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 2: Contact Details */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-card/70 border-border backdrop-blur-md">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2.5">
                  <Phone className="w-5 h-5 text-primary" />
                  Contact Information
                </CardTitle>
                <CardDescription className="font-light text-muted-foreground">Details client use to book and inquire about sessions.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Phone Input */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light">Phone Number <span className="text-primary">*</span></label>
                    <Input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary ${errors.phone ? "border-red-500/50" : ""}`}
                      placeholder="+91 98765 43210"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* WhatsApp Input */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light">WhatsApp Number <span className="text-primary">*</span></label>
                    <Input 
                      type="tel" 
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className={`h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary ${errors.whatsapp ? "border-red-500/50" : ""}`}
                      placeholder="+91 98765 43210"
                    />
                    {errors.whatsapp && (
                      <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  {/* Email Input */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light">Email Address <span className="text-primary">*</span></label>
                    <Input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary ${errors.email ? "border-red-500/50" : ""}`}
                      placeholder="hello@studio.com"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Business Hours */}
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground font-light flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      Business Hours
                    </label>
                    <Input 
                      type="text" 
                      value={businessHours}
                      onChange={(e) => setBusinessHours(e.target.value)}
                      className="h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="e.g. Mon - Sat: 9:00 AM - 8:00 PM"
                    />
                  </div>
                </div>

                {/* Google Maps Link */}
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground font-light flex items-center gap-1.5">
                    <Map className="w-4 h-4 text-muted-foreground" />
                    Google Maps Address Link
                  </label>
                  <Input 
                    type="url" 
                    value={googleMaps}
                    onChange={(e) => setGoogleMaps(e.target.value)}
                    className="h-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary"
                    placeholder="https://maps.google.com/?q=..."
                  />
                </div>

                {/* Physical Address */}
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground font-light flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    Studio Address <span className="text-primary">*</span>
                  </label>
                  <Textarea 
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className={`bg-secondary/30 border-border focus:border-primary resize-none font-light leading-relaxed focus:ring-1 focus:ring-primary ${errors.address ? "border-red-500/50" : ""}`}
                    placeholder="Enter physical studio location..."
                  />
                  {errors.address && (
                    <p className="text-xs text-red-400 flex items-center gap-1 mt-1 font-light">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {errors.address}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Section 3: Social Links */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-card/70 border-border backdrop-blur-md">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Social Links
                </CardTitle>
                <CardDescription className="font-light text-muted-foreground">Configure social profile links connected to your footer.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-4">
                  {/* Instagram Input */}
                  <div className="relative">
                    <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input 
                      type="url" 
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      className="h-12 pl-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="https://instagram.com/username"
                    />
                  </div>

                  {/* Facebook Input */}
                  <div className="relative">
                    <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input 
                      type="url" 
                      value={facebook}
                      onChange={(e) => setFacebook(e.target.value)}
                      className="h-12 pl-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="https://facebook.com/pagename"
                    />
                  </div>

                  {/* Youtube Input */}
                  <div className="relative">
                    <Youtube className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input 
                      type="url" 
                      value={youtube}
                      onChange={(e) => setYoutube(e.target.value)}
                      className="h-12 pl-12 bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary"
                      placeholder="https://youtube.com/@channelname"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Column: Logo & Profile Image Settings */}
        <div className="space-y-8">
          
          {/* Logo Settings Card */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
            transition={{ delay: 0.15 }}
          >
            <Card className="bg-card/70 border-border backdrop-blur-md overflow-hidden">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground">Logo Settings</CardTitle>
                <CardDescription className="font-light text-muted-foreground">Manage your transparent branding studio logo.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6 flex flex-col items-center">
                
                {/* Logo Preview Container */}
                <div className="relative w-40 h-40 bg-zinc-950/80 border border-border/50 rounded-xl flex items-center justify-center p-4 group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <Image 
                    src={logoPreviewUrl || DEFAULT_SETTINGS.logoPreview} 
                    alt="Logo Preview" 
                    width={110} 
                    height={110} 
                    className="object-contain invert transition-transform duration-300 group-hover:scale-105"
                    priority
                    unoptimized
                  />
                </div>

                {/* Upload Actions */}
                <div className="w-full flex items-center gap-3">
                  <input 
                    type="file" 
                    id="logo-upload"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  <Button 
                    type="button"
                    disabled={isSaving}
                    onClick={() => document.getElementById("logo-upload")?.click()}
                    className="flex-1 bg-secondary hover:bg-secondary/80 border border-border text-foreground transition-all duration-300 flex items-center justify-center gap-2 h-11 uppercase tracking-wider text-xs"
                  >
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    Change Logo
                  </Button>
                  
                  {/* Reset/Remove individual logo */}
                  {(logoPreviewUrl !== DEFAULT_SETTINGS.logoPreview) && (
                    <Button 
                      type="button" 
                      variant="ghost"
                      disabled={isSaving}
                      onClick={removeLogo}
                      className="w-11 h-11 shrink-0 p-0 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors border border-border/40"
                      title="Reset to default logo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground/80 font-light text-center">Supports PNG, SVG, or JPG format.</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Profile Photo Settings Card */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-card/70 border-border backdrop-blur-md overflow-hidden">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground">Profile Photo</CardTitle>
                <CardDescription className="font-light text-muted-foreground">Upload owner profile photo displayed in sidebar or stats.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6 flex flex-col items-center">
                
                {/* Photo Preview */}
                <div className="relative w-36 h-36 rounded-full overflow-hidden border border-border bg-zinc-950 flex items-center justify-center group shadow-xl">
                  <Image 
                    src={profilePhotoPreviewUrl || DEFAULT_SETTINGS.profilePhotoPreview} 
                    alt="Owner Avatar" 
                    fill 
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    unoptimized
                  />
                </div>

                {/* Upload Actions */}
                <div className="w-full flex items-center gap-3">
                  <input 
                    type="file" 
                    id="profile-upload"
                    accept="image/*"
                    onChange={handleProfilePhotoChange}
                    className="hidden"
                  />
                  <Button 
                    type="button"
                    disabled={isSaving}
                    onClick={() => document.getElementById("profile-upload")?.click()}
                    className="flex-1 bg-secondary hover:bg-secondary/80 border border-border text-foreground transition-all duration-300 flex items-center justify-center gap-2 h-11 uppercase tracking-wider text-xs"
                  >
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    Upload Photo
                  </Button>
                  
                  {/* Reset/Remove individual photo */}
                  {(profilePhotoPreviewUrl !== DEFAULT_SETTINGS.profilePhotoPreview) && (
                    <Button 
                      type="button" 
                      variant="ghost"
                      disabled={isSaving}
                      onClick={removeProfilePhoto}
                      className="w-11 h-11 shrink-0 p-0 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors border border-border/40"
                      title="Reset to default photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground/80 font-light text-center">JPG or PNG. Maximum file size 2MB.</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Hero Center Image Settings Card */}
          <motion.div 
            variants={cardAnimation} 
            initial="hidden" 
            animate="visible"
            transition={{ delay: 0.35 }}
          >
            <Card className="bg-card/70 border-border backdrop-blur-md overflow-hidden">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-lg font-medium text-foreground">Hero Center Image</CardTitle>
                <CardDescription className="font-light text-muted-foreground">This image appears in the center of the Home page hero section.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6 flex flex-col items-center">
                
                {/* Hero Image Preview Container */}
                <div className="relative w-40 h-40 bg-zinc-950/80 border border-border/50 rounded-xl flex items-center justify-center p-4 group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent pointer-events-none" />
                  <Image 
                    src={heroImageUrl || logoPreviewUrl || "/gnaazh-logo.png"} 
                    alt="Hero Image Preview" 
                    width={110} 
                    height={110} 
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                    priority
                    unoptimized
                  />
                </div>

                {/* Upload Actions */}
                <div className="w-full flex items-center gap-3">
                  <input 
                    type="file" 
                    id="hero-image-upload"
                    accept="image/*"
                    onChange={handleHeroImageChange}
                    className="hidden"
                  />
                  <Button 
                    type="button"
                    disabled={isSaving}
                    onClick={() => document.getElementById("hero-image-upload")?.click()}
                    className="flex-1 bg-secondary hover:bg-secondary/80 border border-border text-foreground transition-all duration-300 flex items-center justify-center gap-2 h-11 uppercase tracking-wider text-xs"
                  >
                    <Upload className="w-4 h-4 text-muted-foreground" />
                    Upload Image
                  </Button>
                  
                  {/* Reset/Remove hero center image */}
                  {heroImageUrl && (
                    <Button 
                      type="button" 
                      variant="ghost"
                      disabled={isSaving}
                      onClick={removeHeroImage}
                      className="w-11 h-11 shrink-0 p-0 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors border border-border/40"
                      title="Reset to default logo fallback"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {/* Hero Image Size Slider */}
                <div className="w-full border-t border-border/50 pt-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm text-muted-foreground font-light">Hero Image Size</label>
                    <span className="text-sm font-medium text-primary font-mono">{heroImageSize}px</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min={40} 
                      max={160} 
                      value={heroImageSize} 
                      onChange={(e) => setHeroImageSize(parseInt(e.target.value))}
                      className="flex-1 accent-primary bg-secondary/30 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                    <Input 
                      type="number"
                      min={40}
                      max={160}
                      value={heroImageSize}
                      onChange={(e) => {
                        const val = parseInt(e.target.value)
                        if (!isNaN(val)) {
                          setHeroImageSize(Math.max(40, Math.min(160, val)))
                        }
                      }}
                      className="w-20 h-9 text-center font-mono bg-secondary/30 border-border focus:border-primary focus:ring-1 focus:ring-primary text-xs"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground/80 font-light text-center">Supports PNG, SVG, or JPG format. Falls back to logo if empty.</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Bottom Sticky Action Footer */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full flex justify-end items-center gap-4 bg-card/90 backdrop-blur-xl border border-border p-6 rounded-2xl shadow-2xl"
      >
        <Button 
          type="button" 
          variant="outline" 
          onClick={handleReset}
          disabled={isSaving}
          className="border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-all duration-300 flex items-center gap-2 h-12 px-8 uppercase tracking-wider text-xs disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Changes
        </Button>
        <Button 
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gold-glow transition-all duration-300 flex items-center gap-2 h-12 px-8 uppercase tracking-wider text-xs disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </motion.div>
    </div>
  )
}
