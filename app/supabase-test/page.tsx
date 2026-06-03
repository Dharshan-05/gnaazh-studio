"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"

interface Package {
  id: string
  name: string
  price: string
  featured: boolean
}

export default function SupabaseTestPage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPackages() {
      try {
        const { data, error: supError } = await supabase
          .from("packages")
          .select("id, name, price, featured")

        if (supError) {
          throw supError
        }

        if (!data || data.length === 0) {
          setError("No packages found. Make sure the seed script was run successfully in your Supabase console.")
        } else {
          setPackages(data)
        }
      } catch (err: any) {
        console.error("Supabase connection error:", err)
        setError(err.message || "Failed to connect to Supabase. Check environment variables.")
      } finally {
        setLoading(false)
      }
    }

    fetchPackages()
  }, [])

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-foreground">
      <div className="w-full max-w-xl bg-card border border-border p-8 rounded-2xl shadow-2xl relative overflow-hidden">
        {/* Decorative corner accent */}
        <div className="absolute top-0 left-0 w-16 h-16 border-l border-t border-primary/20" />
        <div className="absolute bottom-0 right-0 w-16 h-16 border-r border-b border-primary/20" />

        <div className="text-center mb-8">
          <h1 className="text-3xl font-light tracking-wide mb-2">Supabase Connection Test</h1>
          <p className="text-sm text-muted-foreground font-light">Validating packages database fetch request</p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
            <p className="text-sm text-muted-foreground animate-pulse">Connecting to Supabase...</p>
          </div>
        )}

        {error && (
          <div className="border border-red-500/30 bg-red-950/20 p-6 rounded-xl text-center space-y-3">
            <p className="text-red-400 font-medium">⚠️ Connection Error</p>
            <p className="text-xs text-muted-foreground leading-relaxed break-words">{error}</p>
            <div className="text-[10px] text-zinc-500 font-light mt-4 pt-4 border-t border-border/40">
              URL: {process.env.NEXT_PUBLIC_SUPABASE_URL || "Not set"}
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-6">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl text-center">
              <span className="text-primary text-sm font-semibold tracking-wide">✅ Supabase Connected Successfully!</span>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-2">Packages List</h3>
              
              <div className="divide-y divide-border/60">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="py-4 flex items-center justify-between">
                    <div>
                      <p className="text-foreground font-medium text-sm flex items-center gap-2">
                        {pkg.name}
                        {pkg.featured && (
                          <span className="bg-primary text-primary-foreground text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                            Popular
                          </span>
                        )}
                      </p>
                    </div>
                    <p className="text-primary font-medium text-sm">₹{pkg.price}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <a 
            href="/" 
            className="text-xs text-muted-foreground hover:text-primary hover:underline transition-colors"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </main>
  )
}
