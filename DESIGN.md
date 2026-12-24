---
version: alpha
name: K Model Crew Pink System
description: "Academy and agency website design tokens using the original pink accent system."
colors:
  primary: "#DB3C8A"
  paleCanvas: "#FFF8F6"
  deepForest: "#00522D"
  foudrePink: "#DB3C8A"
  ashWhisper: "#FCE5DF"
  bubblegumBlush: "#F29EBD"
  white: "#FFFFFF"
  black: "#000000"
typography:
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0px"
  display:
    fontFamily: "Bebas Neue, Beni, Impact, Haettenschweiler, Arial Narrow Bold, sans-serif"
    fontSize: "92px"
    fontWeight: 900
    lineHeight: 0.74
    letterSpacing: "0px"
rounded:
  sm: "10px"
  md: "20px"
  lg: "25px"
spacing:
  sm: "0.75rem"
  md: "1.25rem"
  lg: "2rem"
  xl: "3.75rem"
components:
  pageShell:
    backgroundColor: "{colors.paleCanvas}"
    textColor: "{colors.deepForest}"
    typography: "{typography.body}"
  primaryButton:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paleCanvas}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "1rem 1.25rem"
  softButton:
    backgroundColor: "{colors.bubblegumBlush}"
    textColor: "{colors.paleCanvas}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "1rem 1.25rem"
  accentPill:
    backgroundColor: "{colors.foudrePink}"
    textColor: "{colors.paleCanvas}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0.45rem 0.7rem"
  quietPanel:
    backgroundColor: "{colors.ashWhisper}"
    textColor: "{colors.deepForest}"
    rounded: "{rounded.lg}"
    padding: "clamp(1.5rem, 4vw, 3.75rem)"
  accentPanel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.deepForest}"
    rounded: "{rounded.lg}"
    padding: "clamp(1.5rem, 4vw, 3.75rem)"
  mediaScrim:
    backgroundColor: "{colors.black}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
---

## Overview

K Model Crew uses a clean academy and agency visual system: pale canvas surfaces, deep green typography, strong editorial display type, and the original vivid pink accent. Pink `#DB3C8A` carries active states, highlights, and campaign energy.

## Colors

Use `foudrePink` for brand highlights, active states, rules, and large accent sections. Use `paleCanvas` or white text on pink backgrounds for the original high-contrast editorial look.

Use `bubblegumBlush` for softer buttons and `ashWhisper` for quiet fills, hover treatments, and muted UI backgrounds.

## Typography

Use the sans-serif body stack for navigation and body copy. Use the display stack for oversized editorial headings, program titles, and campaign sections.

## Layout

Keep the existing split layout: fixed sidebar on desktop, compact header on mobile, and full-bleed hero media. Pink should guide attention without adding decorative gradients.

## Components

Buttons use pink fills with pale text. Cards and panels remain white with deep green content and pink borders on hover or selection.

## Do's and Don'ts

Do use `#DB3C8A` as the recognizable pink accent. Do keep text on pink backgrounds pale or white. Do not switch primary actions, active tabs, borders, or hover states to a cool blue accent unless a future design pass asks for it.
