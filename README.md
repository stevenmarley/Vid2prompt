# Video-To-Prompt
A web application for analyzing videos using Google Gemini AI.
---
## Quick Start
### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (comes with Node.js)
- **ngrok** account (for public URL access)
---
## Installation
### 1. Backend Setup
```bash
cd backend
npm install
npm start
```
### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
---
### Step 3: Start ngrok
```bash
cd D:\Ngrok; .\ngrok.exe http 5173
ngrok http 3001
ngrok http 5173
```

## 🌐 Accessing the Application

| Service  | URL                                          |
| -------- | -------------------------------------------- |
| Frontend | http://localhost:5173                        |
| Backend  | http://localhost:3001                        |
| ngrok    | Your ngrok URL (e.g., https://xxx.ngrok.app) |

---

## 📝 Quick Commands Summary

| Terminal | Command                | Purpose               |
| -------- | ---------------------- | --------------------- |
| 1        | `cd backend && npm start` | Start backend server  |
| 2        | `cd frontend && npm run dev` | Start frontend dev server |
| 3        | `ngrok http 5173`      | Create public tunnel  |

---

## ⚠️ Troubleshooting

### ngrok "Blocked request" Error

Add your ngrok domain to `frontend/vite.config.ts`:

```typescript
server: {
  allowedHosts: ['your-subdomain.ngrok-free.app']
}
```

### CORS Errors

Update `CORS_ORIGIN` in your backend `.env` file to include your ngrok URL:

```env
CORS_ORIGIN=http://localhost:5173,https://your-subdomain.ngrok-free.app
```

---

## 📁 Project Structure

```
Video-To-Prompt-8-Responsive/
├── backend/          # Express.js API server
│   ├── index.js      # Main server file
│   ├── routes/       # API routes
│   └── .env          # Environment variables
├── frontend/         # React + Vite app
│   ├── src/          # Source code
│   └── vite.config.ts
└── README.md         # This file
```