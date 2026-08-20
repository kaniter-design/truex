# Smart Home Controller + Mobile Prototype — Design Spec

## Objective

Revamp the existing TrueX smart-home mobile application as a single-page HTML prototype. Do not invent a net-new product structure: preserve the established navigation concepts where possible and improve hierarchy, clarity, and visual consistency. The page presents a **prototype lab controller** on the left and a live mobile-app preview on the right. Manipulating a control on the desktop updates the matching state in the mobile preview immediately. The controller exists to demonstrate and test the prototype; it is not part of the customer-facing mobile product.

The prototype is a visual and interaction concept only; it has no real device or backend integration.

## Product direction

**Security-first Home Dashboard**: the app prioritizes home safety and awareness, while keeping everyday controls immediately accessible.

Supported device categories:

- CCTV cameras
- Smart bulbs
- Door/window contact sensors
- IR remote-controlled devices

## Users and success criteria

The primary user is a resident who wants to understand whether their home is safe, see cameras quickly, and perform common actions without navigating through settings.

The prototype succeeds when a viewer can:

1. Recognize security issues at a glance.
2. Turn a light on or off in one action.
3. Change the active camera view.
4. See the open/closed state of doors and windows.
5. Trigger an IR remote command or scene.
6. Understand that desktop controller actions update the phone UI in real time.
7. Check essential home conditions without distracting from security controls.
8. Personalize non-critical Home widgets from the connected devices the customer owns.

## Layout

### Page shell

- Wide desktop canvas with generous whitespace and an off-white background.
- A short title and explanatory caption sit at the top.
- Main content uses a two-column layout:
  - **Left (about 58%)**: controller workspace.
  - **Right (about 42%)**: centered mobile device mockup.
- On narrow screens, columns stack with the phone preview following the controller.

### Desktop controller

The controller is divided into five lightweight cards:

1. **Prototype settings**
   - Appearance switch for Light mode and Dark mode.
   - Editable mobile-app home title.
   - Room filter: All Home, Living Room, Bedroom, Entrance.
   - Device-category filter: Cameras, Sensors, Lights, Remotes.
   - Small summary chips: cameras online, entry points secure, lights on.

2. **Security monitor**
   - Selectable camera list: Front Door, Living Room.
   - Editable display name for the active camera.
   - Door and window sensor controls, each showing Open or Closed.
   - A simulated motion-event button that adds an alert to the mobile activity feed.

3. **Lighting**
   - Light rows with on/off switches and dimming range sliders.
   - Include at least Hallway and Living Room bulbs.

4. **IR remote & scenes**
   - Select target device (for example: Living Room AC or TV).
   - Clear actions: Power, Temperature +, Temperature −, and preset scene buttons such as Movie Night and Away.

5. **Lifestyle scenarios**
   - Large one-tap states: `Leaving Home`, `Arriving Home`, `Good Night`, and `Movie Night`.
   - Each state applies a meaningful set of simulated changes to sensors, lights, camera mode, and the activity feed.

### Mobile preview

The phone uses a clean, high-contrast dashboard:

1. **Header**
   - Home name, current date/time placeholder, and a profile/notification affordance.

2. **Security summary**
   - Large plain-language status: “Home secure” or “Attention needed”.
   - Count and description of open entry points when an alert is active.

3. **Quick scenarios**
   - Leaving Home, Arriving Home, Good Night, and Movie Night.
   - Scenarios are one-tap convenience actions and are visually secondary to an active security alert.

4. **Live cameras**
   - Prominent active-camera card with a visual camera placeholder.
   - Compact secondary camera selector.

5. **Home Conditions**
   - A compact, horizontally scrollable strip with PM2.5, outdoor weather, and indoor humidity.
   - Each widget shows one prominent reading, a brief text state, and a status icon; no graphs on the home screen.
   - This strip is always secondary to security messaging and is omitted from the top position when a critical alert is active.

6. **Favorite controls**
   - Lighting status and one-tap bulb controls.
   - IR remote status and last command.

7. **Recent activity**
   - Timestamped records for sensor changes, light actions, IR commands, and simulated motion events.
   - Show the newest two or three records; link to the full timeline.

