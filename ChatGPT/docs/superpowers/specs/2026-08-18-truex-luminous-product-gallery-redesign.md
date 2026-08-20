# TrueX Luminous Product Gallery — Redesign Spec

## Goal

Redesign the existing framework-free HTML prototype so it reads as a current, premium TrueX smart-living product—not a generic dashboard or an AI-generated card collage. Preserve every existing control, simulated state, and safety rule.

## Physical scene

A resident checks their home from a bright kitchen in the morning: the screen should feel precise, reassuring, and product-led, with one compelling camera visual and no need to decode a busy control panel.

## Direction

**Luminous Product Gallery**: crisp neutral-white canvas, large product photography, restrained surface treatment, and intentional TrueX color signals.

- Primary visual: the selected camera becomes a larger, art-directed product hero. Its identifiable feature stays visible in an asymmetric crop; copy is placed in clear negative space.
- Page composition: convert the left controller from stacked floating cards into a slim utility rail with fewer visual containers, firmer section rhythm, and one compact status strip.
- Mobile composition: preserve security-first order. Make the live camera the focal block; keep scenarios as a compact inline control row and conditions as a quieter data ribbon.
- Color strategy: a true neutral white canvas and near-black ink. TrueX orange is the active/action color; pink and violet appear only in the camera halo, selected controls, or small details. Security states retain dedicated semantic colors.
- Typography: Better Together when locally available, with a strong but uncompressed display scale. Headings use balanced wrapping and no tighter than `-0.04em` tracking; supporting text stays comfortably readable.
- Surfaces: no glass effects, no broad diffuse ghost-card shadows, no decorative outlines. Use one of a quiet hairline, controlled tonal fill, or a short hard-edged elevation—never all together. Standard panels max at 16px radius.
- Motion: short opacity/color/transform feedback for state changes only. Include an explicit `prefers-reduced-motion` treatment.

## Explicit exclusions

- No card grids with repeated icon/title/body formulae.
- No gradient text, diagonal stripe patterns, large saturated page backgrounds, or decorative motion loops.
- No dark security-console aesthetic and no retro smart-home metaphors.

## Functional and accessibility invariants

- The controller continues to update the mobile preview without a reload.
- Security alerts always outrank conditions, scenarios, and decorative imagery.
- All state remains explicit in text and action controls remain keyboard accessible.
- Light/dark theme must keep its existing function, with dark mode limited to the mobile preview.
- Maintain WCAG AA contrast, visible focus, and reduced-motion support.

## Files and validation

- `styles.css`: replace the visual system and responsive composition while retaining class interfaces used by `index.html` and `app.js`.
- `index.html`: only make semantic markup changes that improve the revised hierarchy.
- `app.js`: retain state and event behavior; adjust rendered markup only if necessary for the new hierarchy.
- `tests/app.test.js`: retain current behavior tests and add CSS/markup contract checks where a redesign changes a durable interface.

## Review

The scope is visual and interaction presentation only. It deliberately avoids changing product navigation, device behavior, supported controls, or simulated security rules.
