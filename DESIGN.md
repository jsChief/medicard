---
name: CardEase
description: Secure, mobile-ready patient-card management for hospital teams.
colors:
  primary: "#18bba4"
  primary-hover: "#06b39b"
  secondary-slate: "#64748b"
  success: "#16a34a"
  warning: "#f59e0b"
  danger: "#dc2626"
  canvas: "#f8fafc"
  surface: "#ffffff"
  border: "#e8edf3"
  ink: "#1e293b"
  ink-muted: "#64748b"
  masthead-deep: "#115e59"
  masthead-mid: "#0f766e"
  masthead-end: "#0c5f58"
  dark-canvas: "#0f172a"
  dark-surface: "#1e293b"
  dark-border: "#2b3546"
  dark-ink: "#f1f5f9"
  dark-ink-muted: "#94a3b8"
typography:
  display:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  micro:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "5px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  sheet: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "12px 24px"
    typography: "{typography.body}"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
    height: "48px"
  auth-sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  trust-chip:
    backgroundColor: "#ffffff1a"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "4px 10px"
---

# Design System: CardEase

## Overview

**Creative North Star: "The Well-Lit Hospital Entrance"**

CardEase should read as the secure, well-lit entrance to a hospital: calm, legible, and obviously trustworthy, with no decoration that slows a tired staff member down. The surface is a clinical instrument, not a marketing page — teal is the identity, but it lives in a branded masthead and in the one primary action, never sprayed across the working surface. Neutrals are cool and slightly teal-tinted so the white form feels like a clean sheet of paper on a desk, not a card floating in space.

Density is comfortable rather than compact: fields are 48px tall, labels are quiet, and the vertical rhythm gives each input room to be tapped without a mis-tap. Type is the OS UI stack, so it matches the surrounding hospital software and never depends on a webfont loading on bad Wi-Fi. Depth is used sparingly and structurally — the mobile form sheet lifts off the teal masthead with a single soft upward shadow; everything else is flat.

**Key Characteristics:**
- Teal as signal, not wallpaper: one primary action per surface.
- Field-first composition; the form is the page on mobile.
- 48px touch targets, 16px inputs on mobile (no iOS zoom), safe-area insets respected.
- Cool, teal-tinted slate neutrals; a single deep-teal masthead carries brand and trust.
- Flat by default; one structural shadow for the rising sheet and for resting cards on desktop.

## Colors

A cool clinical palette anchored by CardEase teal and a deep-teal brand gradient, with slate neutrals that keep long forms calm.

