# TrueX Smart Home Revamp — Progress

## Current status

**Luminous Product Gallery redesign is implemented and automated checks pass.**

This is a revamp of an existing TrueX smart-home app, not a net-new product. The current workspace is not a Git repository, so the design documents have not been committed.

## Primary source of truth

- Full design specification: `docs/superpowers/specs/2026-08-18-smart-home-prototype-design.md`
- Approved visual redesign: `docs/superpowers/specs/2026-08-18-truex-luminous-product-gallery-redesign.md`
- Product design context: `PRODUCT.md`

## Agreed prototype structure

- One HTML prototype page with a **Prototype Controls** panel on the left and a customer-facing **mobile app preview** on the right.
- The left panel changes the right preview live. Controls include Light/Dark mode, home/camera naming, room/category filtering, sensor state, lighting, IR controls, environmental values, and home scenarios.
- Supported device types: CCTV, smart bulbs, door/window sensors, and IR remotes.
- Scenarios: Leaving Home, Arriving Home, Good Night, Movie Night.

## Proposed mobile navigation

Provisional five-tab model:

1. Home
2. Devices
3. AI
4. Activity
5. Add-ons

`Device detail` is a drill-down from device cards/events/AI answers. `Profile & Home settings` is entered from the header, not bottom navigation.

**Open validation:** The user will provide the old application's actual bottom-menu items. Preserve those established items where possible before finalizing the navigation.

## Home-screen hierarchy

Normal state:

1. Home header
2. Security status
3. Quick scenarios
4. Primary CCTV/live view
5. Home Conditions / My widgets
6. Favorite controls
7. Recent activity preview

Alert state:

1. Alert detail
2. Affected camera or sensor
3. Immediate action
4. Normal content follows

## Personalizable widgets

- A customer-configurable **My widgets** area appears after fixed security/camera content and before recent activity.
- Customers can add, remove, reorder, and resize compatible widgets from devices they own.
- Initial suggestions: PM2.5, Weather, Humidity.
- Keep about four widgets visible by default to preserve whitespace.
- Security alerts and the primary camera are fixed and cannot be hidden, moved, or placed below personal widgets.

## Design direction

**Editorial Product-Forward Minimalism** (short label: **Product-Forward UI**).

- Bright TrueX smart-living aesthetic: white/warm-gray surfaces, generous space, strong near-black type.
- TrueX orange → pink → violet gradient used sparingly as a soft accent or subtle backdrop.
- Use the supplied Better Together font: Bold for headings/status, Medium for labels/controls, Regular for supporting copy.
- Device imagery is intentionally oversized and cropped **inside** rounded cards (`overflow: hidden`): keep a recognisable feature visible, such as a camera lens or bulb globe.
- Prefer one large hero device/image per screen and editorial blocks over a dense card grid.
- Motion is minimal and state-led only.

## Smart-home functional guardrails

- Security alerts override decoration, environmental widgets, and scenarios.
- Device state must always be explicit text, not image/color alone.
- Home exposes quick controls only; full controls live in device detail.
- Devices must remain findable by both room and category.
- State changes and security events appear in a timestamped Activity timeline.
- High-risk actions require confirmation; common light actions remain one step.

## Reference materials provided by the user

- `D:/Works/TrueX/ShopeeCover/use/Cube-QHD-Camera.jpg`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Camera-4-Compact.png`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Fixed-CCTV-Camera-3MP.png`
- `D:/Works/TrueX/ShopeeCover/use/Smart-Light-Bulb.jpg`
- `D:/Works/TrueX/FONT_Better Together(MAY2025).zip`

## Generated visual direction drafts

- `C:/Users/kaniter/.codex/generated_images/01a01529-1c6b-7bd1-8ae4-5c95adb615e5/exec-608bb000-d8e1-4e39-8f24-9bb4cdc9ee74.png`
- `C:/Users/kaniter/.codex/generated_images/01a01529-1c6b-7bd1-8ae4-5c95adb615e5/exec-c92ec346-bfb6-4448-ba77-deb433be4252.png`

## Current implementation

- `index.html`: local-openable desktop controller plus mobile preview shell.
- `styles.css`: Luminous Product Gallery visual system: neutral-white composition, restrained TrueX color roles, utility rail, product-led camera hero, responsive layout, and reduced-motion support.
- `app.js`: local simulated state and controller-to-preview interaction logic.
- `tests/app.test.js`: Node tests covering security states, scenarios, markup contracts, and explicit control labels.

## Next steps

1. Review the redesigned prototype visually in a browser at desktop and mobile widths.
2. Collect product/design feedback and iterate on specific visual areas if needed.
