import { v2 as cloudinary } from "cloudinary"
import { NextResponse } from "next/server"

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function POST(request: Request) {
  try {
    const { public_id } = await request.json()

    if (!public_id) {
      return NextResponse.json({ error: "No public_id provided" }, { status: 400 })
    }

    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(public_id)

    // Accept "ok" or "not found" (already gone) as successful operations
    if (result.result !== "ok" && result.result !== "not found") {
      return NextResponse.json(
        { error: "Failed to delete image from Cloudinary", details: result },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, result })
  } catch (error: any) {
    console.error("Cloudinary secure delete API error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to delete image from Cloudinary" },
      { status: 500 }
    )
  }
}
