# GymPro Nepal

Bilingual gym management web app — English & Nepali.

## Demo Accounts
- Admin: admin@gympro.com / Admin@123
- Trainer: trainer1@gympro.com / Trainer@123
- Member: member1@gympro.com / Member@123

## Local Development

```bash
# Backend
cd backend && npm install && npm run seed && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Stack
React 18 + Vite + Tailwind CSS + Zustand + i18next  
Node.js + Express + SQLite (better-sqlite3) + Socket.IO + JWT

## Environment Variables

### Backend (.env)
```
JWT_SECRET=<strong-random-string>
FRONTEND_URL=https://your-frontend.netlify.app
DATABASE_PATH=./src/database/gympro.db
OPENAI_API_KEY=sk-...
PORT=5000
```

### Frontend (.env)
```
VITE_API_URL=https://your-backend.railway.app
VITE_SOCKET_URL=https://your-backend.railway.app
```

## Deployment
- Frontend: Netlify (netlify.toml included)
- Backend: Railway / Render (Procfile included)
