export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      packages: {
        Row: {
          id: string
          name: string
          price: string
          description: string | null
          features: string[]
          featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          price: string
          description?: string | null
          features?: string[]
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          price?: string
          description?: string | null
          features?: string[]
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          id: string
          title: string
          category: string
          type: string
          image_url: string
          cloudinary_public_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          category: string
          type?: string
          image_url: string
          cloudinary_public_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          category?: string
          type?: string
          image_url?: string
          cloudinary_public_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      videos: {
        Row: {
          id: string
          title: string
          category: string
          video_url: string
          source_type: string
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          category: string
          video_url: string
          source_type: string
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          category?: string
          video_url?: string
          source_type?: string
          created_at?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          id: string
          customer_name: string
          rating: number
          review: string
          event_type: string
          status: "Approved" | "Pending" | "Rejected"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          rating: number
          review: string
          event_type: string
          status?: "Approved" | "Pending" | "Rejected"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          rating?: number
          review?: string
          event_type?: string
          status?: "Approved" | "Pending" | "Rejected"
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          id: string
          name: string
          phone: string
          email: string
          event_type: string
          package_name: string | null
          message: string
          status: "New" | "Contacted" | "Converted" | "Closed"
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          phone: string
          email: string
          event_type: string
          package_name?: string | null
          message: string
          status?: "New" | "Contacted" | "Converted" | "Closed"
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          phone?: string
          email?: string
          event_type?: string
          package_name?: string | null
          message?: string
          status?: "New" | "Contacted" | "Converted" | "Closed"
          created_at?: string
        }
        Relationships: []
      }
      studio_settings: {
        Row: {
          id: string
          studio_name: string
          owner_name: string
          phone: string
          whatsapp: string
          email: string
          address: string
          google_maps_link: string | null
          business_hours: string | null
          about: string | null
          logo_url: string | null
          logo_public_id: string | null
          profile_photo_url: string | null
          profile_photo_public_id: string | null
          instagram_url: string | null
          facebook_url: string | null
          youtube_url: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          studio_name: string
          owner_name: string
          phone: string
          whatsapp: string
          email: string
          address: string
          google_maps_link?: string | null
          business_hours?: string | null
          about?: string | null
          logo_url?: string | null
          logo_public_id?: string | null
          profile_photo_url?: string | null
          profile_photo_public_id?: string | null
          instagram_url?: string | null
          facebook_url?: string | null
          youtube_url?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          studio_name?: string
          owner_name?: string
          phone?: string
          whatsapp?: string
          email?: string
          address?: string
          google_maps_link?: string | null
          business_hours?: string | null
          about?: string | null
          logo_url?: string | null
          logo_public_id?: string | null
          profile_photo_url?: string | null
          profile_photo_public_id?: string | null
          instagram_url?: string | null
          facebook_url?: string | null
          youtube_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
