// Centralised API base URL.
// In local dev  → Vite proxy rewrites /api/* → http://localhost:8000/*
// In production → set VITE_API_BASE env var on Vercel, e.g. https://agripilot-api.onrender.com/api
const API_BASE: string =
  (import.meta as any).env?.VITE_API_BASE ?? '/api';

export default API_BASE;
