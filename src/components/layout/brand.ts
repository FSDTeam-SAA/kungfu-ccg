import type { CSSProperties } from "react";

/**
 * Car Carrier Group brand colours, scoped to the public site.
 *
 * These override the shadcn tokens (primary, ring, accent…) only inside the
 * element they are applied to, so globals.css stays untouched. Portalled UI
 * (dialogs) must apply them again because portals render outside the wrapper.
 *
 * PLACEHOLDER values approximated from the Figma file — replace with the exact
 * brand values when they are confirmed.
 */
export const brandVars = {
  "--primary": "#1d2b4f",
  "--primary-foreground": "#ffffff",
  "--ring": "#1d2b4f",
  "--accent": "#eef1f6",
  "--accent-foreground": "#1d2b4f",
  "--secondary": "#eef1f6",
  "--secondary-foreground": "#1d2b4f",
  "--brand-hero": "#435770",
  "--brand-success": "#16a34a",
} as CSSProperties;
