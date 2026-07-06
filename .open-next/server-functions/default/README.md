# Video-To-Prompt
A web application for analyzing videos using Google Gemini AI.
---
## Quick Start
### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
---
## Installation

### 1. Clone & Install
```bash
git clone https://github.com/stevenmarley/Vid2prompt.git
cd Vid2prompt
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your Gemini API key.

### 3. Run Development Server
```bash
npm run dev
```

---

## 🌐 Accessing the Application

| Service     | URL                    |
| ----------- | ---------------------- |
| Development | http://localhost:3000   |
| Production  | Your Cloudflare Pages URL |

---

## 📝 Quick Commands Summary

| Command              | Purpose                   |
| -------------------- | ------------------------- |
| `npm install`        | Install dependencies      |
| `npm run dev`        | Start development server  |
| `npm run build`      | Build for production      |

---

## ☁️ Deployment (Cloudflare Pages)

1. Push your code to GitHub
2. Connect your repository in [Cloudflare Pages Dashboard](https://dash.cloudflare.com/)
3. Set build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `.next`
   - **Framework preset**: Next.js
4. Add environment variables in Cloudflare dashboard (e.g., `GEMINI_API_KEY`)

---

## ⚠️ Troubleshooting

### CORS Errors

Make sure your Cloudflare Pages domain is properly configured. Next.js API routes run on the same origin, so CORS issues are typically not a problem with Cloudflare Pages deployment.

### Build Errors

Ensure all environment variables are set in the Cloudflare Pages dashboard under **Settings > Environment Variables**.

---

## 📁 Project Structure

```
VideoToPrompt/
├── app/              # Next.js App Router
│   ├── api/          # API routes
│   ├── layout.tsx    # Root layout
│   └── page.tsx      # Home page
├── components/       # React components
├── lib/              # Utility functions
├── services/         # Service modules
├── types/            # TypeScript types
├── public/           # Static assets
├── .env.example      # Environment template
├── next.config.ts    # Next.js configuration
└── README.md         # This file
```