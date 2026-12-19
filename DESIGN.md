---
version: alpha
name: Nike-design-analysis
description: |
  A photography-first commerce system built on extreme typographic contrast — towering uppercase Futura display lockups burned into editorial campaign imagery, sitting above a dense, neutral, near-monochrome retail chrome of pill-shaped black CTAs, gray search and tag pills, and tight 8px-grid product cards. The brand's voice is athletic, kinetic, and absolute: pure black, pure white, a single soft surface gray, and a deliberately small set of semantic accents (sale red, success green, restrained category tints) — every chromatic moment is reserved for editorial photography or pricing signal, never decorative chrome.

colors:
  primary: "#111111"
  on-primary: "#ffffff"
  canvas: "#ffffff"
  soft-cloud: "#f5f5f5"
  ink: "#111111"
  charcoal: "#39393b"
  ash: "#4b4b4d"
  mute: "#707072"
  stone: "#9e9ea0"
  hairline: "#cacacb"
  hairline-soft: "#e5e5e5"
  sale: "#d30005"
  sale-deep: "#780700"
  success: "#007d48"
  success-bright: "#1eaa52"
  info: "#1151ff"
  info-deep: "#0034e3"
  accent-pink: "#ed1aa0"
  accent-pink-soft: "#ffb0dd"
  accent-purple-soft: "#beaffd"
  accent-purple-pale: "#d6d1ff"
  accent-teal: "#0a7281"
  accent-pink-deep: "#4c012d"

typography:
  display-campaign:
    fontFamily: Bebas Neue, Nike Futura ND, sans-serif
    fontSize: 96px
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: -0.005em
    textTransform: uppercase
  heading-xl:
    fontFamily: Inter, Helvetica Now Display Medium, sans-serif
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0
  heading-lg:
    fontFamily: Inter, Helvetica Now Display Medium, sans-serif
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0
  heading-md:
    fontFamily: Inter, Helvetica Now Display Medium, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.75
    letterSpacing: 0
  body-md:
    fontFamily: Inter, Helvetica Now Text, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-strong:
    fontFamily: Inter, Helvetica Now Text Medium, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  button-lg:
    fontFamily: Inter, Helvetica Now Display Medium, sans-serif
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0
  button-md:
    fontFamily: Inter, Helvetica Now Text Medium, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  button-sm:
    fontFamily: Inter, Helvetica Now Text Medium, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  link-md:
    fontFamily: Inter, Helvetica Now Text, sans-serif
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.75
    letterSpacing: 0
    textDecoration: underline
  caption-md:
    fontFamily: Inter, Helvetica Now Text Medium, sans-serif
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  caption-sm:
    fontFamily: Inter, Helvetica Now Text Medium, sans-serif
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  utility-xs:
    fontFamily: Inter, Helvetica Neue, sans-serif
    fontSize: 9px
    fontWeight: 500
    lineHeight: 1.75
    letterSpacing: 0

rounded:
  none: 0px
  sm: 18px
  md: 24px
  lg: 30px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 18px
  xl: 24px
  xxl: 30px
  section: 48px
---

# Duda Calçados — Design System (Nike Commerce Grammar)

Applied directly from getdesign.md's Nike Design Analysis to Duda Calçados.
- Canvas: `#ffffff`, Soft Cloud product studio backdrop: `#f5f5f5`, Ink: `#111111`, Sale signal: `#d30005`.
- Typography: `Bebas Neue` (96px / 0.9 / uppercase) for editorial campaign headlines; `Inter` (400 / 500) for all retail chrome.
- Shapes: `0px` for all cards, images, nav, and containers; `30px` / `9999px` pill CTAs; `24px` search pill; `9999px` swatch dots and circular icon controls.
- Elevation: strictly flat (`0` shadows), using only `1px` `#cacacb` dividers and `inset 0 -1px 0 #e5e5e5` on sticky bars.
