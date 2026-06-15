# Payroll Management System

This repository contains a full‑stack enterprise payroll management system with AI chatbot and RAG capabilities.

## Project Structure
```
payroll-management/
├─ backend/            # Node.js/Express server
│   ├─ controllers/
│   ├─ models/
│   ├─ routes/
│   └─ index.js
├─ frontend/           # React + Vite client
│   ├─ src/
│   │   ├─ components/
│   │   ├─ pages/
│   │   └─ App.jsx
│   └─ index.html
├─ database/           # MySQL schema scripts
├─ rag/                # RAG pipeline (LangChain, ChromaDB)
├─ ai/                 # AI chatbot integration
├─ uploads/            # Uploaded policy PDFs
└─ README.md
```

## Setup Overview
1. Install **Node.js** (v18+).
2. Run the backend server (`npm run dev` in `backend`).
3. Run the frontend client (`npm run dev` in `frontend`).
4. Ensure **MySQL** is running and configure `.env`.
5. Install **Ollama** locally and pull the Llama 3 model for AI features.

## Quick Start
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd ../frontend
npm install
npm run dev
```

For detailed instructions, see the full README in each folder.
