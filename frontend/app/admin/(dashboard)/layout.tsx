"use client"

import { useState, ReactNode, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Video, 
  Package, 
  Star, 
  MessageSquare, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell,
  Check,
  Calendar,
  BellOff
} from "lucide-react"

// Types
export interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: "booking" | "inquiry" | "review" | "upload" | "package" | "system"
  href: string
}

const sidebarLinks = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/gallery", icon: ImageIcon, label: "Gallery" },
  { href: "/admin/videos", icon: Video, label: "Videos" },
  { href: "/admin/packages", icon: Package, label: "Packages" },
  { href: "/admin/reviews", icon: Star, label: "Reviews" },
  { href: "/admin/inquiries", icon: MessageSquare, label: "Inquiries" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
]

// Mock notifications default list with mapped paths
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    title: "New Inquiry",
    message: "Arjun Kumar requested a custom pre-wedding shoot quote.",
    time: "2 hours ago",
    read: false,
    type: "inquiry",
    href: "/admin/inquiries",
  },
  {
    id: "2",
    title: "New Booking Request",
    message: "Rahul & Priya requested Wedding Photography on Dec 15.",
    time: "4 hours ago",
    read: false,
    type: "booking",
    href: "/admin/dashboard",
  },
  {
    id: "3",
    title: "Gallery Upload Completed",
    message: "45 high-res photos successfully uploaded to Priya & Rahul album.",
    time: "8 hours ago",
    read: true,
    type: "upload",
    href: "/admin/gallery",
  },
  {
    id: "4",
    title: "Review Waiting Approval",
    message: "Anita Sharma left a new 5-star review.",
    time: "1 day ago",
    read: false,
    type: "review",
    href: "/admin/reviews",
  },
  {
    id: "5",
    title: "System Update",
    message: "Premium wedding packages successfully updated.",
    time: "2 days ago",
    read: true,
    type: "system",
    href: "/admin/settings",
  },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  // Session check and route protection state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  // Real-time synchronization states for top-right profile header and sidebar logo
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [ownerName, setOwnerName] = useState<string>("Admin User")
  const [email, setEmail] = useState<string>("admin@gnaazhstudio.com")
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [studioName, setStudioName] = useState<string>("Gnaazh Studio")

  // Verify authentication session on client-side mount
  useEffect(() => {
    const getCookie = (name: string) => {
      if (typeof document === "undefined") return null;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
      return null;
    };

    const checkUser = async () => {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error || !session) {
        const currentCookie = getCookie("sb-access-token");
        if (currentCookie) {
          document.cookie = "sb-access-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
        }
        setIsAuthenticated(false)
        if (pathname !== "/admin") {
          router.push("/admin")
        }
      } else {
        const currentCookie = getCookie("sb-access-token");
        if (currentCookie !== session.access_token) {
          document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${session.expires_in || 3600}; SameSite=Lax; Secure`;
        }
        setIsAuthenticated(true)
      }
    }

    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        const currentCookie = getCookie("sb-access-token");
        if (currentCookie) {
          document.cookie = "sb-access-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
        }
        setIsAuthenticated(false)
        if (pathname !== "/admin") {
          router.push("/admin")
        }
      } else {
        const currentCookie = getCookie("sb-access-token");
        if (currentCookie !== session?.access_token) {
          document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=${session.expires_in || 3600}; SameSite=Lax; Secure`;
        }
        setIsAuthenticated(true)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [router, pathname])

  // Sign out handler
  const handleSignOut = async () => {
    try {
      document.cookie = "sb-access-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
      await supabase.auth.signOut()
      router.push("/admin")
    } catch (err) {
      console.error("Sign out error:", err)
      window.location.href = "/admin"
    }
  }

  // Notification States
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS)
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false)

  // Get dynamic Lucide icons for notifications
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "booking": return <Calendar className="w-4 h-4 text-blue-400" />
      case "inquiry": return <MessageSquare className="w-4 h-4 text-primary" />
      case "review": return <Star className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
      case "upload": return <ImageIcon className="w-4 h-4 text-green-400" />
      case "package": return <Package className="w-4 h-4 text-orange-400" />
      default: return <Settings className="w-4 h-4 text-purple-400" />
    }
  }
  // Load persistent configurations and notifications on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        const res = await fetch(`${apiUrl}/settings`)
        if (!res.ok) {
          throw new Error(`Failed to fetch settings: ${res.statusText}`)
        }
        const data = await res.json()

        if (data) {
          setProfilePhoto(data.profile_photo_url)
          setOwnerName(data.owner_name || "Admin User")
          setEmail(data.email || "admin@gnaazhstudio.com")
          setLogoUrl(data.logo_url)
          setStudioName(data.studio_name || "Gnaazh Studio")
        }
      } catch (err) {
        console.error("Failed to load layout studio settings from NestJS backend", err)
      }
    }

    const loadNotifications = () => {
      const saved = localStorage.getItem("gnaazh_notifications")
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Notification[]
          // Merge structural updates to ensure href property exists
          const merged = MOCK_NOTIFICATIONS.map(mock => {
            const savedItem = parsed.find(p => p.id === mock.id)
            return savedItem ? { ...mock, read: savedItem.read } : mock
          })
          setNotifications(merged)
        } catch (e) {
          console.error("Failed to parse notifications", e)
        }
      } else {
        setNotifications(MOCK_NOTIFICATIONS)
      }
    }

    loadSettings()
    loadNotifications()

    // Event listener handles changes (multi-tab support and same-tab instant sync)
    const handleSync = () => {
      loadSettings()
      loadNotifications()
    }

    window.addEventListener("storage", handleSync)
    window.addEventListener("gnaazh-settings-updated", handleSync)

    return () => {
      window.removeEventListener("storage", handleSync)
      window.removeEventListener("gnaazh-settings-updated", handleSync)
    }
  }, [])

  // Close dropdown on click outside or on Escape press
  useEffect(() => {
    if (!notificationsOpen) return

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest(".notifications-container")) {
        setNotificationsOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotificationsOpen(false)
      }
    }

    document.addEventListener("click", handleOutsideClick)
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("click", handleOutsideClick)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [notificationsOpen])

  // Save updated notifications state to local storage
  const saveNotifications = (updatedList: Notification[]) => {
    setNotifications(updatedList)
    localStorage.setItem("gnaazh_notifications", JSON.stringify(updatedList))
  }

  // Handle single notification click with navigation, closing panel, and read toggling
  const handleNotificationClick = (n: Notification) => {
    const updated = notifications.map(item => item.id === n.id ? { ...item, read: true } : item)
    saveNotifications(updated)
    setNotificationsOpen(false)
    router.push(n.href)
  }

  // Mark all notifications as read
  const markAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }))
    saveNotifications(updated)
  }

  // Unread Count calculation
  const unreadCount = notifications.filter(n => !n.read).length

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-foreground">
        <div className="flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
          <p className="text-sm tracking-widest text-muted-foreground animate-pulse uppercase">Verifying Session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 lg:translate-x-0
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        {/* Logo */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-border">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <Image
              src={logoUrl || "/gnaazh-logo.png"}
              alt={studioName}
              width={40}
              height={40}
              className="object-contain invert h-10 w-10"
              unoptimized
            />
            <span className="text-foreground font-medium truncate max-w-[120px]">{studioName}</span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-muted-foreground"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                  isActive 
                    ? "bg-primary/10 text-primary border-l-2 border-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <link.icon size={20} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:text-destructive transition-colors text-left cursor-pointer focus:outline-none"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <header className="h-20 bg-card border-b border-border flex items-center justify-between px-6 relative">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-foreground"
          >
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-6 ml-auto relative">
            
            {/* Clickable Notification Bell Section */}
            <div className="relative notifications-container">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSidebarOpen(false) /* Close mobile sidebar */}
                onPointerDown={() => setNotificationsOpen(!notificationsOpen)}
                className={`relative p-2 text-muted-foreground hover:text-primary transition-all duration-300 rounded-lg hover:bg-muted/30 ${
                  notificationsOpen ? "text-primary bg-primary/10" : ""
                }`}
              >
                <Bell size={20} />
                
                {/* Unread Count Badge */}
                <AnimatePresence>
                  {unreadCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute top-1 right-1 min-w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-pulse-glow"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Premium Glassmorphic Notification Dropdown */}
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-3 w-80 sm:w-96 bg-card/95 border border-border rounded-2xl shadow-2xl backdrop-blur-xl z-50 overflow-hidden"
                  >
                    {/* Header */}
                    <div className="p-4 border-b border-border flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold tracking-wide text-foreground">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 bg-primary/15 text-primary text-[10px] font-semibold rounded-md">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-xs text-primary hover:underline hover:text-primary-foreground font-medium flex items-center gap-1 transition-colors"
                        >
                          <Check size={12} />
                          Mark all as read
                        </button>
                      )}
                    </div>

                    {/* Content List */}
                    <div className="max-h-[350px] overflow-y-auto divide-y divide-border/60">
                      {notifications.length > 0 ? (
                        notifications.map((n, i) => (
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            key={n.id}
                            onClick={() => handleNotificationClick(n)}
                            className={`p-4 flex items-start gap-3 hover:bg-secondary/40 cursor-pointer transition-all duration-300 relative group border-l-2 border-transparent hover:border-primary ${
                              !n.read ? "bg-primary/5" : ""
                            }`}
                          >
                            {/* Type Icon Wrapper */}
                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 border border-border/50">
                              {getNotificationIcon(n.type)}
                            </div>

                            {/* Text message */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-0.5">
                                <p className={`text-xs font-semibold text-foreground truncate ${!n.read ? "text-primary" : ""}`}>
                                  {n.title}
                                </p>
                                <span className="text-[10px] text-muted-foreground whitespace-nowrap">{n.time}</span>
                              </div>
                              <p className={`text-[11px] leading-relaxed text-muted-foreground ${!n.read ? "text-foreground font-light" : "font-light"}`}>
                                {n.message}
                              </p>
                            </div>

                            {/* Blue unread circular visual indicator */}
                            {!n.read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 self-center" />
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <div className="p-8 text-center flex flex-col items-center justify-center">
                          <BellOff className="w-8 h-8 text-muted-foreground/60 mb-2" />
                          <p className="text-xs text-muted-foreground">All caught up! No notifications.</p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-3 bg-secondary/30 border-t border-border flex items-center justify-between px-4">
                      <button 
                        onClick={() => {
                          setNotificationsOpen(false)
                          router.push("/admin/dashboard")
                        }}
                        className="text-xs text-primary hover:underline font-medium transition-colors"
                      >
                        View all notifications
                      </button>
                      <button 
                        onClick={() => setNotificationsOpen(false)}
                        className="text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
                      >
                        Close Panel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Header Circle */}
            <div className="flex items-center gap-3">
              {profilePhoto ? (
                <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border">
                  <Image
                    src={profilePhoto}
                    alt={ownerName}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-medium border border-primary/30">
                  {ownerName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "A"}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm text-foreground">{ownerName}</p>
                <p className="text-xs text-muted-foreground">{email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          {children}
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
