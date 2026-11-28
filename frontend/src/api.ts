// Centralised API base URL.
//
// Local dev  → Vite proxy rewrites /api/* → http://localhost:8000/*
// Vercel     → Set VITE_API_BASE in Vercel dashboard env vars
//              e.g. https://agripilot-api.onrender.com/api
//              If not set, defaults to /api (landing page still works)
const API_BASE: string =
  (import.meta as any).env?.VITE_API_BASE || '/api';

export default API_BASE;
