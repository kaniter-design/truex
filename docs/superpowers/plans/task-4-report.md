# Task 4 Report

## Changed

- Updated Add-ons title to `บริการเสริม`.
- Added integration-specific helper copy.
- Replaced generic protocol cards with Matter & Thread, Zigbee Hub, and smart-services cards.
- Removed Add-ons `สำรวจ` action. No duplicate `เพิ่มอุปกรณ์` action remains in this tab.
- Added `.section-helper` styling for Add-ons helper text.

## Verified

- Opened `index.html` in browser and navigated to Add-ons.
- Confirmed all three integration/discovery cards and expected Thai copy render.
- Confirmed Add-ons has no local add-device action.
- Clicked universal Header `+` while Add-ons active. Shared Add Device sheet opened and Add-ons remained active.

## Note

- Browser console reported one existing `file:` cross-origin frame warning while opening `file:///D:/Works/TrueX/TrueX/index.html`. It did not block Task 4 behavior.
