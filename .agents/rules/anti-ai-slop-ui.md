# UI/UX ANTI-AI-SLOP DIRECTIVES (STRICT DESIGN DISCIPLINE)

## 1. Palette & Visual Patterns
- NEVER use cliché AI palettes (e.g., Cream #F4F1EA + Terracotta, Neon-on-black, SaaS Purple-to-Blue gradients).
- FORBIDDEN: Arbitrary glassmorphism (blur/transparency on random cards), thick colored card borders (e.g., border-left / border-top stripes), and fake Bento grids.
- Adhere strictly to the TrueX design system tokens, pure white / calm slate surfaces, and semantic accents.

## 2. Typography & Hierarchy
- NEVER default to generic Inter for everything. Use 'IBM Plex Sans Thai' paired with JetBrains Mono for telemetry/timestamps.
- Establish strict weight/size hierarchy (700/800 headings, 500 captions, 400 body, mono for numeric data). Never use a single uniform font-weight.

## 3. Meaningful Semantics vs. Decoration
- FORBIDDEN: Decorative emoji spam in titles/tabs (e.g., 🚨, ⚠️, ℹ️) and fake step numbers (01, 02) unless representing strict sequential processes.
- Icons must convey unambiguous function or state, never visual filler.

## 4. Motion Discipline
- DO NOT animate every element on hover/load. Pick ONE meaningful high-value interaction moment (e.g., modal expand, swipe dismiss).
- Always respect `prefers-reduced-motion`.

## 5. Copy & Empty States
- NO generic AI marketing fluff ("Empower your workflow", "Unlock potential").
- Copy must reflect real product domain, device names, exact metrics, and actionable steps.
- Empty states must explain actual technical/system status and concrete next steps, not decorative mood text.

## 6. Purpose & Signature (Job-to-be-Done)
- Before generating: define the specific Job, User, and Core Action of the screen.
- Exactly ONE unique signature element per view. The rest of the interface must remain quiet, disciplined, and scannable.
- Self-check: If this UI pattern could fit any random template without modification, it is generic AI slop and MUST be rewritten.
