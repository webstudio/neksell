/**
 * Resolve a product/seller image URL coming from the API.
 *
 * The API returns either absolute URLs (e.g. Unsplash) or server-relative
 * paths like "/uploads/abc.jpg". Expo bundles run outside the web proxy, so
 * relative paths must be prefixed with the deployment domain.
 */
export function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (!domain) return url;
  return `https://${domain}${url.startsWith("/") ? "" : "/"}${url}`;
}
