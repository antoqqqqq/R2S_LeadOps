export const colors = {
  // Text
  ink: "#1E1B4B",
  inkSoft: "#64748B",

  // Border
  line: "#E2E8F0",

  // Background
  canvas: "#F8FAFC",
  surface: "#FFFFFF",

  // Primary - Indigo
  primary: "#4F46E5",
  primaryPressed: "#4338CA",
  primaryTint: "#EEF2FF",
  primarySoft: "#C7D2FE",

  // Secondary
  secondary: "#6366F1",
  secondaryTint: "#E0E7FF",

  // Danger
  danger: "#DC2626",
  dangerPressed: "#B91C1C",
  dangerTint: "#FEE2E2",

  // Disabled
  disabled: "#CBD5E1",

  // Overlay
  overlay: "rgba(15, 23, 42, 0.45)",
};

export const tones = {
  info: {
    bg: "#E0F2FE",
    fg: "#075985",
    border: "#BAE6FD",
  },

  success: {
    bg: "#DCFCE7",
    fg: "#166534",
    border: "#BBF7D0",
  },

  warning: {
    bg: "#FEF3C7",
    fg: "#92400E",
    border: "#FDE68A",
  },

  error: {
    bg: "#FEE2E2",
    fg: "#991B1B",
    border: "#FECACA",
  },

  neutral: {
    bg: "#F1F5F9",
    fg: "#475569",
    border: "#E2E8F0",
  },

  primary: {
    bg: "#EEF2FF",
    fg: "#4338CA",
    border: "#C7D2FE",
  },
};

export type Tone = keyof typeof tones;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
};

export const font = {
  body: 15,
  small: 13,
  label: 14,
  title: 18,
};
