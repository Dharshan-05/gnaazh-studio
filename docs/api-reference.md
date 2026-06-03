# API Reference Guide

This reference details the core REST endpoints exposed by the NestJS backend. Interactive swagger documentation is available locally at `http://localhost:8000/api`.

## Endpoints Table

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/health` | Public | Service health status |
| **GET** | `/settings` | Public | Branding and configuration details |
| **GET** | `/packages` | Public | Active service offerings |
| **GET** | `/gallery` | Public | Portfolio pictures and details |
| **GET** | `/videos` | Public | Cinematic videos links |
| **GET** | `/reviews` | Public | Approved client testimonials |
| **POST** | `/inquiries` | Public | Submit booking inquiry (rate limited: 5/min) |
| **POST** | `/reviews` | Public | Submit customer testimonial (rate limited: 5/min) |
| **PUT** | `/admin/settings` | Admin | Update brand configuration details |
| **POST** | `/admin/settings/logo` | Admin | Upload branding transparency logo |
| **POST** | `/admin/settings/profile-photo` | Admin | Upload branding portrait avatar |
| **POST** | `/admin/settings/hero-image` | Admin | Upload homepage hero frame |
| **POST** | `/admin/packages` | Admin | Add package option |
| **PUT** | `/admin/packages/:id` | Admin | Update package details |
| **DELETE** | `/admin/packages/:id` | Admin | Remove package option |
| **POST** | `/admin/gallery/upload` | Admin | Upload portfolio image metadata |
| **DELETE** | `/admin/gallery/:id` | Admin | Delete portfolio image & Cloudinary asset |
| **POST** | `/admin/videos` | Admin | Add cinematic video URL |
| **PUT** | `/admin/videos/:id` | Admin | Edit cinematic video details |
| **DELETE** | `/admin/videos/:id` | Admin | Remove video references |
| **GET** | `/admin/reviews` | Admin | Retrieve all reviews (including pending / rejected) |
| **PUT** | `/admin/reviews/:id` | Admin | Moderate (Approve/Reject) or edit reviews |
| **DELETE** | `/admin/reviews/:id` | Admin | Delete customer review |
| **GET** | `/admin/inquiries` | Admin | Retrieve lead inquiry records |
| **PUT** | `/admin/inquiries/:id` | Admin | Moderate inquiry status |
| **DELETE** | `/admin/inquiries/:id` | Admin | Delete inquiry record |

## Standard Payload Shapes

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "User-friendly reason for failure."
}
```
