---
name: CPS LMS
description: Clean academic portal for Cyber-Physical Systems learning
colors:
  primary: "#aa3bff"
  neutral-bg: "#ffffff"
  text-default: "#6b6375"
  text-heading: "#08060d"
  border-default: "#e5e4e7"
typography:
  display:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "56px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-1.68px"
  body:
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.18px"
rounded:
  sm: "4px"
  md: "6px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
---

# Design System: CPS LMS

## 1. Overview

**Creative North Star: "The Structured Lab Ledger"**

The CPS LMS visual system is designed to evoke the precision, structure, and clarity of a formal physical laboratory notebook or engineering ledger. As a learning platform for hardware-software integration, the design rejects marketing fluff and overstimulating animations in favor of clear grids, explicit border boundaries, high text contrast, and precise monospace accents.

**Key Characteristics:**
- High-contrast readability at all times.
- Clear, explicit border boundaries sectioning off content.
- Monospace type treatments for technical parameters, system metrics, and file paths.
- Clean layout structure with a disciplined, centered root container.

## 2. Colors

A disciplined high-contrast light/dark palette anchored by a sharp purple accent.

### Primary
- **System Purple** (#aa3bff / oklch(53.2% 0.283 299.7)): Used selectively for key actions, primary indicators, interactive states, and branding accents.

### Neutral
- **Academic White** (#ffffff / oklch(100% 0 0)): Primary background surface in light mode.
- **Deep Slate Black** (#08060d / oklch(4.3% 0.007 296)): Primary heading and high-contrast text color.
- **Muted Charcoal** (#6b6375 / oklch(46.4% 0.016 304)): Body text and description color.
- **System Gray Border** (#e5e4e7 / oklch(91.7% 0.002 300)): Structural divider and container borders.
- **Lab Code Background** (#f4f3ec / oklch(95.9% 0.007 88)): Default background for code blocks, inputs, and inline technical highlights.

### Named Rules
**The 10% Accent Rule.** The vibrant purple accent must represent no more than 10% of any screen's overall color surface, acting as a clean spotlight rather than a dominant wash.

**The Contrast Floor Rule.** Text elements must never fall below a 4.5:1 contrast ratio against their backdrop. All secondary copy uses high-legibility charcoal.

## 3. Typography

**Display Font:** system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
**Body Font:** system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
**Label/Mono Font:** ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace

**Character:** Standard sans-serif system stacks ensure low latency and reliable rendering across all devices, paired with a clean monospace font for all technical code highlights and metadata.

### Hierarchy
- **Display** (500, 56px, 1.15): Used for main page titles and large numbers.
- **Headline** (500, 24px, 1.18): Used for sections and module titles.
- **Body** (400, 18px, 1.45): Primary reading font for descriptions and curriculum copy. Max line length is restricted to 75ch for legibility.
- **Label / Code** (400, 15px, 1.35): Used for code blocks, technical stats, buttons, and short annotations.

## 4. Elevation

The CPS LMS design system relies entirely on flat, structural border sectioning and tonal layering. Standard shadows are minimal, reserved solely for active hover/focus states to simulate user-feedback press.

### Shadow Vocabulary
- **Active Focus Glow** (rgba(0, 0, 0, 0.1) 0 10px 15px -3px): Used exclusively when hovering or focusing an interactive button or card to elevate it slightly.

### Named Rules
**The Flat-By-Rest Rule.** All cards, sections, and navigation panels are flat at rest. Depth is established via border grids and alternating background tones (e.g. `#fff` vs. `#f4f3ec`), not by drop shadows.

## 5. Components

### Buttons
- **Shape:** Soft block (4px radius)
- **Primary:** Background System Purple (#aa3bff), text Academic White (#ffffff), padding (8px 16px).
- **Hover / Focus:** Border transitions from transparent to accent outline. Smooth scale-up is prohibited.

### Cards / Containers
- **Corner Style:** Soft block (6px radius)
- **Background:** White (#ffffff) or Code Gray (#f4f3ec)
- **Border:** Explicit 1px Solid border (#e5e4e7)
- **Internal Padding:** Uniform step spacing (24px)

### Inputs / Fields
- **Style:** Background Code Gray (#f4f3ec), 1px solid border (#e5e4e7), radius (4px).
- **Focus:** 2px focus ring of System Purple (#aa3bff) with 2px offset.

### Navigation
- **Style:** Standard flat navigation bar, 1px bottom border, uses system monospace labels with high-contrast text state on hover.

## 6. Do's and Don'ts

### Do:
- **Do** use explicit 1px borders to separate dashboard modules and layout columns.
- **Do** style all inline code, technical metrics, and labels with the monospace font family.
- **Do** ensure contrast meets or exceeds 4.5:1 on all text elements.

### Don't:
- **Don't** use decorative side-stripe colored borders on cards or notifications.
- **Don't** use text gradients or multicolor text highlights.
- **Don't** use warm cream/beige backgrounds (`--paper`, `--sand`, etc.) that read as standard corporate template defaults.
- **Don't** introduce floating cards without explicit borders or distinct boundaries.