### Personalizable widgets

Home supports a customer-configurable **My widgets** area, positioned after the fixed security/camera content and before recent activity. It displays only widgets compatible with devices the customer has connected.

- The `Edit Home` action enters a layout-editing mode with add, remove, reorder, and resize controls.
- `Add widget` opens a bottom sheet grouped by the customer's device categories and rooms. Unsupported widget types are never shown.
- A device can expose more than one widget only when each answers a different need, for example a camera may offer `Live view` and `Last event`; a smart bulb may offer `Power & brightness` and `Scene`.
- The empty state invites the customer to add a widget or connect a compatible device.
- The prototype starts with three suggested widgets: PM2.5, Weather, and Humidity. They remain removable.
- Keep the visible default to a maximum of four personal widgets; additional choices remain available through edit mode. This preserves the spacious editorial layout.
- Security alerts and the primary live-camera block are fixed and cannot be removed, hidden, or moved below personal widgets.

## Mobile information architecture

The prototype retains a five-item bottom navigation. Account, household management, permissions, notifications, and device setup remain in the profile/menu area rather than becoming a sixth primary tab.

| Tab | Purpose | Primary content |
| --- | --- | --- |
| **Home** | Immediate awareness and common actions | Security state, scenarios, CCTV, conditions, favorite controls |
| **Devices** | Find and control every connected device | Room filter plus Cameras, Sensors, Lights, and Remotes categories |
| **AI** | Natural-language assistance | Ask home status, send a command, suggest or prepare an automation |
| **Activity** | Understand what happened | Filterable history for cameras, sensors, lights, remotes, and automations |
| **Add-ons** | Discover or manage enhancements | Compatible services, integrations, and additional device capabilities |

### Home-screen priority rule

The normal Home ordering is security status, scenarios, camera, conditions, favorite controls, then recent activity. If a security event is active, ordering changes to: alert detail, affected camera/sensor, immediate action, then the normal content. This prevents environmental widgets or convenience actions from masking an event requiring attention.

### Smart-home functional guardrails

The Editorial Product-Forward Minimalism style must never override these rules:

1. **Safety and exceptions win:** an open door/window, motion event, offline security device, or other urgent exception is shown before decorative imagery, environmental data, and scenarios.
2. **State is explicit:** every device card communicates the state in words (`Live`, `Closed`, `On`, `Offline`) with a timestamp or connection cue when relevant. Product imagery and color only reinforce that text.
3. **Fast, type-appropriate control:** Home exposes only a device's most common control; full controls belong in the device detail view. A light offers power/brightness, a camera offers live view, and a sensor offers state/history.
4. **Findability scales:** the Devices tab supports both room and device-category views. A card never relies only on a product crop to identify an item.
5. **Automation stays understandable:** scenarios use human-readable names and show the result. Suggested AI automations require review and confirmation; the prototype does not represent them as a replacement for security-critical safeguards.
6. **Activity stays auditable:** state-changing actions and security events append to a timestamped timeline, including the device/room that generated the event.
7. **Critical actions protect users:** alert acknowledgement, any future unlock action, and notification changes require a confirmation step; everyday actions such as light toggles remain one step.
8. **Customization has boundaries:** customers can personalize only the My widgets section. Fixed security, camera, and current-alert components retain their priority and placement.

### Screen-by-screen scope

#### 1. Home

- Header with home selector, notifications, and profile entry.
- Security summary, with an alert-first state for open sensors, offline devices, or detected motion.
- Four scenario actions: Leaving Home, Arriving Home, Good Night, and Movie Night.
- Primary live-camera preview and camera switcher.
- Home Conditions strip: PM2.5, weather, and indoor humidity.
- Favorite controls for commonly used lights and IR actions.
- Two or three most recent activity items and a route to the full Activity tab.

#### 2. Devices

- Room filters: All Home, Living Room, Bedroom, Entrance.
- Category filters: Cameras, Sensors, Lights, Remotes.
- Device cards with name, room, live connection status, and the one most useful immediate control.
- A search entry for larger future inventories.
- Tapping a device opens its type-appropriate detail view.

