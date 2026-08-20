# 1. Hybrid Context-First & Room-Based Dashboard Layout

Date: 2026-08-18

## Status
Accepted

## Context
The smart home mobile app needs an intuitive, high-intelligence dashboard homepage displaying diverse devices (CCTV streams from multiple brands, Smart Plugs with power tracking, Smart Bulbs, Door/Window security sensors).

## Decision
Adopt a **Hybrid Hierarchy**:
1. Top: **Dynamic Glance Bar & Critical Alert Banner** (Surfaces urgent states like open doors or aggregated active loads).
2. Upper: **Contextual Quick Scenes** (Leave Home, Night Mode, etc.).
3. Core: **Room-filtered Device Grid** with responsive status cards and compact CCTV live thumbnails.

## Consequences
- Fast glanceability for non-technical users.
- Immediate response to security anomalies without browsing sub-pages.
- Easy expansion to new device categories.
