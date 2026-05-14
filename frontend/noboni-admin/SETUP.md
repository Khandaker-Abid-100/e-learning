# Noboni EduCare — Admin Dashboard (Next.js 14 + TypeScript + Tailwind)

## ✅ Step 1 — Create the Next.js project (run ONCE)

```bash
npx create-next-app@14 noboni-admin \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-git
```

## ✅ Step 2 — Enter the project folder

```bash
cd noboni-admin
```

## ✅ Step 3 — Install required packages

```bash
npm install axios js-cookie react-hot-toast lucide-react
```

```bash
npm install -D @types/js-cookie
```

## ✅ Step 4 — Copy these project files

Replace all files inside `src/` and the config files at root level
with the files provided in this zip.

## ✅ Step 5 — Set your API URL

Edit `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

Change the URL to wherever your backend is running.

## ✅ Step 6 — Run the dev server

```bash
npm run dev
```

Open http://localhost:3001 (or the port shown in terminal).

---

## 📦 All packages installed

| Package            | Purpose                          |
|--------------------|----------------------------------|
| `axios`            | HTTP client for API calls        |
| `js-cookie`        | Store JWT token in cookies       |
| `react-hot-toast`  | Toast notifications              |
| `lucide-react`     | Icon library                     |
| `@types/js-cookie` | TypeScript types for js-cookie   |

All other deps (Next.js, React, Tailwind, TypeScript) come with
`create-next-app` automatically.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout + Toaster
│   ├── page.tsx                # Redirects → /dashboard
│   ├── globals.css             # Tailwind base + custom scrollbar
│   ├── login/page.tsx          # Login page
│   ├── register/page.tsx       # Register page
│   └── dashboard/
│       ├── layout.tsx          # Dashboard shell
│       ├── page.tsx            # Overview + stats
│       ├── students/page.tsx   # Students + assign courses
│       ├── teachers/page.tsx   # Teachers management
│       └── courses/page.tsx    # Courses + modules + video upload
├── components/
│   ├── Sidebar.tsx             # Navigation sidebar
│   ├── Topbar.tsx              # Top bar with action button
│   ├── Modal.tsx               # Reusable modal wrapper
│   ├── FormField.tsx           # Reusable form input
│   └── StatCard.tsx            # Dashboard stat card
├── lib/
│   ├── api.ts                  # Axios instance + JWT interceptor
│   ├── auth.ts                 # Login / register / logout
│   ├── services.ts             # All API service functions
│   └── types.ts                # Shared TypeScript interfaces
├── context/
│   └── SidebarContext.tsx      # Sidebar open/close context
└── middleware.ts               # Route protection (JWT check)
```

## 🔐 Auth flow

1. Visit `/register` → creates admin account via `POST /api/auth/register`
2. Visit `/login` → gets JWT → stored in cookie
3. All `/dashboard/*` routes are protected by `middleware.ts`
4. Token is attached to every API request via Axios interceptor
5. 401 responses auto-redirect to `/login`
