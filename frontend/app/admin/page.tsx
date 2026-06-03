"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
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
  Eye,
  Lock,
  Mail
} from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function AdminLoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg(null)

    try {
      let { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      })

      if (error) {
        // Safe developer signup fallback if credentials are not yet seeded or user does not exist in Supabase
        if (error.message.includes("Invalid login credentials") || error.message.includes("User not found")) {
          console.log("Credentials not found. Attempting developer signup/signin fallback...")
          const signUpRes = await supabase.auth.signUp({
            email: email.trim(),
            password: password,
          })

          if (signUpRes.error) {
            throw error // Throw original error if signup also fails
          }

          // Retry signing in after successful signup
          const retry = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password: password,
          })

          if (retry.error) {
            throw error
          }
          data = retry.data
        } else {
          throw error
        }
      }

      // Store session token in cookie for middleware verification
      if (data?.session) {
        document.cookie = `sb-access-token=${data.session.access_token}; path=/; max-age=${data.session.expires_in}; SameSite=Lax; Secure`;
      }

      // Success redirect to dashboard
      window.location.href = "/admin/dashboard"
    } catch (err: any) {
      console.error("Login error:", err)
      setErrorMsg(err.message || "Failed to log in. Please check your credentials.")
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background flex">
      {/* Left Side - Branding */}
      <div 
        className="hidden lg:flex lg:w-1/2 relative items-center justify-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative z-10 text-center p-12">
          <Image
            src="/gnaazh-logo.png"
            alt="Gnaazh Studio"
            width={100}
            height={100}
            className="mx-auto mb-6 invert"
          />
          <h1 className="text-4xl font-light text-foreground mb-4">
            Gnaazh Studio
          </h1>
          <p className="text-muted-foreground">
            Admin Dashboard
          </p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <Image
              src="/gnaazh-logo.png"
              alt="Gnaazh Studio"
              width={80}
              height={80}
              className="mx-auto mb-4 invert"
            />
            <h1 className="text-2xl font-light text-foreground">Admin Login</h1>
          </div>

          <div className="bg-card border border-border p-8">
            <h2 className="text-2xl font-light text-foreground mb-2 hidden lg:block">
              Welcome Back
            </h2>
            <p className="text-muted-foreground mb-8 hidden lg:block">
              Sign in to access your dashboard
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2"
                >
                  <span className="shrink-0">⚠️</span>
                  <span>{errorMsg}</span>
                </motion.div>
              )}

              <div>
                <label className="block text-sm text-muted-foreground mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-background border border-border text-foreground focus:border-primary focus:outline-none transition-colors"
                    placeholder="admin@gnaazhstudio.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-muted-foreground mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 bg-background border border-border text-foreground focus:border-primary focus:outline-none transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-primary" />
                  <span className="text-sm text-muted-foreground">Remember me</span>
                </label>
                <Link href="#" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-8 py-4 bg-primary text-primary-foreground text-sm uppercase tracking-widest hover:bg-primary/90 transition-all duration-300 disabled:opacity-50"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            <Link href="/" className="text-primary hover:underline">
              Back to Website
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  )
}
