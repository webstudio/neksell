/**
 * Semantic design tokens for the NekSell mobile app.
 *
 * Synced from the sibling web artifact (artifacts/marketgo/src/index.css).
 * The web brand uses the "flame" theme: orange-500 (#f97316) as the primary
 * brand color over slate neutrals, with blue (#2563eb) as a secondary accent.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: "#0f172a",
    tint: "#f97316",

    // Core surfaces
    background: "#fafafa",
    foreground: "#0f172a",

    // Cards / elevated surfaces
    card: "#ffffff",
    cardForeground: "#0f172a",

    // Primary action color (buttons, links, active states) — brand orange
    primary: "#f97316",
    primaryForeground: "#ffffff",

    // Secondary / less-emphasis interactive surfaces
    secondary: "#f1f5f9",
    secondaryForeground: "#0f172a",

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: "#f1f5f9",
    mutedForeground: "#64748b",

    // Accent highlights (badges, selected items, focus rings) — brand blue
    accent: "#2563eb",
    accentForeground: "#ffffff",

    // Destructive actions (delete, error states)
    destructive: "#ef4444",
    destructiveForeground: "#ffffff",

    // Success (order confirmations, in-stock badges)
    success: "#16a34a",
    successForeground: "#ffffff",

    // Borders and input outlines
    border: "#e2e8f0",
    input: "#e2e8f0",
  },

  dark: {
    text: "#f8fafc",
    tint: "#f97316",

    background: "#0f172a",
    foreground: "#f8fafc",

    card: "#1e293b",
    cardForeground: "#f8fafc",

    primary: "#f97316",
    primaryForeground: "#ffffff",

    secondary: "#1e293b",
    secondaryForeground: "#f8fafc",

    muted: "#1e293b",
    mutedForeground: "#94a3b8",

    accent: "#3b82f6",
    accentForeground: "#ffffff",

    destructive: "#dc2626",
    destructiveForeground: "#ffffff",

    success: "#22c55e",
    successForeground: "#ffffff",

    border: "#334155",
    input: "#334155",
  },

  // Border radius (in px). Matches the web artifact's --radius: 0.5rem.
  radius: 8,
};

export default colors;
