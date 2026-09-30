# 1. Hybrid Context-First & Room-Based Dashboard Layout

Date: 2026-08-18
Status: Historical ADR; current implementation details are in `HANDOFF.md` and `DESIGN_SYSTEM.md` (2026-09-24 sync).

## Context
The smart home mobile app needs an intuitive, high-intelligence dashboard homepage displaying diverse devices (CCTV streams from multiple brands, Smart Plugs with power tracking, Smart Bulbs, Door/Window security sensors).

## Decision
Adopt a **Hybrid Hierarchy**:
1. Top: **Critical Alert Zone** — current Home has no separate glance bar; alert variants surface urgent states and can collapse to a compact strip.
2. Upper: **Contextual Quick Scenes / Camera live zone** (current Home no longer renders a separate scenes block; Modes is its own destination).
3. Core: **Room-filtered Device Grid** with responsive status cards and camera live feeds in their own zone.

## Consequences
- Fast glanceability for non-technical users.
- Immediate response to security anomalies without browsing sub-pages.
- Easy expansion to new device categories.
