// Prefijo que el dev server de Vite reenvía al backend (ver vite.config.js).
export const DEV_PROXY_PREFIX = "/__api";

/**
 * Base del backend:
 * - VITE_API_BASE_URL si es una URL http(s) válida.
 * - En `npm run dev`, el proxy local (evita el CORS de fly.dev desde localhost).
 * - En producción, fly.dev.
 */
export const API_BASE = (() => {
  const fromEnv = (import.meta.env.VITE_API_BASE_URL || "").trim();
  if (/^https?:\/\//i.test(fromEnv)) return fromEnv.replace(/\/+$/, "");
  if (import.meta.env.DEV) return DEV_PROXY_PREFIX;
  return "https://shopy-sale-v2.fly.dev";
})();