#### 3. Device detail

- **Camera:** large live preview, sound/microphone controls, motion state, last event, and camera settings entry.
- **Door/window sensor:** open/closed state, last changed time, battery/connection status, and activity shortcut.
- **Light:** power, brightness, color/temperature when supported, and assigned room.
- **IR remote:** target device, Power/Volume/Temperature actions as appropriate, recent command, and scene shortcut.

#### 4. AI

- Conversational home assistant with suggested prompts: `Is my home secure?`, `Show the front door camera`, `Turn off all lights`, and `What happened today?`.
- Reply cards link to the relevant camera, device, or activity event instead of only returning text.
- An automation suggestion area proposes a rule but requires the user to review and confirm it before activation.

#### 5. Activity

- Chronological timeline of camera events, contact-sensor changes, light/IR actions, and automation results.
- Filters by event type, room, and device.
- Camera-related items include a compact visual thumbnail; all items show the device, status, and timestamp.

#### 6. Add-ons

- Browse compatible additional devices, integrations, and optional services.
- Connected add-ons appear separately from discovery items, with connection status and a manage action.
- Prototype scope uses representative cards only; no purchase or account-linking flow is required.

#### 7. Profile and home settings

- User profile, household members, permissions, notification preferences, and home-level settings.
- Device setup and management entry.
- This is an overlay/menu destination, not a fifth-plus bottom-navigation tab.

## Interaction model

All prototype state lives in browser JavaScript. The controller is the input surface; the mobile app is the rendered output surface.

| Controller action | Mobile response |
| --- | --- |
| Select a camera | Main camera preview and camera name change |
| Edit the home or active-camera name | Corresponding mobile header or camera label changes live |
| Switch Light/Dark mode | Entire mobile preview changes theme while retaining device state |
| Change room or device-category filter | Visible mobile content is filtered while security alerts remain visible |
| Adjust PM2.5, weather, or humidity values | Home Conditions strip updates its reading and text state |
| Toggle door/window sensor | Security summary, sensor label, and activity feed update |
| Trigger motion event | Security summary becomes alert state and activity feed adds event |
| Toggle bulb or adjust dimmer | Quick-control card reflects power state and brightness |
| Send IR command | Remote status and activity feed show the last command |
| Apply scene | Updates the relevant lights and records the scene action |
| Apply a lifestyle scenario | Applies the bundled device state, status messaging, and activity records |

### State rules

- If every door and window is closed and no motion alert is pending, the home is secure.
- Any open contact sensor changes the primary status to “Attention needed”.
- A motion event is emphasized in amber/red until the user acknowledges it from the desktop controller.
- State changes append an activity record rather than replacing prior events.
- Each device status includes a visible text label; color never carries the meaning alone.
- Light/Dark mode is a presentation setting only and does not reset simulated home state.
- A critical security alert stays visible above Home Conditions, even when room/category filters are active.
- Home Conditions uses clear safe/caution language, such as `Good`, `Moderate`, and `High`, alongside every numeric reading.
- `Leaving Home` turns off lights, marks cameras as armed, and adds an exit record. `Arriving Home` disarms the simulated alert state and turns on the entry light. `Good Night` turns off main lights and arms cameras. `Movie Night` dims the living-room light and sends the appropriate IR command.

## Visual system

