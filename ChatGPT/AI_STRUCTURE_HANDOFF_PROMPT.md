# TrueX Smart Home — Structure-Only Handoff Prompt

Copy everything below into another AI. This request is strictly about product structure and behavior. **Do not design a visual style, palette, typography, imagery treatment, or motion language. Those will be created separately.**

---

You are a senior product designer and information architect. Define the structure for an existing **TrueX Smart Home** prototype.

## Scope boundary

Work only on:

- information architecture;
- page and screen hierarchy;
- component grouping;
- navigation;
- state and interaction behavior;
- error/alert priority;
- responsive structural behavior;
- accessibility semantics and keyboard interaction.

Do **not** specify visual styling, colors, fonts, visual references, image composition, cards, border radii, shadows, gradients, animation style, or brand aesthetics.

## Product context

The user is a resident checking a connected home quickly: before leaving, arriving, or after an alert. The product must help them understand safety at a glance, view a camera quickly, and perform common actions without missing a security issue.

This is a prototype only. It has no backend, persistence, real video, authentication, or real device control.

## Prototype shell

The final page contains two regions:

1. **Prototype controller** on desktop: a testing/control surface that changes simulated state.
2. **Mobile app preview**: the customer-facing app that immediately reflects controller state.

On narrow screens, the regions stack, with the controller before the mobile preview.

The controller is not part of the customer-facing product.

## Supported device categories

- CCTV cameras
- Smart bulbs
- Door/window contact sensors
- IR remote-controlled devices

## Required controller capabilities

Group the controller into clear, logical sections. It must support:

- light/dark mobile preview theme;
- editable home name;
- room filter: All Home, Living Room, Bedroom, Entrance;
- category filter: Cameras, Sensors, Lights, Remotes;
- active-camera selection and editable active-camera name;
- open/closed state for Front Door and Bedroom Window sensors;
- simulated motion event and acknowledgement;
- power and brightness for Hallway and Living Room lights;
- IR target selection and Power / Temperature + / Temperature − commands;
- PM2.5, weather, and humidity values;
- scenarios: Leaving Home, Arriving Home, Good Night, Movie Night.

## Mobile information architecture

Use five bottom-navigation destinations:

1. **Home** — immediate awareness and common actions
2. **Devices** — find and control every connected device
3. **AI** — natural-language home assistance and reviewed automation suggestions
4. **Activity** — chronological, filterable device and security history
5. **Add-ons** — connected and discoverable integrations/additional capabilities

Profile, household settings, permissions, notifications, and device setup live behind the header/menu—not in a sixth bottom tab.

## Required Home hierarchy

### Normal state

1. Home header
2. Security summary
3. Quick scenarios
4. Primary selected camera and camera switcher
5. Personalizable My widgets / Home Conditions
6. Favorite controls
7. Recent activity preview

### Alert state

1. Alert detail
2. Affected camera or sensor
3. Immediate next action
4. The normal Home content afterward

## Personalizable widgets

- My widgets appears after the fixed security/camera content and before recent activity.
- Users can add, remove, reorder, and resize compatible widgets from devices they own.
- Start with PM2.5, Weather, and Humidity.
- Keep at most four widgets visible by default.
- Security alerts and the primary live-camera block cannot be hidden, moved, or placed below widgets.

## Device and detail structure

Devices must be discoverable by both room and category.

Every device entry must expose its name, room, connection/status text, and one useful immediate control.

Type-specific detail destinations:

- Camera: live preview placeholder, sound/microphone controls, motion state, last event, settings entry.
- Sensor: open/closed state, last-changed time, battery/connection status, Activity shortcut.
- Light: power, brightness, supported color/temperature, room.
- IR remote: target device, appropriate commands, last command, scene shortcut.

## State and safety rules

- Home is secure only when every contact sensor is closed and no motion alert is pending.
- Any open sensor changes the primary status to Attention needed.
- Motion is emphasized until acknowledged.
- State changes append an activity item; do not replace old history.
- Each device status always has readable text; color cannot carry meaning alone.
- Theme changes do not reset home state.
- Security alerts remain visible even when filters are active.
- Conditions always include a numeric reading plus a text state such as Good, Moderate, or High.
- Everyday light actions remain one step.
- Alert acknowledgement, future unlock actions, and notification changes require confirmation.

## Scenario behavior

- Leaving Home: turn off lights, arm cameras, add an exit activity record.
- Arriving Home: clear simulated alert, disarm cameras, turn on entry light, add activity.
- Good Night: turn off main lights, arm cameras, add activity.
- Movie Night: dim living-room light, send appropriate IR command, add activity.

## Accessibility and responsive requirements

- Use semantic landmarks and headings.
- All buttons, toggles, sliders, selects, and inputs must be keyboard operable with visible focus.
- Use accessible labels and clear live feedback for state-changing actions.
- Include plain-language descriptions for non-real camera/video placeholders.
- At desktop width, controller and preview are separate columns.
- Below approximately 900px, stack the controller above preview without loss of controls or hidden essential status.
- At mobile width, preserve the Home priority order and avoid horizontal overflow.

## Existing technical constraints

- Final implementation uses plain `index.html`, `styles.css`, and `app.js`.
- No React, build tool, server, CDN, package install, or external API.
- `index.html` must open directly in a browser.
- Existing JavaScript already has local state and controller event behavior. Preserve its IDs and `data-*` hooks where possible.

## What I want back

1. A proposed sitemap and bottom-navigation model.
2. A text wireframe for each mobile destination and the controller, ordered by hierarchy.
3. A component inventory with responsibility, inputs, outputs, and interaction rules.
4. A state-transition table mapping every controller action to mobile-preview changes and activity records.
5. A list of edge cases, accessibility requirements, and responsive rules.
6. A concise implementation plan for plain HTML/CSS/JavaScript.

Do not include a visual style recommendation. Use neutral structural terminology only.
