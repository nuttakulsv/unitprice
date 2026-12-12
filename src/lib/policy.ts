export const privacy = "The application processes requests in memory. It does not write submitted data or IP addresses to an application database or application logs. Your IP address is used for short-lived rate limiting. Cloudflare, our infrastructure provider, may process network and request metadata under its own privacy and security policies. Avoid including sensitive information in URLs.";

const references = new Set(["/v1/units", "/v1/regions", "/v1/currencies", "/v1/locales"]);
export function cachePolicy(path: string, method: string): string {
  if (method !== "GET" || path === "/v1/health") return "no-store";
  if (references.has(path)) return "public, max-age=3600, stale-while-revalidate=86400";
  return path.startsWith("/v1/") ? "private, no-store" : "public, max-age=300, stale-while-revalidate=3600";
}
