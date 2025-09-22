# SellMyCybertruck — Intake MVP (Next.js App Router)

A blazing-fast multi-step intake form that collects VIN, ownership, payoff, proof screenshots, photos, urgency, and contact info. 
Submits to an API endpoint that emails the payload via Resend (if configured) and logs on the server as fallback.

## Quick start

```bash
# 1) Create repo & clone, then in the project directory:
npm i
cp .env.example .env.local  # add your keys
npm run dev
```

Deploy to Vercel: push to GitHub and import the repo in Vercel. Add the following environment variables in Vercel:
- `RESEND_API_KEY` (optional but recommended)
- `INTAKE_TO_EMAIL` (where to receive submissions)
- `SITE_NAME` (defaults used in emails)
- `PUBLIC_BASE_URL` (optional; used in the email copy)

## Notes on uploads
This MVP base64-encodes images and includes them inline in the email (kept intentionally small).
In production, swap to a real storage (S3/Cloudinary/Vercel Blob) and submit only URLs.

### Swap to Cloudinary (unsigned) later
- Create an unsigned preset and add `CLOUDINARY_CLOUD_NAME` and `CLOUDINARY_UNSIGNED_UPLOAD_PRESET` to `.env.local`.
- Replace `handleFileUploads()` in `app/page.tsx` with Cloudinary direct upload logic.