- **Design direction name:** **Editorial Product-Forward Minimalism** — a clean smart-living interface that uses oversized, intentionally cropped product imagery inside generous cards as the primary visual language.
- **Mood:** TrueX product lifestyle — bright, approachable, premium, and intelligent rather than cold or enterprise-like.
- **Background:** predominantly white, with a soft warm interior/lifestyle image treatment in the camera preview. Avoid dark dashboard panels.
- **Brand signature:** use a restrained orange → hot-pink → violet gradient for the TrueX wordmark, major product/section headline accents, selected active states, and fine icon details. The gradient is a signature, not a background fill for every card.
- **Surfaces:** white cards with very subtle warm-gray borders and diffuse shadows. Cards should feel like clean product packaging, not dense widgets.
- **Text:** near-black for primary copy and charcoal-gray for supporting copy. Load the supplied **Better Together** web font (`Regular`, `Medium`, `Bold`) for the product UI: Bold for major headings/statuses, Medium for card titles and controls, Regular for metadata. Keep **Better Together Text** as a fallback for smaller, denser supporting text if Thai rendering requires it. Do not use the Script family in functional UI.
- **Status colors:** green for normal/secure; amber and red reserved for attention and alerts. Status meaning always includes an icon and text label.
- **Photography and device imagery:** use the supplied TrueX camera and bulb renders as authentic visual anchors in the mobile preview, with cropping that preserves the device as the hero. Do not overlay promotional copy from the supplied product-cover images.
- **Icons:** simple outlined icons with rounded geometry; gradient use is limited to feature/category icons and never substitutes for a status label.
- **Spacing:** large outer margins, 16–24px within cards, and generous inter-section gaps.

### Visual composition rules

- Each primary screen has **one visual hero**: a large device/product image, live camera image, or single state illustration. It should occupy roughly one-third to one-half of the first viewport, depending on the screen.
- Prefer a sequence of large editorial blocks over a uniform grid of small cards. Card boundaries are reserved for actions, compact status, and lists.
- Product imagery is functional: it represents the currently selected camera, bulb, sensor, or remote and is paired with the device name and live state.
- **Device crop cards:** product images remain inside a rounded card with `overflow: hidden`, but are deliberately scaled beyond the frame so only part of the device is visible. Preserve the recognisable functional feature — for example the camera lens or bulb globe — and crop a secondary edge such as the base, stem, or side. Copy and the one primary action sit in the clear negative space opposite the product.
- Use a maximum of two compact information modules beside or below a hero before introducing the next full-width section.
- Dense lists are moved to their dedicated screen or a drill-down. The Home screen shows only the current camera, essential conditions, favorite controls, and a short activity preview.
- A mobile first viewport should communicate one primary state and one primary action without requiring the user to parse a grid.
- Use the orange → pink → violet brand gradient as a quiet, soft backdrop or narrow accent around device imagery; never as a competing full-card treatment.
- Motion is restrained and state-led: crossfade the device visual, transition ambient light, or make a 2–4px card response after a command. Avoid decorative looping animations.
- Metadata such as room, last-updated time, battery, and connectivity is visually quiet; the device state, key measurement, and primary action own the hierarchy.

### Visual treatment by screen

| Screen | Hero treatment | Supporting layout |
| --- | --- | --- |
| **Home** | Full-width selected CCTV/live view with a clear secure or alert overlay | Scenario chips, a thin Home Conditions strip, then only two favorite controls and a short activity preview |
| **Devices** | One large selected product/device visual per room or category | Room/category filters and a sparse vertical device list; never a dense multi-column grid |
| **Device detail** | Large product visual or live view at the top | Controls use spacious full-width rows and one prominent primary action |
| **AI** | Calm, large conversational canvas with a subtle home/device visual | Prompt suggestions and answer cards are kept below the conversation focus |
| **Activity** | A roomy date-led timeline with a large selected-event thumbnail for camera events | Compact filters and generous separation between events |
| **Add-ons** | Large editorial product/integration feature tile | Curated, widely spaced discovery cards rather than a marketplace grid |

## Accessibility and feedback

- All buttons, sliders, and switches are keyboard operable and include labels.
- Status color is paired with an icon and readable text.
- Interactive actions provide a short confirmation message or a visible state transition.
- The camera area uses placeholder imagery and a descriptive label; it does not imply a real live feed.

## Deliverables

- `index.html`: page structure and content.
- `styles.css`: responsive layout and visual styling.
- `app.js`: simulated device state and controller-to-preview interactions.

## Out of scope

- Device discovery, authentication, networking, real video streaming, persistence, user accounts, and production-grade security controls.
- Editing rules or building a full automation editor; the prototype includes only predefined scenes and a simulated event.

## Verification

- Open the page in a browser at desktop and mobile widths.
- Confirm each controller action updates the mobile preview without reload.
- Confirm security status changes correctly for each door/window state and simulated motion event.
- Confirm visible labels remain understandable without color.
