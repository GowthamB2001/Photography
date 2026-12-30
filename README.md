# Gowtham Candy Photography

Full-stack dark moody editorial photography website built with **React JS (Vite)** on the frontend and **ASP.NET Core 9.0 Web API (.NET Core)** on the backend.

## Features
- **Black Moody Obsidian Theme** with warm champagne-amber accents & glassmorphism
- **3D Scroll-Rotating Camera Hero** with live angle readout (`ROT XX°`) & bokeh canvas
- **Asymmetric 12-Column Bento Grid** & **Kinetic Typography** marquee / scroll drift
- **Filterable Darkroom Archive** with sliding pill indicator & **Lightbox EXIF Viewer**
- **Founder Section** featuring Gowtham Candy's portrait graded in dark moody tones
- **ASP.NET Core 9.0 Backend API** for live booking inquiries (`POST /api/inquiries`)

## Project Structure
```
photographyWebsite/
├── FrontEnd/          # React 19 + Vite SPA
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   └── public/assets/founder-gowtham.jpg
├── BackEnd/           # ASP.NET Core 9.0 Web API
│   ├── Program.cs
│   ├── Models/Inquiry.cs
│   ├── GowthamCandy.Api.csproj
│   └── appsettings.json
├── Dockerfile         # Multi-stage React + .NET Core 9 build
└── render.yaml        # Free Render Blueprint deployment
```

## Run Locally
```bash
# Terminal 1 — ASP.NET Core API (http://localhost:5000)
cd BackEnd
dotnet run --urls http://localhost:5000

# Terminal 2 — React Vite Dev Server (http://localhost:5173)
cd FrontEnd
npm install
npm run dev
```

## API Endpoints
- `GET /api/health` — Health check
- `POST /api/inquiries` — Submit booking inquiry (returns reference ID `GCP-XXXXXX`)
- `GET /api/inquiries` — List saved inquiries (send `x-admin-token` header when `ADMIN_TOKEN` env var is set)

## Free Hosting on Render (Docker — Single Service)
1. Go to [https://render.com](https://render.com) and sign in with GitHub.
2. Click **New + → Blueprint** and select **`GowthamB2001/Photography`**.
3. Render automatically builds the `Dockerfile` (React + .NET Core 9 together) on the **Free** plan and gives you a live HTTPS URL!
