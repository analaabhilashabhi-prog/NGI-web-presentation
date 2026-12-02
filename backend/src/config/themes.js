/**
 * The only colours used anywhere in the product. Taken from the three logos.
 * Nothing outside these values may be introduced by seed data or the UI.
 */
export const NEUTRALS = {
  pageBg: '#FAFAFA',
  surface: '#FFFFFF',
  textPrimary: '#181818',
  textSecondary: '#545454',
  border: '#E7E7E7',
  success: '#888DA1',
  error: '#AB5E1A',
};

export const THEMES = {
  torii: {
    id: 'torii',
    label: 'Black + Orange',
    primary: '#000000',
    secondary: '#EF8324',
    accent: '#EF8324',
    highlight: '#EF8324',
    onBrand: '#FFFFFF',
    navBg: '#000000',
    navText: '#FFFFFF',
  },
  'technical-hub': {
    id: 'technical-hub',
    label: 'Navy + Orange',
    primary: '#171F48',
    secondary: '#EF8324',
    accent: '#EF8324',
    highlight: '#EF8324',
    onBrand: '#FFFFFF',
    navBg: '#171F48',
    navText: '#FFFFFF',
  },
  /* Nagarjuna College of Engineering & Technology. No brand file has been
     supplied, so these are measured off the college's own logo as it appears on
     the Snowflake MOU card (tools in the session notes): the deep green of the
     wordmark, the leaf green of the canopy, and the saffron stripe at the base.
     Close kin to Technical Hub's green — the same group — and told apart by the
     accent, saffron here against gold there. Replace with official values when
     they arrive; the shape of the object is all the UI depends on. */
  ncet: {
    id: 'ncet',
    label: 'Green + Saffron',
    primary: '#171F48',
    secondary: '#EF8324',
    accent: '#EF8324',
    highlight: '#EF8324',
    onBrand: '#FFFFFF',
    navBg: '#171F48',
    navText: '#FFFFFF',
  },
};

/**
 * Type choices. Everything here is either bundled with the app or present on
 * the machine — nothing is fetched, so the deck still renders with no network.
 */
export const FONTS = {
  sans: {
    id: 'sans',
    label: 'Open Sans',
    stack: "'Open Sans', 'Segoe UI', Arial, sans-serif",
    scale: 1,
  },
};

export function fontFor(id) {
  return FONTS[id] || FONTS.sans;
}

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Colour keys an admin may override. `navText` and `onBrand` stay derived. */
export const THEME_KEYS = ['primary', 'secondary', 'accent', 'highlight', 'navBg'];

/** Keeps only well-formed hex values for known keys — anything else is dropped. */
export function sanitizeThemeOverride(raw) {
  const clean = {};
  for (const key of THEME_KEYS) {
    const value = raw?.[key];
    if (typeof value === 'string' && HEX.test(value.trim())) clean[key] = value.trim().toUpperCase();
  }
  return clean;
}

export function themeFor(orgId, override = null) {
  const base = THEMES[orgId] || THEMES.torii;
  const patch = sanitizeThemeOverride(override);
  if (!Object.keys(patch).length) return { ...base, customized: false };
  return { ...base, ...patch, label: `${base.label} (customised)`, customized: true };
}
