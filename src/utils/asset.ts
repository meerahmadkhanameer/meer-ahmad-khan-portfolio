/**
 * Prefixes root-relative public asset paths with Vite's configured BASE_URL
 * so assets resolve correctly on both custom-domain root (`/`) hosting (Vercel)
 * and optional GitHub Pages subpath builds (`VITE_BASE_PATH=/repo-name/`).
 */
export function assetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|mailto:|tel:|#)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}
