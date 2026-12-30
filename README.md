# Gowtham Candy Photography

A dark moody editorial photography portfolio with a **3D scroll-rotating camera hero**, **Bento grid**, **kinetic typography**, **glassmorphism**, **Lightbox EXIF viewer**, and a **Node.js + Express backend API** for booking inquiries.

## Project Structure

```
photographyWebsite/
├── FrontEnd/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│   └── assets/
│       └── founder-gowtham.jpg
├── BackEnd/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── render.yaml
├── .gitignore
└── README.md
```

## Run Locally (Frontend + Backend Together)

```bash
cd BackEnd
npm install
npm start
```

Open **http://localhost:3000**

## Backend API Endpoints

- `GET /api/health` — Health check
- `POST /api/inquiries` — Submit a booking inquiry (saves to `BackEnd/data/inquiries.json`, returns a reference ID `GCP-XXXXXX`)
- `GET /api/inquiries` — View saved inquiries (pass `x-admin-token: <ADMIN_TOKEN>` header when `ADMIN_TOKEN` is set in `.env`)

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Gowtham Candy Photography full-stack site"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO>.git
git push -u origin main
```

## Deploy FREE on Render (Recommended — Hosts Both FrontEnd & BackEnd)

1. Push this repository to GitHub.
2. Go to [https://render.com](https://render.com) and sign in with GitHub.
3. Click **New + → Blueprint** and select your repository.
   *(Or click **New + → Web Service**, set Root Directory to `BackEnd`, Build Command to `npm install`, Start Command to `npm start`, Plan to **Free**.)*
4. Render automatically detects `render.yaml`, generates a secure `ADMIN_TOKEN`, installs dependencies, and gives you a live HTTPS URL like `https://gowtham-candy-photography.onrender.com`!