### Primary
- **CardEase Teal** (#18bba4): the one action colour — primary buttons, focus rings, active tab underlines, links that matter. Hover deepens to **Teal Pressed** (#06b39b).
- **Masthead Deep Teal** (#115e59 → #0f766e → #0c5f58): the brand gradient reserved for the mobile auth masthead and the desktop brand panel. White type and a dot-lattice texture sit on top.

### Neutral
- **Cool Canvas** (#f8fafc): page background behind sheets and cards.
- **Paper Surface** (#ffffff): the form sheet, cards, inputs, popovers.
- **Hairline** (#e8edf3): borders and dividers; deliberately lighter than the text so structure stays quiet.
- **Ink** (#1e293b): primary text.
- **Muted Ink** (#64748b): labels, helper text, secondary copy.

### Status
- **Vital Green** (#16a34a), **Attention Amber** (#f59e0b), **Alert Red** (#dc2626): success, warning, and danger states. Alert Red also draws field error borders and messages.

### Dark mode
- Canvas #0f172a, surface #1e293b, border #2b3546, ink #f1f5f9, muted ink #94a3b8. Teal stays #18bba4 for buttons; scrollbars use a deeper teal (#0d9488) that blends with the dark surfaces.

### Named Rules
**The One Teal Rule.** Teal marks the single primary action and the brand masthead. It is never used for large background fills on a working surface, and never for decorative borders.

**The Honest Tint Rule.** Do not use the legacy `primary-light` token (#dbeafe); it is a leftover blue tint from the original theme and breaks the teal world. Use `primary/10` or `primary/[0.06]` for teal washes instead.

## Typography

**Display Font:** system-ui (with 'Segoe UI', Roboto)
**Body Font:** system-ui (with 'Segoe UI', Roboto)

**Character:** The operating system's own voice — familiar, fast, and already installed. Nothing to download, nothing to flash.

### Hierarchy
- **Display** (600, 1.65rem / 26.4px, 1.15, -0.02em): auth page headlines ("Welcome back", "Create your account"). Tight tracking to feel composed rather than shouty.
- **Title** (600, 1.25rem, 1.3): section and card headings inside the app.
- **Body** (400, 0.9375rem / 15px, 1.6): auth subtitles and form-adjacent prose; keep lines under ~60ch.
- **Label** (500, 0.8125rem / 13px, 1.4): field labels, tab labels, inline error text.
- **Micro** (400, 0.75rem / 12px, 1.5): legal copy, password hints, strength captions.

### Named Rules
**The 16px Field Rule.** On mobile, every input renders at 16px (`text-base`) so iOS Safari does not zoom on focus. Desktop may step down to 14px.

**The No-Webfont Rule.** Do not introduce a display webfont for the app shell; the system stack is a reliability decision, not a default to be "upgraded".

## Layout

Mobile-first. Below `lg` (1024px) the auth screen is a single column: a full-bleed deep-teal masthead (~200px) and a white form sheet that overlaps its lower edge by 28px with a 28px top radius, then runs to the bottom safe area. There is no card border on mobile — the sheet is the page. The masthead's top padding includes `env(safe-area-inset-top)`; the sheet's bottom padding includes `env(safe-area-inset-bottom)`.

At `lg` and above the layout becomes the established two-panel split: a 46% deep-teal brand panel (44% at `xl`) and a centered form column capped at `max-w-md`; the auth form becomes a bordered, rounded card with a soft teal-tinted shadow. The masthead is hidden. Desktop spacing rhythm: 40px page padding, 24–28px card padding, 16px between fields.

Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 40px. Horizontal page padding on mobile is 24px (sheet) with 16px outer gutter.

## Elevation & Depth

Hybrid but restrained. Working surfaces are flat with hairline borders. Depth appears in exactly two places: the mobile sheet lifts off the masthead with a soft upward shadow (`0 -18px 40px -24px rgba(15,23,42,0.45)`), and desktop cards rest with a subtle ambient shadow (`shadow-xl shadow-primary/5`). Buttons may carry a coloured glow (`shadow-lg shadow-primary/20`) to reinforce the primary action.

No glassmorphism, no neumorphism, no stacked drop shadows. If a new element needs to look "above" something on mobile, raise it with the sheet shadow, not a border and shadow together.

## Shapes

Rectilinear with generous soft corners. Inputs and primary buttons use 12px and 8px radii respectively; the mobile sheet uses a 28px top lip; cards use 12–16px. Chips and status pills are fully rounded (9999px). Borders are 1px hairlines; error fields thicken visually through colour, not stroke width. The recurring silhouette is a rounded white sheet rising over a deep-teal field — that lip is the signature.

## Components

### Buttons
- **Shape:** 8–12px radius, `inline-flex`, icon + label with 8px gap.
- **Primary:** CardEase Teal background, white text, 12px/24px padding, 48px tall for auth CTAs, 600 weight. Hover deepens to Teal Pressed.
- **Focus:** 2px teal ring at 40% opacity with a 2px surface offset — visible against both white and dark surfaces.
- **Secondary / Outline / Ghost:** slate, bordered-surface, and transparent respectively; used for low-emphasis actions only.
- **Loading:** in-button spinner replaces the leading icon; label stays put.

### Inputs / Fields
- **Style:** white surface, 1px hairline border, 12px radius, 48px minimum height, 16px text on mobile. Optional leading Lucide icon at 18px, muted.
- **Focus:** border shifts to teal and a 2px teal ring at 40% appears.
- **Error:** border and ring switch to Alert Red; a 13px message with a small alert icon sits below, wired via `aria-describedby`.
- **Disabled:** canvas background, reduced opacity, not-allowed cursor.
- **Password reveal:** a 44px tap target pinned to the right edge of the field, never inside the text area.

### Cards / Containers
- **Corner Style:** 12–16px on desktop; 28px top-only on the mobile sheet.
- **Background:** Paper Surface.
- **Shadow Strategy:** see Elevation — one structural shadow, never layered.
- **Border:** hairline border on desktop only; none on the mobile sheet.
- **Internal Padding:** 24–28px desktop, 24px mobile.

### Chips
- **Style:** fully rounded; the trust chip on the masthead uses white/10 background, white/25 border, white text at 12px with 0.02em tracking.
- **State:** informational only on auth; status chips use the matching status colour at 10–20% background with full-strength text.

### Navigation
- Not part of the auth surfaces. The masthead wordmark links home; the only other navigation is the inline text link between sign-in and registration, styled teal at 600 weight with a 44px tap height.

### Signature Component — Brand Mark
Logo raster `src/assets/cardease.png` rendered at 44px (mobile) / 56px (desktop) inside a rounded tile, paired with the "CardEase" wordmark at 20px/700, tight tracking. Provenance: pre-existing project asset, not AI-generated; do not replace or recolour it without the owner's sign-off.

## Do's and Don'ts

### Do:
- **Do** keep exactly one primary teal action per screen and place it wholly inside the first mobile viewport.
- **Do** render inputs at 16px on mobile and keep interactive targets at least 44×44px (48px for primary fields and CTAs).
- **Do** respect `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` on full-height mobile surfaces.
- **Do** use the deep-teal masthead + rising white sheet as the mobile auth composition; keep the desktop split panel unchanged.
- **Do** use teal washes at 6–10% opacity for callouts, with 1px teal/15 borders.
- **Do** use hairline borders and one structural shadow rather than stacking borders and shadows.

### Don't:
- **Don't** use the legacy `primary-light` (#dbeafe) token; it is off-world blue.
- **Don't** introduce unverified numbers, customer logos, or testimonials ("500+ hospitals", uptime percentages) on new surfaces.
- **Don't** put a decorative card behind the mobile form; the form is the page.
- **Don't** use pure black text, pure grey (#808080) borders, or teal-on-teal text.
- **Don't** animate form entrances on keystroke or reanimate fields on validation; motion belongs to the sheet, not the typing.
- **Don't** rely on colour alone for errors or status; pair it with an icon and text.
